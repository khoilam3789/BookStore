<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\InventoryTransaction;
use App\Services\AdminActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Database\QueryException;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Products/Index', [
            'products' => Book::query()
                ->with(['inventoryTransactions' => function ($query): void {
                    $query
                        ->where('type', 'import')
                        ->where('quantity', '>', 0)
                        ->whereNotNull('unit_cost')
                        ->latest('id')
                        ->limit(1);
                }])
                ->latest('id')
                ->paginate(15)
                ->through(fn (Book $book): array => [
                    'latest_import_cost' => $book->inventoryTransactions->isNotEmpty()
                        ? (float) $book->inventoryTransactions->first()->unit_cost
                        : null,
                    'id' => $book->id,
                    'title' => $book->title,
                    'category' => $book->category,
                    'sku' => $book->sku,
                    'image_url' => $book->image_url,
                    'price' => (float) $book->price,
                    'stock' => (int) $book->stock,
                    'is_active' => (bool) $book->is_active,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->merge([
            'image_url' => $request->filled('image_url') ? $request->input('image_url') : null,
        ]);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:120'],
            'sku' => ['required', 'string', 'max:60', 'unique:products,sku'],
            'image_url' => ['nullable', 'url', 'max:2048'],
            'price' => ['prohibited'],
            'stock' => ['prohibited'],
            'is_active' => ['prohibited'],
        ]);

        $book = Book::create([
            ...$validated,
            'stock' => 0,
            'is_active' => false,
            'price' => number_format(0, 4, '.', ''),
        ]);

        AdminActivityLogger::log($request, 'product.created', 'product', (int) $book->id, [
            'sku' => $book->sku,
            'title' => $book->title,
        ]);

        return back()->with('success', 'Đã tạo sách mới.');
    }

    public function update(Request $request, Book $product): RedirectResponse
    {
        $request->merge([
            'image_url' => $request->filled('image_url') ? $request->input('image_url') : null,
        ]);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:120'],
            'sku' => ['required', 'string', 'max:60', 'unique:products,sku,' . $product->id],
            'image_url' => ['nullable', 'url', 'max:2048'],
            'price' => ['nullable', 'numeric', 'min:0'],
            'stock' => ['prohibited'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $nextIsActive = (bool) ($validated['is_active'] ?? false);
        $nextPrice = array_key_exists('price', $validated)
            ? number_format((float) ($validated['price'] ?? 0), 4, '.', '')
            : number_format((float) $product->price, 4, '.', '');

        if ($nextIsActive) {
            if ($product->stock <= 0) {
                return back()->with('error', 'Không thể bật bán khi tồn kho bằng 0. Vui lòng nhập kho trước.');
            }

            $latestImport = InventoryTransaction::query()
                ->where('product_id', $product->id)
                ->where('type', 'import')
                ->where('quantity', '>', 0)
                ->whereNotNull('unit_cost')
                ->latest('id')
                ->first();

            if ($latestImport === null) {
                return back()->with('error', 'Không thể bật bán khi chưa có phiếu nhập kho có giá nhập hợp lệ.');
            }

            if ((float) $nextPrice <= 0) {
                return back()->with('error', 'Không thể bật bán khi chưa thiết lập giá bán hợp lệ.');
            }

            if ((float) $nextPrice < (float) $latestImport->unit_cost) {
                return back()->with('error', 'Giá bán không được thấp hơn giá nhập gần nhất.');
            }
        }

        $product->update([
            ...$validated,
            'is_active' => $nextIsActive,
            'price' => $nextPrice,
        ]);

        AdminActivityLogger::log($request, 'product.updated', 'product', (int) $product->id, [
            'sku' => $product->sku,
            'title' => $product->title,
        ]);

        return back()->with('success', 'Đã cập nhật sách.');
    }

    public function destroy(string $product): RedirectResponse
    {
        $book = Book::query()->find($product);
        if ($book === null) {
            return back()->with('error', 'Sản phẩm không tồn tại hoặc đã bị xóa trước đó.');
        }

        $snapshot = [
            'sku' => $book->sku,
            'title' => $book->title,
        ];
        try {
            $book->delete();
        } catch (QueryException) {
            return back()->with('error', 'Không thể xóa sản phẩm đã phát sinh giao dịch. Vui lòng chuyển sang trạng thái ngừng bán.');
        }

        AdminActivityLogger::log(request(), 'product.deleted', 'product', (int) $book->id, $snapshot);

        return back()->with('success', 'Đã xóa sách.');
    }
}
