<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Book;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    public function index(): Response
    {
        $search = request('search');
        $category = request('category', 'All');

        $query = Book::query();

        if ($search) {
            $query->where(function (\Illuminate\Database\Eloquent\Builder $q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        if ($category !== 'All') {
            $query->where('category', $category);
        }

        $products = $query
            ->orderByDesc('is_active')
            ->orderBy('title')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Book $book) => [
                'id' => $book->id,
                'title' => $book->title,
                'sku' => $book->sku,
                'author' => null,
                'image_url' => $book->image_url,
                'category' => $book->category,
                'price' => (float) $book->price,
                'stock' => (int) $book->stock,
                'is_active' => (bool) $book->is_active,
            ]);

        $categories = Book::query()
            ->select('category')
            ->distinct()
            ->pluck('category')
            ->sort()
            ->values()
            ->all();

        return Inertia::render('Storefront/Home', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'category' => $category,
            ],
        ]);
    }

    public function show(Book $product): Response
    {
        return Inertia::render('Storefront/ProductDetail', [
            'product' => [
                'id' => $product->id,
                'title' => $product->title,
                'sku' => $product->sku,
                'author' => null,
                'image_url' => $product->image_url,
                'category' => $this->inferCategory($product->title),
                'price' => (float) $product->price,
                'stock' => (int) $product->stock,
                'is_active' => (bool) $product->is_active,
            ],
        ]);
    }

    private function inferCategory(string $title): string
    {
        $normalized = mb_strtolower($title);

        $mapping = [
            'Van hoc' => ['tieu thuyet', 'novel', 'gatsby', 'book thief', 'mockingbird', 'pride', 'harry potter'],
            'Kinh te' => ['kinh te', 'business', 'startup', 'money', 'giau', 'ngheo', 'marketing'],
            'Ky nang song' => ['ky nang', 'self-help', 'habit', 'tu duy', 'song', 'ban than', 'tam ly'],
            'Khoa hoc' => ['science', 'khoa hoc', 'sapiens', 'brief history', 'universe', 'physics'],
            'Lich su' => ['lich su', 'history', 'chien tranh', 'world war'],
            'Thieu nhi' => ['children', 'kid', 'co tich', 'thiếu nhi'],
        ];

        foreach ($mapping as $category => $keywords) {
            foreach ($keywords as $keyword) {
                if (str_contains($normalized, $keyword)) {
                    return $category;
                }
            }
        }

        return 'Khac';
    }
}
