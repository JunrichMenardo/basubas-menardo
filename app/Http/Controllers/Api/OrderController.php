<?php

namespace App\Http\Controllers\Api;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\Notification;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::where('user_id', Auth::id())->with('items.product');

        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        $orders = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    public function show($orderId)
    {
        $order = Order::with('items.product', 'payment')
            ->findOrFail($orderId);

        if ($order->user_id !== Auth::id() && !Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized');
        }

        return response()->json([
            'success' => true,
            'data' => $order,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'delivery_address' => 'required|string',
            'phone_number' => 'required|string',
            'payment_method' => 'required|string',
            'notes' => 'nullable|string',
        ]);

        $cart = Cart::where('user_id', Auth::id())->first();

        if (!$cart || $cart->items->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Cart is empty',
            ], 400);
        }

        try {
            DB::beginTransaction();

            $subtotal = $cart->total_price;
            $tax = round($subtotal * 0.12, 2); // 12% tax
            $shippingFee = $subtotal > 5000 ? 0 : 150; // Free shipping above 5000
            $totalAmount = $subtotal + $tax + $shippingFee;

            $order = Order::create([
                'user_id' => Auth::id(),
                'order_number' => Order::generateOrderNumber(),
                'subtotal' => $subtotal,
                'tax' => $tax,
                'shipping_fee' => $shippingFee,
                'total_amount' => $totalAmount,
                'status' => 'pending',
                'payment_method' => $request->payment_method,
                'delivery_address' => $request->delivery_address,
                'phone_number' => $request->phone_number,
                'notes' => $request->notes,
            ]);

            // Create order items and update stock
            foreach ($cart->items as $cartItem) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $cartItem->product_id,
                    'product_name' => $cartItem->product->name,
                    'size' => $cartItem->size,
                    'quantity' => $cartItem->quantity,
                    'unit_price' => $cartItem->unit_price,
                    'subtotal' => $cartItem->subtotal,
                ]);

                // Update product stock
                $product = Product::findOrFail($cartItem->product_id);
                $product->stock_quantity -= $cartItem->quantity;
                $product->save();

                // Update size stock
                $product->sizes()
                    ->where('size', $cartItem->size)
                    ->decrement('quantity', $cartItem->quantity);
            }

            // Clear cart
            CartItem::where('cart_id', $cart->id)->delete();
            $cart->recalculateTotal();

            // Create notification
            Notification::create([
                'user_id' => Auth::id(),
                'type' => 'order_created',
                'title' => 'Order Placed',
                'message' => 'Your order #' . $order->order_number . ' has been placed successfully.',
                'related_model' => 'Order',
                'related_id' => $order->id,
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Order placed successfully',
                'data' => $order->load('items.product'),
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Error creating order: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function updateStatus(Request $request, $orderId)
    {
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Only administrators can update order status');
        }

        $request->validate([
            'status' => 'required|in:pending,processing,payment_received,shipped,delivered,cancelled',
        ]);

        $order = Order::findOrFail($orderId);
        $order->status = $request->status;

        if ($request->status === 'shipped') {
            $order->shipped_at = now();
        } elseif ($request->status === 'delivered') {
            $order->delivered_at = now();
        }

        $order->save();

        // Create notification
        Notification::create([
            'user_id' => $order->user_id,
            'type' => 'order_updated',
            'title' => 'Order Status Updated',
            'message' => 'Your order #' . $order->order_number . ' status is now ' . $request->status,
            'related_model' => 'Order',
            'related_id' => $order->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Order status updated',
            'data' => $order,
        ]);
    }

    public function cancel($orderId)
    {
        $order = Order::findOrFail($orderId);

        if ($order->user_id !== Auth::id() && !Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized');
        }

        if (in_array($order->status, ['delivered', 'cancelled'])) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot cancel this order',
            ], 400);
        }

        $order->status = 'cancelled';
        $order->save();

        return response()->json([
            'success' => true,
            'message' => 'Order cancelled',
            'data' => $order,
        ]);
    }
}
