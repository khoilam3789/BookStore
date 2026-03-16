<?php

use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\StorefrontController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\ActivityLogController as AdminActivityLogController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\RevenueController as AdminRevenueController;
use App\Http\Controllers\Admin\InventoryImportController as AdminInventoryImportController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Admin\VoucherController as AdminVoucherController;
use Illuminate\Support\Facades\Route;
use App\Models\User;
use Inertia\Inertia;

Route::get('/', [StorefrontController::class, 'index'])->name('storefront.home');
Route::get('/products/{product}', [StorefrontController::class, 'show'])->name('storefront.products.show');

Route::get('/dashboard', function () {
    $user = request()->user();

    if ($user?->role === User::ROLE_ADMIN || $user?->is_admin) {
        return redirect()->route('admin.dashboard');
    }

    if ($user?->role === User::ROLE_ORDER_STAFF) {
        return redirect()->route('admin.orders.index');
    }

    return redirect()->route('storefront.home');
})->middleware('auth')->name('dashboard');

Route::prefix('admin')->name('admin.')->middleware(['auth'])->group(function () {
    Route::middleware('admin')->group(function () {
    Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');

    Route::get('/products', [AdminProductController::class, 'index'])->name('products.index');
    Route::post('/products', [AdminProductController::class, 'store'])->name('products.store');
    Route::put('/products/{product}', [AdminProductController::class, 'update'])->name('products.update');
    Route::delete('/products/{product}', [AdminProductController::class, 'destroy'])->name('products.destroy');

    Route::get('/inventory/imports', [AdminInventoryImportController::class, 'index'])->name('inventory.imports.index');
    Route::post('/inventory/imports', [AdminInventoryImportController::class, 'store'])->name('inventory.imports.store');

    Route::get('/revenue', [AdminRevenueController::class, 'index'])->name('revenue.index');

    Route::get('/vouchers', [AdminVoucherController::class, 'index'])->name('vouchers.index');
    Route::post('/vouchers', [AdminVoucherController::class, 'store'])->name('vouchers.store');
    Route::put('/vouchers/{voucher}', [AdminVoucherController::class, 'update'])->name('vouchers.update');
    Route::delete('/vouchers/{voucher}', [AdminVoucherController::class, 'destroy'])->name('vouchers.destroy');

    Route::get('/users', [AdminUserController::class, 'index'])->name('users.index');
    Route::post('/users', [AdminUserController::class, 'store'])->name('users.store');
    Route::put('/users/{user}', [AdminUserController::class, 'update'])->name('users.update');

    Route::get('/logs', [AdminActivityLogController::class, 'index'])->name('logs.index');
    });

    Route::middleware('admin_or_order_staff')->group(function () {
        Route::get('/orders', [AdminOrderController::class, 'index'])->name('orders.index');
        Route::put('/orders/{order}/status', [AdminOrderController::class, 'updateStatus'])->name('orders.status');
    });
});

Route::get('/checkout', [CheckoutController::class, 'create'])->name('checkout.index');
Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');
Route::get('/orders/thankyou/{order}', [CheckoutController::class, 'thankyou'])->name('orders.thankyou');

// For testing purposes during setup without auth
Route::get('/test-checkout', [CheckoutController::class, 'create'])->name('test.checkout.index');
Route::post('/test-checkout', [CheckoutController::class, 'store'])->name('test.checkout.store');

require __DIR__.'/auth.php';
