<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (DB::getDriverName() !== 'sqlite') {
            return;
        }

        DB::statement('PRAGMA foreign_keys=OFF');

        DB::statement(<<<'SQL'
    CREATE TABLE orders_new (
            id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
            user_id INTEGER NOT NULL,
            idempotency_key VARCHAR NOT NULL,
            receiver_name VARCHAR(120),
            receiver_email VARCHAR,
            receiver_phone VARCHAR(20),
            shipping_address VARCHAR(255),
            total_amount NUMERIC NOT NULL,
            discount_amount NUMERIC NOT NULL DEFAULT 0,
            final_amount NUMERIC NOT NULL DEFAULT 0,
            status VARCHAR NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'cancelled')),
            created_at DATETIME,
            updated_at DATETIME,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE
        )
    SQL);

        DB::statement(<<<'SQL'
    INSERT INTO orders_new (
            id, user_id, idempotency_key, receiver_name, receiver_email, receiver_phone, shipping_address,
            total_amount, discount_amount, final_amount, status, created_at, updated_at
        )
        SELECT
            id, user_id, idempotency_key, receiver_name, receiver_email, receiver_phone, shipping_address,
            total_amount, discount_amount, final_amount, status, created_at, updated_at
        FROM orders
    SQL);

        DB::statement('DROP TABLE orders');
        DB::statement('ALTER TABLE orders_new RENAME TO orders');

        DB::statement('CREATE UNIQUE INDEX orders_idempotency_key_unique ON orders (idempotency_key)');
        DB::statement('CREATE INDEX orders_idempotency_key_index ON orders (idempotency_key)');
        DB::statement('CREATE INDEX orders_user_id_index ON orders (user_id)');
        DB::statement('CREATE INDEX orders_status_index ON orders (status)');

        DB::statement('PRAGMA foreign_keys=ON');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::getDriverName() !== 'sqlite') {
            return;
        }

        DB::statement('PRAGMA foreign_keys=OFF');

        DB::statement(<<<'SQL'
    CREATE TABLE orders_old (
            id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
            user_id INTEGER NOT NULL,
            idempotency_key VARCHAR NOT NULL,
            receiver_name VARCHAR(120),
            receiver_email VARCHAR,
            receiver_phone VARCHAR(20),
            shipping_address VARCHAR(255),
            total_amount NUMERIC NOT NULL,
            discount_amount NUMERIC NOT NULL DEFAULT 0,
            final_amount NUMERIC NOT NULL DEFAULT 0,
            status VARCHAR NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'cancelled')),
            created_at DATETIME,
            updated_at DATETIME,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE
        )
    SQL);

        DB::statement(<<<'SQL'
    INSERT INTO orders_old (
            id, user_id, idempotency_key, receiver_name, receiver_email, receiver_phone, shipping_address,
            total_amount, discount_amount, final_amount, status, created_at, updated_at
        )
        SELECT
            id,
            user_id,
            idempotency_key,
            receiver_name,
            receiver_email,
            receiver_phone,
            shipping_address,
            total_amount,
            discount_amount,
            final_amount,
            CASE WHEN status = 'completed' THEN 'processing' ELSE status END,
            created_at,
            updated_at
        FROM orders
SQL);

        DB::statement('DROP TABLE orders');
        DB::statement('ALTER TABLE orders_old RENAME TO orders');

        DB::statement('CREATE UNIQUE INDEX orders_idempotency_key_unique ON orders (idempotency_key)');
        DB::statement('CREATE INDEX orders_idempotency_key_index ON orders (idempotency_key)');
        DB::statement('CREATE INDEX orders_user_id_index ON orders (user_id)');
        DB::statement('CREATE INDEX orders_status_index ON orders (status)');

        DB::statement('PRAGMA foreign_keys=ON');
    }
};
