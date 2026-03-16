<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\CheckoutRequest;
use App\Models\Book;
use App\Services\CheckoutService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly CheckoutService $checkoutService
    ) {}

    public function create(): Response
    {
        $books = Book::query()
            ->where('is_active', true)
            ->where('price', '>', 0)
            ->whereHas('inventoryTransactions', function ($query): void {
                $query
                    ->where('type', 'import')
                    ->where('quantity', '>', 0)
                    ->whereNotNull('unit_cost')
                    ->where('unit_cost', '>', 0);
            })
            ->orderBy('id')
            ->get(['id', 'title', 'price']);

        $cartItems = $books->map(static fn (Book $book): array => [
            'book_id' => $book->id,
            'title' => $book->title,
            'price' => (float) $book->price,
            'quantity' => 1,
        ])->values()->all();

        $subtotal = array_reduce(
            $cartItems,
            static fn (float $sum, array $item): float => $sum + ($item['price'] * $item['quantity']),
            0.0
        );

        return Inertia::render('CheckoutPage', [
            'user' => request()->user() ?? ['id' => 1, 'name' => 'John Doe', 'email' => 'john@test.com'], // Fallback for testing UI without login
            'cartItems' => $cartItems,
            'subtotal' => $subtotal,
            'shippingFee' => 30000,
            'voucherPreview' => null
        ]);
    }

    public function store(CheckoutRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $order = $this->checkoutService->processCheckout(
            $request->user()->id ?? 1, // Fallback for testing without login
            $validated['idempotency_key'],
            $validated['receiver_name'],
            $validated['receiver_email'],
            $validated['receiver_phone'],
            $validated['shipping_address'],
            $validated['cart_items'],
            $validated['voucher_code'] ?? null
        );

        return redirect()->route('orders.thankyou', ['order' => $order->id]);
    }

    public function thankyou(\App\Models\Order $order): Response
    {
        return Inertia::render('ThankYou', [
            'order' => $order
        ]);
    }
}
