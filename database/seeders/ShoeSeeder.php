<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductSize;
use Illuminate\Database\Seeder;

class ShoeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create categories
        $categories = [
            ['name' => 'Basketball', 'slug' => 'basketball', 'description' => 'Basketball shoes'],
            ['name' => 'Running', 'slug' => 'running', 'description' => 'Running shoes'],
            ['name' => 'Casual', 'slug' => 'casual', 'description' => 'Casual shoes'],
            ['name' => 'Sports', 'slug' => 'sports', 'description' => 'Sports shoes'],
            ['name' => 'Formal', 'slug' => 'formal', 'description' => 'Formal shoes'],
        ];

        foreach ($categories as $cat) {
            Category::firstOrCreate(['name' => $cat['name']], $cat);
        }

        
        // Sample products
        $products = [
            [
                'name' => 'Air Jordan 1 Retro High',
                'slug' => 'air-jordan-1-retro-high',
                'description' => 'Classic basketball shoe with premium materials',
                'price' => 149.99,
                'brand' => 'Nike',
                'color' => 'Red/Black/White',
                'stock_quantity' => 25,
                'category_id' => 1,
                'main_image_url' => 'https://picsum.photos/300/300?random=1',
                'status' => 'approved',
            ],
            [
                'name' => 'Nike Air Max 90',
                'slug' => 'nike-air-max-90',
                'description' => 'Legendary running shoe with visible Air unit',
                'price' => 129.99,
                'brand' => 'Nike',
                'color' => 'White/Gray/Black',
                'stock_quantity' => 30,
                'category_id' => 2,
                'main_image_url' => 'https://picsum.photos/300/300?random=2',
                'status' => 'approved',
            ],
            [
                'name' => 'Adidas Stan Smith',
                'slug' => 'adidas-stan-smith',
                'description' => 'Iconic casual shoe perfect for everyday wear',
                'price' => 99.99,
                'brand' => 'Adidas',
                'color' => 'White/Green',
                'stock_quantity' => 20,
                'category_id' => 3,
                'main_image_url' => 'https://picsum.photos/300/300?random=3',
                'status' => 'approved',
            ],
            [
                'name' => 'Puma RS-X Toys',
                'slug' => 'puma-rs-x-toys',
                'description' => 'Retro street style sneaker',
                'price' => 89.99,
                'brand' => 'Puma',
                'color' => 'Black/White/Yellow',
                'stock_quantity' => 15,
                'category_id' => 3,
                'main_image_url' => 'https://picsum.photos/300/300?random=4',
                'status' => 'approved',
            ],
            [
                'name' => 'Converse Chuck Taylor',
                'slug' => 'converse-chuck-taylor',
                'description' => 'Classic canvas high-top',
                'price' => 59.99,
                'brand' => 'Converse',
                'color' => 'Black/White',
                'stock_quantity' => 35,
                'category_id' => 3,
                'main_image_url' => 'https://picsum.photos/300/300?random=5',
                'status' => 'approved',
            ],
        ];

        // Create products and sizes
        $sizes = ['6', '7', '8', '9', '10', '11', '12', '13'];

        foreach ($products as $productData) {
            $product = Product::firstOrCreate(
                ['name' => $productData['name']],
                $productData
            );

            // Add sizes and stock
            foreach ($sizes as $size) {
                ProductSize::firstOrCreate(
                    ['product_id' => $product->id, 'size' => $size],
                    ['quantity' => rand(5, 50)]
                );
            }
        }
    }
}
