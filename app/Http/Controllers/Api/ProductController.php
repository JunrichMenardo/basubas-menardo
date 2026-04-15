<?php

namespace App\Http\Controllers\Api;

use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['category', 'images', 'seller', 'sizes'])
            ->where('is_active', true)
            ->where('status', 'approved');

        // Search
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', '%' . $search . '%')
                  ->orWhere('brand', 'like', '%' . $search . '%')
                  ->orWhere('description', 'like', '%' . $search . '%');
            });
        }

        // Filter by category
        if ($request->has('category')) {
            $query->where('category_id', $request->get('category'));
        }

        // Filter by brand
        if ($request->has('brand')) {
            $query->where('brand', $request->get('brand'));
        }

        // Filter by size
        if ($request->has('size')) {
            $size = $request->get('size');
            $query->whereHas('sizes', function($q) use ($size) {
                $q->where('size', $size)->where('quantity', '>', 0);
            });
        }

        // Filter by price range
        if ($request->has('min_price') && $request->has('max_price')) {
            $query->whereBetween('price', [$request->get('min_price'), $request->get('max_price')]);
        }

        // Filter by color
        if ($request->has('color')) {
            $query->where('color', $request->get('color'));
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $products = $query->paginate(12);

        return response()->json([
            'success' => true,
            'data' => $products,
        ]);
    }

    public function show($id)
    {
        $product = Product::with(['category', 'images', 'seller', 'sizes'])
            ->where('is_active', true)
            ->where('status', 'approved')
            ->findOrFail($id);

        // Increment views
        $product->increment('views');

        return response()->json([
            'success' => true,
            'data' => $product,
        ]);
    }

    public function getCategories()
    {
        $categories = Category::where('is_active', true)
            ->withCount('products')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    public function getBrands()
    {
        $brands = Product::where('is_active', true)
            ->where('status', 'approved')
            ->distinct('brand')
            ->pluck('brand');

        return response()->json([
            'success' => true,
            'data' => $brands,
        ]);
    }

    public function getSizes($productId)
    {
        $sizes = Product::findOrFail($productId)
            ->sizes()
            ->where('quantity', '>', 0)
            ->pluck('size');

        return response()->json([
            'success' => true,
            'data' => $sizes,
        ]);
    }
}
