<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'idempotency_key' => ['required', 'string', 'uuid'],
            'receiver_name' => ['required', 'string', 'min:2', 'max:120'],
            'receiver_email' => ['required', 'email', 'max:255'],
            'receiver_phone' => ['required', 'string', 'regex:/^0[0-9]{9,10}$/'],
            'shipping_city' => ['required', 'string', 'max:120'],
            'shipping_district' => ['required', 'string', 'max:120'],
            'shipping_ward' => ['required', 'string', 'max:120'],
            'shipping_address_line' => ['required', 'string', 'min:3', 'max:180'],
            'shipping_address' => ['required', 'string', 'min:5', 'max:255'],
            'cart_items' => ['required', 'array', 'min:1'],
            'cart_items.*.book_id' => ['required', 'integer', 'exists:products,id'],
            'cart_items.*.quantity' => ['required', 'integer', 'min:1'],
            'voucher_code' => ['nullable', 'string', 'exists:vouchers,code'],
        ];
    }
}
