<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\InventoryTransaction;
use App\Models\Order;
use App\Services\AdminActivityLogger;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    /**
     * @var array<string, list<string>>
     */
    private const STATUS_TRANSITIONS = [
        'pending' => ['processing', 'cancelled'],
        'processing' => ['completed', 'cancelled'],
        'cancelled' => [],
        'completed' => [],
    ];

    public function index(): Response
    {
        return Inertia::render('Admin/Orders/Index', [
            'orders' => Order::query()
                ->with(['items.book'])
                ->latest('id')
                ->paginate(12)
                ->through(function (Order $order): array {
                    return [
                        'id' => $order->id,
                        'receiver_name' => $order->receiver_name,
                        'shipping_address' => $order->shipping_address,
                        'total_amount' => (float) $order->total_amount,
                        'discount_amount' => (float) $order->discount_amount,
                        'final_amount' => (float) $order->final_amount,
                        'status' => $order->status,
                        'created_at' => $order->created_at?->toDateTimeString(),
                        'items' => $order->items->map(fn ($item): array => [
                            'title' => $item->book?->title,
                            'quantity' => (int) $item->quantity,
                            'price' => (float) $item->price,
                        ])->values()->all(),
                    ];
                }),
        ]);
    }

    public function updateStatus(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,processing,cancelled,completed'],
        ]);

        $targetStatus = $validated['status'];
        $result = DB::transaction(function () use ($order, $targetStatus): array {
            $lockedOrder = Order::query()
                ->whereKey($order->id)
                ->lockForUpdate()
                ->with(['items.book', 'voucher'])
                ->firstOrFail();

            $currentStatus = (string) $lockedOrder->status;
            if ($currentStatus === 'completed') {
                return [
                    'ok' => false,
                    'message' => 'Đơn đã hoàn thành và không thể thay đổi trạng thái.',
                ];
            }

            if ($targetStatus === $currentStatus) {
                return [
                    'ok' => true,
                    'no_change' => true,
                    'from' => $currentStatus,
                    'to' => $targetStatus,
                    'restocked' => false,
                    'message' => 'Trạng thái đơn hàng không thay đổi.',
                ];
            }

            $allowedTargets = self::STATUS_TRANSITIONS[$currentStatus] ?? [];
            if (!in_array($targetStatus, $allowedTargets, true)) {
                return [
                    'ok' => false,
                    'message' => 'Không thể chuyển trạng thái theo luồng hiện tại.',
                ];
            }

            $restocked = false;

            if ($targetStatus === 'cancelled' && in_array($currentStatus, ['pending', 'processing'], true)) {
                $alreadyRestocked = InventoryTransaction::query()
                    ->where('order_id', $lockedOrder->id)
                    ->where('type', 'restock')
                    ->exists();

                if (!$alreadyRestocked) {
                    $restockLogs = [];
                    $now = now();

                    foreach ($lockedOrder->items as $item) {
                        if ($item->book === null) {
                            continue;
                        }

                        $item->book->increment('stock', (int) $item->quantity);

                        $restockLogs[] = [
                            'product_id' => $item->product_id,
                            'order_id' => $lockedOrder->id,
                            'type' => 'restock',
                            'quantity' => (int) $item->quantity,
                            'note' => 'Restock due to order cancellation',
                            'created_at' => $now,
                            'updated_at' => $now,
                        ];
                    }

                    if (!empty($restockLogs)) {
                        InventoryTransaction::insert($restockLogs);
                    }

                    if ($lockedOrder->voucher_id !== null && $lockedOrder->voucher && $lockedOrder->voucher->used_count > 0) {
                        $lockedOrder->voucher->decrement('used_count');
                    }

                    $restocked = true;
                }
            }

            $lockedOrder->update([
                'status' => $targetStatus,
            ]);

            return [
                'ok' => true,
                'no_change' => false,
                'from' => $currentStatus,
                'to' => $targetStatus,
                'restocked' => $restocked,
                'message' => 'Đã cập nhật trạng thái đơn hàng.',
            ];
        });

        if (($result['ok'] ?? false) === false) {
            return back()->with('error', (string) ($result['message'] ?? 'Không thể cập nhật trạng thái đơn hàng.'));
        }

        if (($result['no_change'] ?? false) === true) {
            return back()->with('success', (string) $result['message']);
        }

        AdminActivityLogger::log($request, 'order.status.updated', 'order', (int) $order->id, [
            'from' => (string) ($result['from'] ?? ''),
            'to' => (string) ($result['to'] ?? ''),
            'restocked' => (bool) ($result['restocked'] ?? false),
        ]);

        return back()->with('success', (string) $result['message']);
    }
}
