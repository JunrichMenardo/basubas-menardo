<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\FavoriteController;
use App\Http\Controllers\Api\InquiryController;
use App\Http\Controllers\Api\SellerController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ImageUploadController;

// Public routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Product browsing (public)
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);
Route::get('/categories', [ProductController::class, 'getCategories']);
Route::get('/brands', [ProductController::class, 'getBrands']);
Route::get('/products/{id}/sizes', [ProductController::class, 'getSizes']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::post('/auth/change-password', [AuthController::class, 'changePassword']);

    // Cart
    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart/add', [CartController::class, 'addItem']);
    Route::put('/cart/items/{id}', [CartController::class, 'updateItem']);
    Route::delete('/cart/items/{id}', [CartController::class, 'removeItem']);
    Route::delete('/cart/clear', [CartController::class, 'clear']);

    // Orders
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::put('/orders/{id}/status', [OrderController::class, 'updateStatus']);
    Route::post('/orders/{id}/cancel', [OrderController::class, 'cancel']);

    // Favorites
    Route::get('/favorites', [FavoriteController::class, 'index']);
    Route::post('/favorites', [FavoriteController::class, 'store']);
    Route::delete('/favorites/{productId}', [FavoriteController::class, 'destroy']);
    Route::get('/favorites/{productId}/check', [FavoriteController::class, 'isFavorite']);

    // Inquiries
    Route::get('/inquiries', [InquiryController::class, 'index']);
    Route::post('/inquiries', [InquiryController::class, 'store']);
    Route::post('/inquiries/{id}/reply', [InquiryController::class, 'reply']);
    Route::post('/inquiries/{id}/close', [InquiryController::class, 'close']);

    // Payments
    Route::get('/payment-methods', [PaymentController::class, 'getPaymentMethods']);
    Route::post('/payments/process', [PaymentController::class, 'processPayment']);
    Route::post('/payments/stripe', [PaymentController::class, 'processStripePayment']);
    Route::post('/payments/paymongo', [PaymentController::class, 'processPayMongoPayment']);
    Route::post('/payments/cod', [PaymentController::class, 'processCODPayment']);
    Route::get('/payments/{id}/verify', [PaymentController::class, 'verifyPayment']);
    Route::get('/orders/{orderId}/payments', [PaymentController::class, 'getOrderPayments']);

    // Image Upload
    Route::post('/images/upload', [ImageUploadController::class, 'uploadProductImage']);
    Route::post('/images/upload-batch', [ImageUploadController::class, 'uploadProductImages']);
    Route::post('/images/delete', [ImageUploadController::class, 'deleteImage']);
    Route::get('/images/{path}', [ImageUploadController::class, 'getImageInfo'])->where('path', '.*');
    Route::post('/avatar/upload', [ImageUploadController::class, 'uploadAvatar']);
    Route::post('/images/optimize', [ImageUploadController::class, 'optimizeImage']);

    // Seller routes
    Route::middleware('seller')->prefix('seller')->group(function () {
        Route::get('/dashboard', [SellerController::class, 'getDashboard']);
        Route::get('/products', [SellerController::class, 'listProducts']);
        Route::post('/products', [SellerController::class, 'createProduct']);
        Route::put('/products/{id}', [SellerController::class, 'updateProduct']);
        Route::delete('/products/{id}', [SellerController::class, 'deleteProduct']);
        Route::get('/orders', [SellerController::class, 'getOrders']);
        Route::get('/inquiries', [SellerController::class, 'getInquiries']);
    });

    // Admin routes
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'getDashboard']);
        
        // Users
        Route::get('/users', [AdminController::class, 'listUsers']);
        Route::get('/users/{id}', [AdminController::class, 'showUser']);
        Route::put('/users/{id}', [AdminController::class, 'updateUser']);
        Route::post('/users/{id}/toggle-status', [AdminController::class, 'toggleUserStatus']);
        Route::post('/users/{id}/change-role', [AdminController::class, 'changeUserRole']);
        Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);
        
        // Products
        Route::get('/products', [AdminController::class, 'listProducts']);
        Route::post('/products', [AdminController::class, 'createProduct']);
        Route::put('/products/{id}/approve', [AdminController::class, 'approveProduct']);
        Route::put('/products/{id}/reject', [AdminController::class, 'rejectProduct']);
        Route::delete('/products/{id}', [AdminController::class, 'deleteProduct']);
        
        // Orders
        Route::get('/orders', [AdminController::class, 'listOrders']);
        Route::put('/orders/{id}/status', [AdminController::class, 'updateOrderStatus']);
        
        // Payments
        Route::get('/payments', [AdminController::class, 'listPayments']);
        Route::get('/payment-methods', [AdminController::class, 'listPaymentMethods']);
        Route::post('/payment-methods', [AdminController::class, 'createPaymentMethod']);
        Route::put('/payment-methods/{id}', [AdminController::class, 'updatePaymentMethod']);
        Route::post('/payment-methods/{id}/toggle', [AdminController::class, 'togglePaymentMethod']);
        
        // Carts
        Route::get('/carts', [AdminController::class, 'listCarts']);
        Route::delete('/carts/{id}/clear', [AdminController::class, 'clearCart']);
        
        // Inquiries
        Route::get('/inquiries', [AdminController::class, 'listInquiries']);
        Route::post('/inquiries/{id}/moderate', [AdminController::class, 'moderateInquiry']);
        
        // Reports
        Route::get('/reports/sales', [AdminController::class, 'salesReport']);
        Route::get('/reports/inventory', [AdminController::class, 'inventoryReport']);
        
        // Payments (Admin)
        Route::get('/payments', [PaymentController::class, 'listPayments']);
        Route::get('/payments/{id}', [PaymentController::class, 'showPayment']);
        Route::put('/payments/{id}', [PaymentController::class, 'updatePayment']);
        Route::post('/payments/{id}/confirm', [PaymentController::class, 'confirmPayment']);
        Route::post('/payments/{id}/refund', [PaymentController::class, 'refundPayment']);
    });
});
