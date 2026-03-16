<?php

namespace Database\Seeders;

use App\Models\Book;
use Illuminate\Database\Seeder;

class BookClassicCatalogSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $books = [
            ['title' => 'Don Quixote', 'image_url' => 'https://covers.openlibrary.org/b/id/8228691-L.jpg'],
            ['title' => "Alice's Adventures in Wonderland", 'image_url' => 'https://covers.openlibrary.org/b/id/7984916-L.jpg'],
            ['title' => 'The Adventures of Huckleberry Finn', 'image_url' => 'https://covers.openlibrary.org/b/id/7222246-L.jpg'],
            ['title' => 'The Adventures of Tom Sawyer', 'image_url' => 'https://covers.openlibrary.org/b/id/8225631-L.jpg'],
            ['title' => 'Treasure Island', 'image_url' => 'https://covers.openlibrary.org/b/id/8231856-L.jpg'],
            ['title' => 'Pride and Prejudice', 'image_url' => 'https://covers.openlibrary.org/b/id/8091016-L.jpg'],
            ['title' => 'Jane Eyre', 'image_url' => 'https://covers.openlibrary.org/b/id/8231996-L.jpg'],
            ['title' => 'Wuthering Heights', 'image_url' => 'https://covers.openlibrary.org/b/id/8231881-L.jpg'],
            ['title' => 'The Hobbit', 'image_url' => 'https://covers.openlibrary.org/b/id/6979861-L.jpg'],
            ['title' => 'To Kill a Mockingbird', 'image_url' => 'https://covers.openlibrary.org/b/id/8225265-L.jpg'],
            ['title' => '1984', 'image_url' => 'https://covers.openlibrary.org/b/id/7222246-L.jpg'],
            ['title' => 'The Lord of the Rings', 'image_url' => 'https://covers.openlibrary.org/b/id/8235116-L.jpg'],
            ['title' => 'The Catcher in the Rye', 'image_url' => 'https://covers.openlibrary.org/b/id/8231994-L.jpg'],
            ['title' => 'The Great Gatsby', 'image_url' => 'https://covers.openlibrary.org/b/id/7352162-L.jpg'],
            ['title' => 'Animal Farm', 'image_url' => 'https://covers.openlibrary.org/b/id/8776041-L.jpg'],
            ['title' => 'Frankenstein', 'image_url' => 'https://covers.openlibrary.org/b/id/8231855-L.jpg'],
            ['title' => 'Dracula', 'image_url' => 'https://covers.openlibrary.org/b/id/8231997-L.jpg'],
            ['title' => 'Moby Dick', 'image_url' => 'https://covers.openlibrary.org/b/id/7222276-L.jpg'],
            ['title' => 'War and Peace', 'image_url' => 'https://covers.openlibrary.org/b/id/7222161-L.jpg'],
            ['title' => 'Crime and Punishment', 'image_url' => 'https://covers.openlibrary.org/b/id/8231857-L.jpg'],
            ['title' => 'The Brothers Karamazov', 'image_url' => 'https://covers.openlibrary.org/b/id/8231860-L.jpg'],
            ['title' => 'Les Misérables', 'image_url' => 'https://covers.openlibrary.org/b/id/8231999-L.jpg'],
            ['title' => 'The Picture of Dorian Gray', 'image_url' => 'https://covers.openlibrary.org/b/id/8231863-L.jpg'],
            ['title' => 'A Tale of Two Cities', 'image_url' => 'https://covers.openlibrary.org/b/id/8231865-L.jpg'],
            ['title' => 'Great Expectations', 'image_url' => 'https://covers.openlibrary.org/b/id/8231867-L.jpg'],
            ['title' => 'The Alchemist', 'image_url' => 'https://covers.openlibrary.org/b/id/8231870-L.jpg'],
            ['title' => "Harry Potter and the Philosopher's Stone", 'image_url' => 'https://covers.openlibrary.org/b/id/7884866-L.jpg'],
            ['title' => 'The Hunger Games', 'image_url' => 'https://covers.openlibrary.org/b/id/6487303-L.jpg'],
            ['title' => 'The Da Vinci Code', 'image_url' => 'https://covers.openlibrary.org/b/id/240726-L.jpg'],
            ['title' => 'The Little Prince', 'image_url' => 'https://covers.openlibrary.org/b/id/8235110-L.jpg'],
        ];

        foreach ($books as $index => $book) {
            $sku = sprintf('CLS-%03d', $index + 1);

            Book::updateOrCreate(
                ['sku' => $sku],
                [
                    'title' => $book['title'],
                    'image_url' => $book['image_url'],
                    'price' => (string) (140000 + (($index % 10) * 25000)) . '.0000',
                    'stock' => 15 + (($index * 5) % 45),
                    'is_active' => true,
                ]
            );
        }
    }
}
