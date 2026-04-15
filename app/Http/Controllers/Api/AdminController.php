<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use App\Models\Product;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentMethod;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Inquiry;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
    public function getDashboard()
    {
        $totalUsers = User::count();
        $totalCustomers = User::where('role', 'customer')->count();
        $totalProducts = Product::count();
        $totalOrders = Order::count();
        $totalRevenue = Order::sum('total_amount');
        $pendingOrders = Order::where('status', 'pending')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total_users' => $totalUsers,
                'total_customers' => $totalCustomers,
                'total_products' => $totalProducts,
                'total_orders' => $totalOrders,
                'total_revenue' => $totalRevenue,
                'pending_orders' => $pendingOrders,
            ],
        ]);
    }

    // USER MANAGEMENT
    public function listUsers(Request $request)
    {
        $query = User::query();

        if ($request->has('role')) {
            $query->where('role', $request->get('role'));
        }

        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', '%' . $search . '%')
                  ->orWhere('email', 'like', '%' . $search . '%');
            });
        }

        $users = $query->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $users,
        ]);
    }

    public function showUser($id)
    {
        $user = User::with('orders', 'favorites')->findOrFail($id);
        return response()->json([
            'success' => true,
            'data' => $user,
        ]);
    }

    public function updateUser(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|string',
            'email' => 'sometimes|email|unique:users,email,' . $id,
        ]);

        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'User updated',
            'data' => $user,
        ]);
    }

    public function toggleUserStatus($id)
    {
        $user = User::findOrFail($id);
        $user->is_active = !$user->is_active;
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'User status updated',
            'data' => $user,
        ]);
    }

    public function changeUserRole(Request $request, $id)
    {
        $request->validate([
            'role' => 'required|in:customer,admin',
        ]);

        $user = User::findOrFail($id);
        $user->role = $request->role;
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'User role updated',
            'data' => $user,
        ]);
    }

    public function deleteUser($id)
    {
        $user = User::findOrFail($id);
        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted',
        ]);
    }

    // PRODUCT MANAGEMENT
    public function listProducts(Request $request)
    {
        $query = Product::with('seller', 'category');

        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        $products = $query->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $products,
        ]);
    }

    public function createProduct(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'brand' => 'required|string',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'color' => 'nullable|string',
            'stock_quantity' => 'required|integer|min:0',
            'category_id' => 'required|exists:categories,id',
            'main_image_url' => 'nullable|url',
            'status' => 'required|in:pending,approved,rejected',
        ]);

        try {
            $product = Product::create([
                'name' => $validated['name'],
                'slug' => Str::slug($validated['name']),
                'description' => $validated['description'] ?? '',
                'price' => $validated['price'],
                'brand' => $validated['brand'],
                'color' => $validated['color'] ?? '',
                'stock_quantity' => $validated['stock_quantity'],
                'category_id' => $validated['category_id'],
                'main_image_url' => $validated['main_image_url'] ?? '',
                'status' => $validated['status'],
                'is_active' => true,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Product created successfully',
                'data' => $product,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error creating product: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function approveProduct($id)
    {
        $product = Product::findOrFail($id);
        $product->status = 'approved';
        $product->save();

        return response()->json([
            'success' => true,
            'message' => 'Product approved',
            'data' => $product,
        ]);
    }

    public function rejectProduct(Request $request, $id)
    {
        $request->validate([
            'reason' => 'nullable|string',
        ]);

        $product = Product::findOrFail($id);
        $product->status = 'rejected';
        $product->save();

        return response()->json([
            'success' => true,
            'message' => 'Product rejected',
            'data' => $product,
        ]);
    }

    public function deleteProduct($id)
    {
        $product = Product::findOrFail($id);
        
        // Delete all cart items containing this product
        CartItem::where('product_id', $id)->delete();
        
        // Recalculate totals for affected carts
        $affectedCarts = Cart::whereHas('items')->distinct()->pluck('id');
        foreach ($affectedCarts as $cartId) {
            $cart = Cart::find($cartId);
            if ($cart) {
                $cart->recalculateTotal();
            }
        }
        
        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product deleted',
        ]);
    }

    // ORDER MANAGEMENT
    public function listOrders(Request $request)
    {
        $query = Order::with('user', 'items.product');

        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        $orders = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    public function updateOrderStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,processing,payment_received,shipped,delivered,cancelled',
        ]);

        $order = Order::findOrFail($id);
        $order->status = $request->status;

        if ($request->status === 'shipped') {
            $order->shipped_at = now();
        } elseif ($request->status === 'delivered') {
            $order->delivered_at = now();
        }

        $order->save();

        return response()->json([
            'success' => true,
            'message' => 'Order status updated',
            'data' => $order,
        ]);
    }

    // PAYMENT MANAGEMENT
    public function listPayments(Request $request)
    {
        $query = Payment::with('order', 'paymentMethod');

        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        $payments = $query->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $payments,
        ]);
    }

    public function listPaymentMethods()
    {
        $methods = PaymentMethod::all();

        return response()->json([
            'success' => true,
            'data' => $methods,
        ]);
    }

    public function createPaymentMethod(Request $request)
    {
        $request->validate([
            'name' => 'required|unique:payment_methods',
            'code' => 'required|unique:payment_methods',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $method = PaymentMethod::create([
            'name' => $request->name,
            'code' => $request->code,
            'description' => $request->description,
            'is_active' => $request->is_active ?? true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Payment method created',
            'data' => $method,
        ], 201);
    }

    public function updatePaymentMethod(Request $request, $id)
    {
        $method = PaymentMethod::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|string|unique:payment_methods,name,' . $id,
            'description' => 'nullable|string',
            'configuration' => 'nullable|array',
        ]);

        $method->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Payment method updated',
            'data' => $method,
        ]);
    }

    public function togglePaymentMethod($id)
    {
        $method = PaymentMethod::findOrFail($id);
        $method->is_active = !$method->is_active;
        $method->save();

        return response()->json([
            'success' => true,
            'message' => 'Payment method status updated',
            'data' => $method,
        ]);
    }

    // CART MANAGEMENT
    public function listCarts(Request $request)
    {
        $carts = Cart::with('user', 'items.product')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $carts,
        ]);
    }

    public function clearCart($cartId)
    {
        $cart = Cart::findOrFail($cartId);
        $cart->items()->delete();
        $cart->recalculateTotal();

        return response()->json([
            'success' => true,
            'message' => 'Cart cleared',
            'data' => $cart,
        ]);
    }

    // INQUIRY MANAGEMENT
    public function listInquiries(Request $request)
    {
        $query = Inquiry::with('user', 'seller', 'product');

        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        $inquiries = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $inquiries,
        ]);
    }

    public function moderateInquiry(Request $request, $id)
    {
        $request->validate([
            'action' => 'required|in:approve,flag,remove',
            'notes' => 'nullable|string',
        ]);

        $inquiry = Inquiry::findOrFail($id);

        if ($request->action === 'remove') {
            $inquiry->delete();
            return response()->json([
                'success' => true,
                'message' => 'Inquiry removed',
            ]);
        }

        $inquiry->admin_notes = $request->notes;
        $inquiry->save();

        return response()->json([
            'success' => true,
            'message' => 'Inquiry moderated',
            'data' => $inquiry,
        ]);
    }

    // REPORTS
    public function salesReport(Request $request)
    {
        $startDate = $request->get('start_date', now()->subMonth());
        $endDate = $request->get('end_date', now());

        $totalSales = Order::whereBetween('created_at', [$startDate, $endDate])
            ->sum('total_amount');
        $totalOrders = Order::whereBetween('created_at', [$startDate, $endDate])->count();
        $averageOrderValue = $totalOrders > 0 ? $totalSales / $totalOrders : 0;

        return response()->json([
            'success' => true,
            'data' => [
                'total_sales' => $totalSales,
                'total_orders' => $totalOrders,
                'average_order_value' => round($averageOrderValue, 2),
                'period' => [
                    'start' => $startDate,
                    'end' => $endDate,
                ],
            ],
        ]);
    }

    public function inventoryReport()
    {
        $lowStockProducts = Product::where('stock_quantity', '<', 10)
            ->with('category', 'seller')
            ->get();

        $outOfStockProducts = Product::where('stock_quantity', 0)
            ->with('category', 'seller')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'low_stock' => $lowStockProducts,
                'out_of_stock' => $outOfStockProducts,
                'low_stock_count' => $lowStockProducts->count(),
                'out_of_stock_count' => $outOfStockProducts->count(),
            ],
        ]);
    }
}
