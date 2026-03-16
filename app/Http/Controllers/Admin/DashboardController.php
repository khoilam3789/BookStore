<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminActivityLog;
use App\Models\Book;
use App\Models\Order;
use App\Models\Voucher;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'books' => Book::count(),
                'activeBooks' => Book::where('is_active', true)->count(),
                'orders' => Order::count(),
                'pendingOrders' => Order::where('status', 'pending')->count(),
                'vouchers' => Voucher::count(),
                'activeVouchers' => Voucher::where('is_active', true)->count(),
                'users' => User::count(),
                'admins' => User::where('is_admin', true)->count(),
                'activityLogs' => AdminActivityLog::count(),
            ],
            'recentOrders' => Order::query()
                ->latest('id')
                ->limit(8)
                ->get(['id', 'receiver_name', 'final_amount', 'status', 'created_at']),
            'lowStockBooks' => Book::query()
                ->where('stock', '<', 10)
                ->orderBy('stock')
                ->orderBy('title')
                ->limit(8)
                ->get(['id', 'title', 'sku', 'stock']),
        ]);
    }
}
