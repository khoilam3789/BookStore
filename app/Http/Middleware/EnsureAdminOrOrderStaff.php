<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminOrOrderStaff
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            abort(403, 'Bạn không có quyền truy cập khu vực này.');
        }

        if ($user->role === 'admin' || $user->role === 'order_staff' || $user->is_admin) {
            return $next($request);
        }

        abort(403, 'Bạn không có quyền truy cập khu vực này.');
    }
}
