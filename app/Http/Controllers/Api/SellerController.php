<?php

namespace App\Http\Controllers\Api;

use App\Models\Product;
use App\Models\Order;
use App\Models\Inquiry;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;

class SellerController extends Controller
{
    public function getDashboard()
    {
        $user = Auth::user();

        if (!$user->isSeller()) {
            abort(403, 'Only sellers can access this');
        }

        $totalProducts = Product::where('seller_id', $user->id)->count();
        $activeProducts = Product::where('seller_id', $user->id)
            ->where('status', 'approved')
            ->where('is_active', true)
            ->count();
        $pendingProducts = Product::where('seller_id', $user->id)
            ->where('status', 'pending')
            ->count();
        $totalSales = Order::whereHas('items.product', function($q) use ($user) {
            $q->where('seller_id', $user->id);
        })->sum('total_amount');

        $recentOrders = Order::whereHas('items.product', function($q) use ($user) {
            $q->where('seller_id', $user->id);
        })->with('items.product', 'user')
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'total_products' => $totalProducts,
                'active_products' => $activeProducts,
                'pending_products' => $pendingProducts,
                'total_sales' => $totalSales,
                'recent_orders' => $recentOrders,
            ],
        ]);
    }

    public function listProducts(Request $request)
    {
        $query = Product::where('seller_id', Auth::id());

        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        $products = $query->with('category', 'images', 'sizes')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $products,
        ]);
    }

    public function createProduct(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'category_id' => 'required|exists:categories,id',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'brand' => 'required|string',
            'color' => 'required|string',
            'stock_quantity' => 'required|integer|min:0',
            'sizes' => 'required|array',
            'sizes.*.size' => 'required|string',
            'sizes.*.quantity' => 'required|integer|min:0',
        ]);

        $product = Product::create([
            'seller_id' => Auth::id(),
            'name' => $validated['name'],
            'slug' => \Str::slug($validated['name'] . '-' . time()),
            'category_id' => $validated['category_id'],
            'description' => $validated['description'],
            'price' => $validated['price'],
            'brand' => $validated['brand'],
            'color' => $validated['color'],
            'stock_quantity' => $validated['stock_quantity'],
            'status' => 'pending',
        ]);

        // Add sizes
        foreach ($validated['sizes'] as $size) {
            $product->sizes()->create([
                'size' => $size['size'],
                'quantity' => $size['quantity'],
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Product created and is pending approval',
            'data' => $product->load('sizes'),
        ], 201);
    }

    public function updateProduct(Request $request, $productId)
    {
        $product = Product::where('seller_id', Auth::id())->findOrFail($productId);

        $validated = $request->validate([
            'name' => 'sometimes|string',
            'description' => 'sometimes|string',
            'price' => 'sometimes|numeric|min:0',
            'color' => 'sometimes|string',
            'stock_quantity' => 'sometimes|integer|min:0',
        ]);

        $product->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Product updated',
            'data' => $product,
        ]);
    }

    public function deleteProduct($productId)
    {
        $product = Product::where('seller_id', Auth::id())->findOrFail($productId);
        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product deleted',
        ]);
    }

    public function getOrders()
    {
        $orders = Order::whereHas('items.product', function($q) {
            $q->where('seller_id', Auth::id());
        })->with('items.product', 'user')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    public function getInquiries()
    {
        $inquiries = Inquiry::where('seller_id', Auth::id())
            ->with('product', 'user')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $inquiries,
        ]);
    }
}
