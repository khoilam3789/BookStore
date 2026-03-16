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
CREATE TABLE inventory_transactions_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    product_id INTEGER NOT NULL,
    order_id INTEGER,
    type VARCHAR NOT NULL DEFAULT 'adjustment' CHECK (type IN ('import', 'export', 'restock', 'adjustment')),
    quantity INTEGER NOT NULL,
    unit_cost NUMERIC,
    supplier_name VARCHAR(120),
    note TEXT,
    created_at DATETIME,
    updated_at DATETIME,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL ON UPDATE CASCADE
)
SQL);

        DB::statement(<<<'SQL'
INSERT INTO inventory_transactions_new (
    id, product_id, order_id, type, quantity, note, created_at, updated_at
)
SELECT
    id,
    product_id,
    order_id,
    CASE WHEN type IN ('import', 'export') THEN type ELSE 'adjustment' END,
    quantity,
    note,
    created_at,
    updated_at
FROM inventory_transactions
SQL);

        DB::statement('DROP TABLE inventory_transactions');
        DB::statement('ALTER TABLE inventory_transactions_new RENAME TO inventory_transactions');
        DB::statement('CREATE INDEX inventory_transactions_product_id_index ON inventory_transactions (product_id)');
        DB::statement('CREATE INDEX inventory_transactions_order_id_index ON inventory_transactions (order_id)');
        DB::statement('CREATE INDEX inventory_transactions_type_index ON inventory_transactions (type)');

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
CREATE TABLE inventory_transactions_old (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    product_id INTEGER NOT NULL,
    order_id INTEGER,
    type VARCHAR NOT NULL CHECK (type IN ('import', 'export')),
    quantity INTEGER NOT NULL,
    note TEXT,
    created_at DATETIME,
    updated_at DATETIME,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL ON UPDATE CASCADE
)
SQL);

        DB::statement(<<<'SQL'
INSERT INTO inventory_transactions_old (
    id, product_id, order_id, type, quantity, note, created_at, updated_at
)
SELECT
    id,
    product_id,
    order_id,
    CASE WHEN type = 'import' THEN 'import' ELSE 'export' END,
    quantity,
    note,
    created_at,
    updated_at
FROM inventory_transactions
SQL);

        DB::statement('DROP TABLE inventory_transactions');
        DB::statement('ALTER TABLE inventory_transactions_old RENAME TO inventory_transactions');
        DB::statement('CREATE INDEX inventory_transactions_product_id_index ON inventory_transactions (product_id)');
        DB::statement('CREATE INDEX inventory_transactions_order_id_index ON inventory_transactions (order_id)');
        DB::statement('CREATE INDEX inventory_transactions_type_index ON inventory_transactions (type)');

        DB::statement('PRAGMA foreign_keys=ON');
    }
};
