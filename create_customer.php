<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make('Illuminate\Contracts\Http\Kernel');
$response = $kernel->handle($request = \Illuminate\Http\Request::capture());

// Create customer user
$customer = \App\Models\User::firstOrCreate(
    ['email' => 'customer@example.com'],
    [
        'name' => 'Test Customer',
        'password' => bcrypt('password'),
        'role' => 'customer',
        'is_active' => true
    ]
);

echo "✓ Customer account created/verified:\n";
echo "  Email: " . $customer->email . "\n";
echo "  Role: " . $customer->role . "\n";
echo "  Password: password\n";
?>
