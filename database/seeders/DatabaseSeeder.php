<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        // Run payment method seeder
        $this->call([
            UserSeeder::class,
            PaymentMethodSeeder::class,
            ShoeSeeder::class,
        ]);
    }
}
