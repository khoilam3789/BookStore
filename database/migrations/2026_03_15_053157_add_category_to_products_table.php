<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('category')->default('Khac')->after('title');
        });

        // Seed data based on existing title logic
        $books = \Illuminate\Support\Facades\DB::table('products')->get();
        foreach ($books as $book) {
            $category = $this->inferCategory($book->title);
            \Illuminate\Support\Facades\DB::table('products')
                ->where('id', $book->id)
                ->update(['category' => $category]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('category');
        });
    }

    private function inferCategory(string $title): string
    {
        $normalized = mb_strtolower($title);

        $mapping = [
            'Van hoc' => ['tieu thuyet', 'novel', 'gatsby', 'book thief', 'mockingbird', 'pride', 'harry potter'],
            'Kinh te' => ['kinh te', 'business', 'startup', 'money', 'giau', 'ngheo', 'marketing'],
            'Ky nang song' => ['ky nang', 'self-help', 'habit', 'tu duy', 'song', 'ban than', 'tam ly'],
            'Khoa hoc' => ['science', 'khoa hoc', 'sapiens', 'brief history', 'universe', 'physics'],
            'Lich su' => ['lich su', 'history', 'chien tranh', 'world war'],
            'Thieu nhi' => ['children', 'kid', 'co tich', 'thiếu nhi'],
        ];

        foreach ($mapping as $category => $keywords) {
            foreach ($keywords as $keyword) {
                if (str_contains($normalized, $keyword)) {
                    return $category;
                }
            }
        }

        return 'Khac';
    }
};
