<?php

namespace Database\Seeders;

use App\Models\AdminActivityLog;
use App\Models\Book;
use App\Models\InventoryTransaction;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class BusinessSampleSeeder extends Seeder
{
    public function run(): void
    {
        if (Order::where('idempotency_key', 'like', 'seed-order-%')->exists()) {
            return;
        }

        $admin = User::query()->where('email', 'john@test.com')->first();
        $staff = User::query()->where('email', 'staff.order@test.com')->first();

        if (!$admin || !$staff) {
            return;
        }

        $books = Book::query()->orderBy('id')->limit(6)->get();
        if ($books->count() < 3) {
            return;
        }

        $voucher = Voucher::firstOrCreate(
            ['code' => 'DEMO30K'],
            [
                'is_active' => true,
                'discount_amount' => '30000.0000',
                'min_order_value' => '100000.0000',
                'usage_limit' => 200,
                'used_count' => 0,
                'start_at' => now()->subDays(7),
                'expire_at' => now()->addDays(60),
            ]
        );

        DB::transaction(function () use ($books, $voucher, $admin, $staff): void {
            $now = now();

            // Seed import and adjustment transactions first for warehouse history.
            foreach ($books->take(3) as $book) {
                $book->increment('stock', 25);

                InventoryTransaction::create([
                    'product_id' => $book->id,
                    'type' => 'import',
                    'quantity' => 25,
                    'unit_cost' => '80000.0000',
                    'supplier_name' => 'Nha cung cap demo',
                    'note' => 'Seed import batch',
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            $adjustBook = $books->get(2);
            if ($adjustBook) {
                $adjustBook->decrement('stock', 2);

                InventoryTransaction::create([
                    'product_id' => $adjustBook->id,
                    'type' => 'adjustment',
                    'quantity' => -2,
                    'note' => 'Seed adjustment (damaged books)',
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            // Order 1: completed (counted revenue)
            $order1Items = [
                ['book' => $books[0], 'quantity' => 2],
                ['book' => $books[1], 'quantity' => 1],
            ];
            $order1 = $this->createOrderWithItems(
                key: 'seed-order-001',
                userId: $admin->id,
                voucher: $voucher,
                receiverName: 'Nguyen Van A',
                receiverEmail: 'vana@example.com',
                receiverPhone: '0911111111',
                shippingAddress: '12 Pho Hue, Phuong Hang Bai, Quan Hoan Kiem, Ha Noi',
                status: 'completed',
                items: $order1Items,
                createdAt: $now->copy()->subDays(3)
            );

            // Order 2: processing
            $order2Items = [
                ['book' => $books[2], 'quantity' => 1],
                ['book' => $books[3], 'quantity' => 2],
            ];
            $this->createOrderWithItems(
                key: 'seed-order-002',
                userId: $staff->id,
                voucher: null,
                receiverName: 'Tran Thi B',
                receiverEmail: 'thib@example.com',
                receiverPhone: '0922222222',
                shippingAddress: '99 Nguyen Trai, Phuong Thuong Dinh, Quan Thanh Xuan, Ha Noi',
                status: 'processing',
                items: $order2Items,
                createdAt: $now->copy()->subDays(2)
            );

            // Order 3: cancelled (has export and restock history)
            $order3Items = [
                ['book' => $books[4], 'quantity' => 1],
            ];
            $order3 = $this->createOrderWithItems(
                key: 'seed-order-003',
                userId: $admin->id,
                voucher: null,
                receiverName: 'Le Van C',
                receiverEmail: 'vanc@example.com',
                receiverPhone: '0933333333',
                shippingAddress: '26 Le Loi, Phuong Thach Thang, Quan Hai Chau, Da Nang',
                status: 'cancelled',
                items: $order3Items,
                createdAt: $now->copy()->subDay()
            );

            // Extra restock transaction to show cancel rollback history.
            $cancelledBook = $order3Items[0]['book'];
            InventoryTransaction::create([
                'product_id' => $cancelledBook->id,
                'order_id' => $order3->id,
                'type' => 'restock',
                'quantity' => 1,
                'note' => 'Seed restock due to cancellation',
                'created_at' => $now->copy()->subDay(),
                'updated_at' => $now->copy()->subDay(),
            ]);

            $cancelledBook->increment('stock', 1);

            AdminActivityLog::create([
                'user_id' => $admin->id,
                'action' => 'order.status.updated',
                'target_type' => 'order',
                'target_id' => $order1->id,
                'meta' => [
                    'from' => 'processing',
                    'to' => 'completed',
                ],
                'ip_address' => '127.0.0.1',
                'user_agent' => 'seed-script',
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        });
    }

    /**
     * @param array<int, array{book: Book, quantity: int}> $items
     */
    private function createOrderWithItems(
        string $key,
        int $userId,
        ?Voucher $voucher,
        string $receiverName,
        string $receiverEmail,
        string $receiverPhone,
        string $shippingAddress,
        string $status,
        array $items,
        \Carbon\CarbonInterface $createdAt
    ): Order {
        $total = 0.0;
        foreach ($items as $item) {
            $total += (float) $item['book']->price * $item['quantity'];
        }

        $discount = 0.0;
        if ($voucher && $total >= (float) $voucher->min_order_value) {
            $discount = (float) $voucher->discount_amount;
        }

        $final = max($total - $discount, 0);

        $order = Order::create([
            'user_id' => $userId,
            'idempotency_key' => $key,
            'voucher_id' => $voucher?->id,
            'receiver_name' => $receiverName,
            'receiver_email' => $receiverEmail,
            'receiver_phone' => $receiverPhone,
            'shipping_address' => $shippingAddress,
            'total_amount' => number_format($total, 4, '.', ''),
            'discount_amount' => number_format($discount, 4, '.', ''),
            'final_amount' => number_format($final, 4, '.', ''),
            'status' => $status,
            'created_at' => $createdAt,
            'updated_at' => $createdAt,
        ]);

        foreach ($items as $item) {
            OrderItem::create([
                'order_id' => $order->id,
                'product_id' => $item['book']->id,
                'quantity' => $item['quantity'],
                'price' => $item['book']->price,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

            InventoryTransaction::create([
                'product_id' => $item['book']->id,
                'order_id' => $order->id,
                'type' => 'export',
                'quantity' => $item['quantity'],
                'note' => 'Seed order export',
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

            $item['book']->decrement('stock', $item['quantity']);
        }

        if ($voucher && $discount > 0) {
            $voucher->increment('used_count');
        }

        return $order;
    }
}
