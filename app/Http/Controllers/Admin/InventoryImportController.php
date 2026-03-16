<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\InventoryTransaction;
use App\Services\AdminActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use RuntimeException;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class InventoryImportController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Inventory/Imports', [
            'books' => Book::query()
                ->orderBy('title')
                ->get(['id', 'title', 'sku', 'stock', 'price'])
                ->map(fn (Book $book): array => [
                    'id' => $book->id,
                    'title' => $book->title,
                    'sku' => $book->sku,
                    'stock' => (int) $book->stock,
                    'price' => (float) $book->price,
                ])
                ->values()
                ->all(),
            'transactions' => InventoryTransaction::query()
                ->with('product:id,title,sku')
                ->whereIn('type', ['import', 'adjustment'])
                ->latest('id')
                ->paginate(20)
                ->through(fn (InventoryTransaction $transaction): array => [
                    'id' => $transaction->id,
                    'type' => $transaction->type,
                    'quantity' => (int) $transaction->quantity,
                    'unit_cost' => $transaction->unit_cost !== null ? (float) $transaction->unit_cost : null,
                    'supplier_name' => $transaction->supplier_name,
                    'note' => $transaction->note,
                    'created_at' => $transaction->created_at?->toDateTimeString(),
                    'product' => $transaction->product ? [
                        'id' => $transaction->product->id,
                        'title' => $transaction->product->title,
                        'sku' => $transaction->product->sku,
                    ] : null,
                ])
                ->withQueryString(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'type' => ['required', 'in:import,adjustment'],
            'quantity' => ['required', 'integer', 'not_in:0'],
            'unit_cost' => ['nullable', 'numeric', 'min:0', 'required_if:type,import'],
            'supplier_name' => ['nullable', 'string', 'max:120'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        if ($validated['type'] === 'import' && $validated['quantity'] < 1) {
            return back()->with('error', 'Phiếu nhập kho phải có số lượng > 0.');
        }

        if ($validated['type'] === 'import' && (float) ($validated['unit_cost'] ?? 0) <= 0) {
            return back()->with('error', 'Phiếu nhập kho phải có giá nhập lớn hơn 0.');
        }

        try {
            DB::transaction(function () use ($request, $validated): void {
                $book = Book::query()->lockForUpdate()->findOrFail($validated['product_id']);

                $newStock = $book->stock + (int) $validated['quantity'];
                if ($newStock < 0) {
                    throw new RuntimeException('Điều chỉnh tồn kho không hợp lệ (âm tồn kho).');
                }

                $book->update([
                    'stock' => $newStock,
                ]);

                $transaction = InventoryTransaction::create([
                    'product_id' => (int) $validated['product_id'],
                    'type' => $validated['type'],
                    'quantity' => (int) $validated['quantity'],
                    'unit_cost' => $validated['unit_cost'] ?? null,
                    'supplier_name' => $validated['supplier_name'] ?? null,
                    'note' => $validated['note'] ?? null,
                ]);

                AdminActivityLogger::log($request, 'inventory.import.created', 'inventory_transaction', (int) $transaction->id, [
                    'product_id' => (int) $validated['product_id'],
                    'type' => $validated['type'],
                    'quantity' => (int) $validated['quantity'],
                    'stock_after' => $newStock,
                ]);
            });
        } catch (RuntimeException $exception) {
            return back()->with('error', $exception->getMessage());
        }

        return back()->with('success', 'Đã ghi nhận phiếu nhập/điều chỉnh kho.');
    }
}
