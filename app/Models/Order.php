<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'user_id',
        'idempotency_key',
        'voucher_id',
        'receiver_name',
        'receiver_email',
        'receiver_phone',
        'shipping_address',
        'total_amount',
        'discount_amount',
        'final_amount',
        'status',
    ];

    protected $casts = [
        'total_amount' => 'decimal:4',
        'discount_amount' => 'decimal:4',
        'final_amount' => 'decimal:4',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function voucher(): BelongsTo
    {
        return $this->belongsTo(Voucher::class);
    }

    public function inventoryTransactions(): HasMany
    {
        return $this->hasMany(InventoryTransaction::class);
    }
}
