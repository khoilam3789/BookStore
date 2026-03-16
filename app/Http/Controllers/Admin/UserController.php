<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AdminActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Users/Index', [
            'roles' => [
                User::ROLE_ADMIN,
                User::ROLE_ORDER_STAFF,
            ],
            'users' => User::query()
                ->withCount('orders')
                ->latest('id')
                ->paginate(15)
                ->through(fn (User $user): array => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'is_admin' => (bool) $user->is_admin,
                    'role' => (string) $user->role,
                    'orders_count' => (int) $user->orders_count,
                    'created_at' => $user->created_at?->toDateTimeString(),
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in([User::ROLE_ADMIN, User::ROLE_ORDER_STAFF])],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'is_admin' => $validated['role'] === User::ROLE_ADMIN,
            'email_verified_at' => now(),
        ]);

        AdminActivityLogger::log($request, 'user.created', 'user', (int) $user->id, [
            'email' => $user->email,
            'role' => $user->role,
        ]);

        return back()->with('success', 'Đã tạo tài khoản người dùng mới.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['required', Rule::in([User::ROLE_ADMIN, User::ROLE_ORDER_STAFF])],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        $isAdmin = $validated['role'] === User::ROLE_ADMIN;
        $currentUser = $request->user();

        if ($currentUser && $currentUser->id === $user->id && !$isAdmin) {
            return back()->with('error', 'Không thể tự gỡ quyền admin của chính bạn.');
        }

        $payload = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'is_admin' => $isAdmin,
        ];

        if (!empty($validated['password'])) {
            $payload['password'] = Hash::make($validated['password']);
        }

        $user->update($payload);

        AdminActivityLogger::log($request, 'user.updated', 'user', (int) $user->id, [
            'email' => $user->email,
            'role' => $user->role,
            'is_admin' => (bool) $user->is_admin,
            'password_changed' => !empty($validated['password']),
        ]);

        return back()->with('success', 'Đã cập nhật tài khoản người dùng.');
    }
}
