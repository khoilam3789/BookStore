<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\InventoryTransaction;
use App\Models\Order;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RevenueController extends Controller
{
    public function index(Request $request): Response
    {
        $filterType = in_array($request->query('filter_type'), ['day', 'month'], true)
            ? (string) $request->query('filter_type')
            : 'month';

        $selectedDate = $this->normalizeDate((string) $request->query('date', now()->toDateString()));
        $selectedMonth = $this->normalizeMonth((string) $request->query('month', now()->format('Y-m')));

        $baseQuery = Order::query()->where('status', 'completed');
        $filteredQuery = $this->applyPeriodFilter($baseQuery, $filterType, $selectedDate, $selectedMonth);

        $periodOrders = (clone $filteredQuery)
            ->with(['items:id,order_id,product_id,quantity'])
            ->get(['id', 'final_amount', 'created_at']);

        $productIds = $periodOrders
            ->flatMap(fn (Order $order) => $order->items->pluck('product_id'))
            ->unique()
            ->values()
            ->all();

        $latestImportCosts = $this->getLatestImportCostsByProduct($productIds);

        $orderCosts = [];
        foreach ($periodOrders as $order) {
            $orderCosts[(int) $order->id] = $this->calculateOrderCost($order, $latestImportCosts);
        }

        $orders = (clone $filteredQuery)
            ->with(['items:id,order_id,product_id,quantity'])
            ->latest('id')
            ->paginate(20)
            ->through(fn (Order $order): array => [
                'id' => $order->id,
                'receiver_name' => $order->receiver_name,
                'status' => $order->status,
                'total_amount' => (float) $order->total_amount,
                'discount_amount' => (float) $order->discount_amount,
                'final_amount' => (float) $order->final_amount,
                'cost_amount' => (float) ($orderCosts[(int) $order->id] ?? 0.0),
                'profit_amount' => (float) ((float) $order->final_amount - ($orderCosts[(int) $order->id] ?? 0.0)),
                'created_at' => $order->created_at?->toDateTimeString(),
            ])
            ->withQueryString();

        $revenue = (float) $periodOrders->sum(fn (Order $order): float => (float) $order->final_amount);
        $cost = (float) array_sum($orderCosts);
        $profit = $revenue - $cost;

        $summary = [
            'orders_count' => $periodOrders->count(),
            'revenue' => $revenue,
            'cost' => $cost,
            'profit' => $profit,
            'profit_margin' => $revenue > 0
                ? (float) (($profit / $revenue) * 100)
                : 0.0,
            'average_order_value' => $periodOrders->count() > 0
                ? (float) ($revenue / $periodOrders->count())
                : 0.0,
        ];

        $periodStats = $this->buildPeriodStats($periodOrders->all(), $orderCosts, $filterType, $selectedDate, $selectedMonth);

        return Inertia::render('Admin/Revenue/Index', [
            'filters' => [
                'filter_type' => $filterType,
                'date' => $selectedDate,
                'month' => $selectedMonth,
            ],
            'summary' => $summary,
            'periodStats' => $periodStats,
            'orders' => $orders,
        ]);
    }

    private function applyPeriodFilter(Builder $query, string $filterType, string $selectedDate, string $selectedMonth): Builder
    {
        if ($filterType === 'day') {
            return $query->whereDate('created_at', $selectedDate);
        }

        $month = Carbon::createFromFormat('Y-m', $selectedMonth);

        return $query
            ->whereYear('created_at', $month->year)
            ->whereMonth('created_at', $month->month);
    }

    /**
     * @param array<int, Order> $orders
     * @param array<int, float> $orderCosts
     * @return array<int, array{label: string, revenue: float, cost: float, profit: float, orders: int}>
     */
    private function buildPeriodStats(array $orders, array $orderCosts, string $filterType, string $selectedDate, string $selectedMonth): array
    {
        if ($filterType === 'day') {
            $hourlyBuckets = [];
            for ($hour = 0; $hour < 24; $hour++) {
                $label = str_pad((string) $hour, 2, '0', STR_PAD_LEFT) . ':00';
                $hourlyBuckets[$label] = ['label' => $label, 'revenue' => 0.0, 'cost' => 0.0, 'profit' => 0.0, 'orders' => 0];
            }

            foreach ($orders as $order) {
                if (!$order->created_at) {
                    continue;
                }

                $label = $order->created_at->format('H:00');
                $orderCost = (float) ($orderCosts[(int) $order->id] ?? 0.0);
                $hourlyBuckets[$label]['revenue'] += (float) $order->final_amount;
                $hourlyBuckets[$label]['cost'] += $orderCost;
                $hourlyBuckets[$label]['profit'] += (float) $order->final_amount - $orderCost;
                $hourlyBuckets[$label]['orders']++;
            }

            return array_values($hourlyBuckets);
        }

        $month = Carbon::createFromFormat('Y-m', $selectedMonth);
        $daysInMonth = (int) $month->daysInMonth;

        $dailyBuckets = [];
        for ($day = 1; $day <= $daysInMonth; $day++) {
            $label = $month->copy()->day($day)->format('d/m');
            $dailyBuckets[$label] = ['label' => $label, 'revenue' => 0.0, 'cost' => 0.0, 'profit' => 0.0, 'orders' => 0];
        }

        foreach ($orders as $order) {
            if (!$order->created_at) {
                continue;
            }

            $label = $order->created_at->format('d/m');
            if (!isset($dailyBuckets[$label])) {
                continue;
            }

            $orderCost = (float) ($orderCosts[(int) $order->id] ?? 0.0);
            $dailyBuckets[$label]['revenue'] += (float) $order->final_amount;
            $dailyBuckets[$label]['cost'] += $orderCost;
            $dailyBuckets[$label]['profit'] += (float) $order->final_amount - $orderCost;
            $dailyBuckets[$label]['orders']++;
        }

        return array_values($dailyBuckets);
    }

    /**
     * @param array<int, int> $productIds
     * @return array<int, float>
     */
    private function getLatestImportCostsByProduct(array $productIds): array
    {
        if ($productIds === []) {
            return [];
        }

        $transactions = InventoryTransaction::query()
            ->whereIn('product_id', $productIds)
            ->where('type', 'import')
            ->where('quantity', '>', 0)
            ->whereNotNull('unit_cost')
            ->orderByDesc('id')
            ->get(['product_id', 'unit_cost']);

        $costs = [];
        foreach ($transactions as $transaction) {
            $productId = (int) $transaction->product_id;
            if (array_key_exists($productId, $costs)) {
                continue;
            }

            $costs[$productId] = (float) $transaction->unit_cost;
        }

        return $costs;
    }

    /**
     * @param array<int, float> $latestImportCosts
     */
    private function calculateOrderCost(Order $order, array $latestImportCosts): float
    {
        return (float) $order->items->sum(function ($item) use ($latestImportCosts): float {
            $unitCost = (float) ($latestImportCosts[(int) $item->product_id] ?? 0.0);
            return $unitCost * (int) $item->quantity;
        });
    }

    private function normalizeDate(string $date): string
    {
        try {
            return Carbon::parse($date)->toDateString();
        } catch (\Throwable) {
            return now()->toDateString();
        }
    }

    private function normalizeMonth(string $month): string
    {
        try {
            return Carbon::createFromFormat('Y-m', $month)->format('Y-m');
        } catch (\Throwable) {
            return now()->format('Y-m');
        }
    }
}
