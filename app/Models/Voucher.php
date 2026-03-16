<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Voucher extends Model
{
    protected $fillable = [
        'code',
        'is_active',
        'discount_amount',
        'min_order_value',
        'usage_limit',
        'used_count',
        'start_at',
        'expire_at',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'discount_amount' => 'decimal:4',
        'min_order_value' => 'decimal:4',
        'usage_limit' => 'integer',
        'used_count' => 'integer',
        'start_at' => 'datetime',
        'expire_at' => 'datetime',
    ];

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
