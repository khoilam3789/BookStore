<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\AdminActivityLog;
use Illuminate\Http\Request;

class AdminActivityLogger
{
    public static function log(Request $request, string $action, ?string $targetType = null, ?int $targetId = null, array $meta = []): void
    {
        AdminActivityLog::create([
            'user_id' => $request->user()?->id,
            'action' => $action,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'meta' => $meta ?: null,
            'ip_address' => $request->ip(),
            'user_agent' => mb_substr((string) $request->userAgent(), 0, 512),
        ]);
    }
}
