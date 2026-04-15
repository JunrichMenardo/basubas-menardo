<?php

namespace Database\Seeders;

use App\Models\PaymentMethod;
use Illuminate\Database\Seeder;

class PaymentMethodSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $methods = [
            [
                'name' => 'Stripe',
                'code' => 'stripe',
                'description' => 'Pay using credit/debit card via Stripe',
                'is_active' => true,
                'configuration' => json_encode([
                    'public_key' => env('STRIPE_PUBLIC_KEY', ''),
                    'test_mode' => true
                ]),
                'display_order' => 1,
            ],
            [
                'name' => 'PayMongo',
                'code' => 'paymongo',
                'description' => 'Philippine payment gateway',
                'is_active' => true,
                'configuration' => json_encode([
                    'public_key' => env('PAYMONGO_PUBLIC_KEY', ''),
                    'test_mode' => true
                ]),
                'display_order' => 2,
            ],
            [
                'name' => 'Cash on Delivery',
                'code' => 'cod',
                'description' => 'Pay when the item is delivered',
                'is_active' => true,
                'configuration' => json_encode([
                    'surcharge' => 0,
                    'available_areas' => []
                ]),
                'display_order' => 3,
            ],
        ];

        foreach ($methods as $method) {
            PaymentMethod::firstOrCreate(
                ['code' => $method['code']],
                $method
            );
        }
    }
}
