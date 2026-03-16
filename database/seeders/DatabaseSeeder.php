<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create a Test User
        $user = User::firstOrCreate(
            ['email' => 'john@test.com'],
            [
                'name' => 'John Doe',
                'password' => Hash::make('password'),
                'is_admin' => true,
                'role' => User::ROLE_ADMIN,
                'email_verified_at' => now(),
            ]
        );

        if (!$user->is_admin || $user->role !== User::ROLE_ADMIN) {
            $user->update([
                'is_admin' => true,
                'role' => User::ROLE_ADMIN,
            ]);
        }

        User::firstOrCreate(
            ['email' => 'staff.order@test.com'],
            [
                'name' => 'Order Staff',
                'password' => Hash::make('password'),
                'is_admin' => false,
                'role' => User::ROLE_ORDER_STAFF,
                'email_verified_at' => now(),
            ]
        );

        // 2. Create Sample Books
        Book::firstOrCreate(
            ['sku' => 'BOOK-001'],
            [
                'title' => 'The Great Gatsby',
                'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=The+Great+Gatsby',
                'price' => '150000.0000',
                'stock' => 100,
                'is_active' => true,
            ]
        );

        Book::firstOrCreate(
            ['sku' => 'BOOK-002'],
            [
                'title' => 'Sapiens: Lược Sử Loài Người',
                'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Sapiens',
                'price' => '250000.0000',
                'stock' => 50,
                'is_active' => true,
            ]
        );

        $this->call(BookCatalogSeeder::class);
        $this->call(BookClassicCatalogSeeder::class);

        // 3. Create Sample Voucher
        Voucher::firstOrCreate(
            ['code' => 'MINHLONG2024'],
            [
                'is_active' => true,
                'discount_amount' => '50000.0000',
                'min_order_value' => '200000.0000',
                'usage_limit' => 100,
                'used_count' => 0,
                'start_at' => now()->subDay(),
                'expire_at' => now()->addDays(30),
            ]
        );

        $this->call(BusinessSampleSeeder::class);

        $this->command->info('Đã tạo dữ liệu mẫu đầy đủ (Sách, User, Voucher, Orders, OrderItems, InventoryTransactions, Logs) thành công!');
    }
}
