<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make('Illuminate\Contracts\Http\Kernel');
$response = $kernel->handle($request = \Illuminate\Http\Request::capture());

// Create admin user
$admin = \App\Models\User::firstOrCreate(
    ['email' => 'admin@example.com'],
    [
        'name' => 'Admin User',
        'password' => bcrypt('password'),
        'role' => 'admin',
        'is_active' => true
    ]
);

echo "✓ Admin account created/verified:\n";
echo "  Email: " . $admin->email . "\n";
echo "  Role: " . $admin->role . "\n";
echo "  Password: password\n";
?>
