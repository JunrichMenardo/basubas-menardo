<?php

namespace App\Http\Controllers\Api;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;

class CartController extends Controller
{
    public function index()
    {
        $cart = Cart::with('items.product')->firstOrCreate(
            ['user_id' => Auth::id()],
            ['total_price' => 0, 'item_count' => 0]
        );

        return response()->json([
            'success' => true,
            'data' => $cart,
        ]);
    }

    public function addItem(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'size' => 'required|string',
            'quantity' => 'required|integer|min:1',
        ]);

        $product = Product::findOrFail($request->product_id);
        $cart = Cart::firstOrCreate(
            ['user_id' => Auth::id()],
            ['total_price' => 0, 'item_count' => 0]
        );

        // Check if item already exists
        $cartItem = CartItem::where('cart_id', $cart->id)
            ->where('product_id', $request->product_id)
            ->where('size', $request->size)
            ->first();

        if ($cartItem) {
            $cartItem->quantity += $request->quantity;
            $cartItem->subtotal = $cartItem->quantity * $cartItem->unit_price;
            $cartItem->save();
        } else {
            CartItem::create([
                'cart_id' => $cart->id,
                'product_id' => $request->product_id,
                'size' => $request->size,
                'quantity' => $request->quantity,
                'unit_price' => $product->price,
                'subtotal' => $request->quantity * $product->price,
            ]);
        }

        $cart->recalculateTotal();
        $cart->load('items.product');

        return response()->json([
            'success' => true,
            'message' => 'Item added to cart',
            'data' => $cart,
        ]);
    }

    public function updateItem(Request $request, $itemId)
    {
        $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $cartItem = CartItem::findOrFail($itemId);
        $cartItem->quantity = $request->quantity;
        $cartItem->subtotal = $request->quantity * $cartItem->unit_price;
        $cartItem->save();

        $cartItem->cart->recalculateTotal();

        return response()->json([
            'success' => true,
            'message' => 'Item updated',
            'data' => $cartItem->cart->load('items.product'),
        ]);
    }

    public function removeItem($itemId)
    {
        $cartItem = CartItem::findOrFail($itemId);
        $cart = $cartItem->cart;
        $cartItem->delete();
        $cart->recalculateTotal();

        return response()->json([
            'success' => true,
            'message' => 'Item removed from cart',
            'data' => $cart->load('items.product'),
        ]);
    }

    public function clear()
    {
        $cart = Cart::where('user_id', Auth::id())->first();
        if ($cart) {
            CartItem::where('cart_id', $cart->id)->delete();
            $cart->recalculateTotal();
        }

        return response()->json([
            'success' => true,
            'message' => 'Cart cleared',
            'data' => $cart,
        ]);
    }
}
