<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Book;
use App\Models\InventoryTransaction;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Voucher;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutService
{
    /**
     * @param array<int, array{book_id: int, quantity: int}> $cartItems
     * @throws ValidationException
     */
    public function processCheckout(
        int $userId,
        string $idempotencyKey,
        string $receiverName,
        string $receiverEmail,
        string $receiverPhone,
        string $shippingAddress,
        array $cartItems,
        ?string $voucherCode
    ): Order
    {
        return DB::transaction(function () use ($userId, $idempotencyKey, $receiverName, $receiverEmail, $receiverPhone, $shippingAddress, $cartItems, $voucherCode): Order {
            $existingOrder = Order::where('idempotency_key', $idempotencyKey)->first();
            if ($existingOrder !== null) {
                return $existingOrder;
            }

            $bookIds = array_column($cartItems, 'book_id');
            $books = Book::whereIn('id', $bookIds)
                ->where('is_active', true)
                ->where('price', '>', 0)
                ->whereHas('inventoryTransactions', function ($query): void {
                    $query
                        ->where('type', 'import')
                        ->where('quantity', '>', 0)
                        ->whereNotNull('unit_cost')
                        ->where('unit_cost', '>', 0);
                })
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($books->count() !== count(array_unique($bookIds))) {
                throw ValidationException::withMessages([
                    'cart_items' => __('Dữ liệu giỏ hàng không hợp lệ.'),
                ]);
            }

            $totalAmount = '0.0000';
            $itemsData = [];
            $inventoryTransactions = [];
            $bookUpdates = [];
            $now = now();

            foreach ($cartItems as $item) {
                $book = $books->get($item['book_id']);
                $quantity = $item['quantity'];

                if ($book->stock < $quantity || $book->stock <= 0) {
                    throw ValidationException::withMessages([
                        'cart_items' => __("Sách '{$book->title}' đã hết hàng hoặc không đủ số lượng."),
                    ]);
                }

                $book->stock -= $quantity;
                $bookUpdates[] = [
                    'id' => $book->id,
                    'stock' => $book->stock,
                ];

                $lineTotal = bcmul((string) $book->price, (string) $quantity, 4);
                $totalAmount = bcadd($totalAmount, $lineTotal, 4);

                $itemsData[] = [
                    'product_id' => $book->id,
                    'quantity' => $quantity,
                    'price' => $book->price,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];

                $inventoryTransactions[] = [
                    'product_id' => $book->id,
                    'type' => 'export',
                    'quantity' => $quantity,
                    'note' => 'Checkout order export',
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            $discountAmount = '0.0000';
            $voucherToUpdate = null;

            if ($voucherCode !== null) {
                $voucher = Voucher::where('code', $voucherCode)
                    ->where('is_active', true)
                    ->where('start_at', '<=', $now)
                    ->where('expire_at', '>=', $now)
                    ->lockForUpdate()
                    ->first();

                if ($voucher === null 
                    || ($voucher->usage_limit !== null && $voucher->used_count >= $voucher->usage_limit)
                    || bccomp($totalAmount, (string) $voucher->min_order_value, 4) === -1
                ) {
                    throw ValidationException::withMessages([
                        'voucher_code' => __('Mã giảm giá không hợp lệ hoặc không đủ điều kiện áp dụng.'),
                    ]);
                }

                $discountAmount = (string) $voucher->discount_amount;
                $voucherToUpdate = $voucher;
            }

            $finalAmount = bcsub($totalAmount, $discountAmount, 4);
            if (bccomp($finalAmount, '0.0000', 4) === -1) {
                $finalAmount = '0.0000';
            }

            if (!empty($bookUpdates)) {
                $cases = [];
                $params = [];
                $ids = [];

                foreach ($bookUpdates as $update) {
                    $cases[] = "WHEN ? THEN ?";
                    $params[] = $update['id'];
                    $params[] = $update['stock'];
                    $ids[] = $update['id'];
                }

                $idsPlaceholder = implode(',', array_fill(0, count($ids), '?'));
                $sql = "UPDATE products SET stock = (CASE id " . implode(' ', $cases) . " END) WHERE id IN ({$idsPlaceholder})";
                DB::update($sql, array_merge($params, $ids));
            }

            if ($voucherToUpdate !== null) {
                $voucherToUpdate->increment('used_count');
            }

            $order = Order::create([
                'user_id' => $userId,
                'idempotency_key' => $idempotencyKey,
                'voucher_id' => $voucherToUpdate?->id,
                'receiver_name' => $receiverName,
                'receiver_email' => $receiverEmail,
                'receiver_phone' => $receiverPhone,
                'shipping_address' => $shippingAddress,
                'total_amount' => $totalAmount,
                'discount_amount' => $discountAmount,
                'final_amount' => $finalAmount,
                'status' => 'pending',
            ]);

            foreach ($itemsData as &$itemData) {
                $itemData['order_id'] = $order->id;
            }
            unset($itemData);

            OrderItem::insert($itemsData);

            foreach ($inventoryTransactions as &$inventoryTransaction) {
                $inventoryTransaction['order_id'] = $order->id;
            }
            unset($inventoryTransaction);

            InventoryTransaction::insert($inventoryTransactions);

            return $order;
        });
    }
}
