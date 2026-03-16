<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Voucher;
use App\Services\AdminActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VoucherController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Vouchers/Index', [
            'vouchers' => Voucher::query()
                ->latest('id')
                ->paginate(15),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:60', 'unique:vouchers,code'],
            'discount_amount' => ['required', 'numeric', 'min:0'],
            'min_order_value' => ['required', 'numeric', 'min:0'],
            'usage_limit' => ['nullable', 'integer', 'min:1'],
            'start_at' => ['nullable', 'date'],
            'expire_at' => ['nullable', 'date', 'after_or_equal:start_at'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $voucher = Voucher::create([
            'code' => strtoupper($validated['code']),
            'is_active' => (bool) ($validated['is_active'] ?? true),
            'discount_amount' => number_format((float) $validated['discount_amount'], 4, '.', ''),
            'min_order_value' => number_format((float) $validated['min_order_value'], 4, '.', ''),
            'usage_limit' => $validated['usage_limit'] ?? null,
            'used_count' => 0,
            'start_at' => $validated['start_at'] ?? null,
            'expire_at' => $validated['expire_at'] ?? null,
        ]);

        AdminActivityLogger::log($request, 'voucher.created', 'voucher', (int) $voucher->id, [
            'code' => $voucher->code,
        ]);

        return back()->with('success', 'Đã tạo voucher mới.');
    }

    public function update(Request $request, Voucher $voucher): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:60', 'unique:vouchers,code,' . $voucher->id],
            'discount_amount' => ['required', 'numeric', 'min:0'],
            'min_order_value' => ['required', 'numeric', 'min:0'],
            'usage_limit' => ['nullable', 'integer', 'min:1'],
            'start_at' => ['nullable', 'date'],
            'expire_at' => ['nullable', 'date', 'after_or_equal:start_at'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $voucher->update([
            'code' => strtoupper($validated['code']),
            'is_active' => (bool) ($validated['is_active'] ?? false),
            'discount_amount' => number_format((float) $validated['discount_amount'], 4, '.', ''),
            'min_order_value' => number_format((float) $validated['min_order_value'], 4, '.', ''),
            'usage_limit' => $validated['usage_limit'] ?? null,
            'start_at' => $validated['start_at'] ?? null,
            'expire_at' => $validated['expire_at'] ?? null,
        ]);

        AdminActivityLogger::log($request, 'voucher.updated', 'voucher', (int) $voucher->id, [
            'code' => $voucher->code,
        ]);

        return back()->with('success', 'Đã cập nhật voucher.');
    }

    public function destroy(Voucher $voucher): RedirectResponse
    {
        $snapshot = [
            'code' => $voucher->code,
        ];
        $voucher->delete();

        AdminActivityLogger::log(request(), 'voucher.deleted', 'voucher', (int) $voucher->id, $snapshot);

        return back()->with('success', 'Đã xóa voucher.');
    }
}
