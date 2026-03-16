<?php

namespace Database\Seeders;

use App\Models\Book;
use Illuminate\Database\Seeder;

class BookCatalogSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $books = [
            ['title' => 'Clean Code: A Handbook of Agile Software Craftsmanship', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Clean+Code'],
            ['title' => 'Design Patterns: Elements of Reusable Object-Oriented Software', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Design+Patterns'],
            ['title' => 'The Pragmatic Programmer', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Pragmatic+Programmer'],
            ['title' => 'Game Engine Architecture', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Game+Engine+Architecture'],
            ['title' => 'The Art of Game Design: A Book of Lenses', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Art+of+Game+Design'],
            ['title' => 'Game Programming Patterns', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Game+Programming+Patterns'],
            ['title' => 'Code Complete', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Code+Complete'],
            ['title' => 'Introduction to Algorithms', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Intro+to+Algorithms'],
            ['title' => 'Head First Design Patterns', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Head+First+Design'],
            ['title' => 'Clean Architecture', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Clean+Architecture'],
            ['title' => "JoJo's Bizarre Adventure, Part 1: Phantom Blood", 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=JoJo\'s+Bizarre+Adventure'],
            ['title' => 'Gachiakuta, Vol. 1', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Gachiakuta+Vol+1'],
            ['title' => 'Absolute Sword Sense', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Absolute+Sword+Sense'],
            ['title' => 'Dune', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Dune'],
            ['title' => 'The Hobbit', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=The+Hobbit'],
            ['title' => '1984', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=1984'],
            ['title' => 'Sapiens: A Brief History of Humankind', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Sapiens'],
            ['title' => 'Atomic Habits', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Atomic+Habits'],
            ['title' => 'The Art of War', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=The+Art+of+War'],
            ['title' => 'Masters of Doom', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Masters+of+Doom'],
            ['title' => 'Blood, Sweat, and Pixels', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Blood+Sweat+Pixels'],
            ['title' => 'Domain-Driven Design', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Domain-Driven+Design'],
            ['title' => 'Refactoring: Improving the Design of Existing Code', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Refactoring'],
            ['title' => 'Artificial Intelligence for Games', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=AI+for+Games'],
            ['title' => 'The C++ Programming Language', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=C%2B%2B+Programming'],
            ['title' => 'Computer Architecture: A Quantitative Approach', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Computer+Architecture'],
            ['title' => "Jane's Fighting Ships", 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Jane\'s+Fighting+Ships'],
            ['title' => 'Artillery of the World', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Artillery+of+the+World'],
            ['title' => 'Conan the Barbarian', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Conan+the+Barbarian'],
            ['title' => 'Thinking, Fast and Slow', 'image_url' => 'https://dummyimage.com/300x400/2c3e50/fff.jpg&text=Thinking+Fast+and+Slow'],
        ];

        foreach ($books as $index => $book) {
            Book::updateOrCreate(
                ['title' => $book['title']],
                [
                    'sku' => sprintf('CAT-%03d', $index + 1),
                    'image_url' => $book['image_url'],
                    'price' => (string) (120000 + (($index % 8) * 30000)) . '.0000',
                    'stock' => 20 + (($index * 3) % 40),
                    'is_active' => true,
                ]
            );
        }
    }
}
