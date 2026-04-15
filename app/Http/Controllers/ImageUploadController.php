<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ImageUploadController extends Controller
{
    /**
     * Upload product image
     */
    public function uploadProductImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120', // 5MB limit
            'product_id' => 'nullable|exists:products,id'
        ]);

        try {
            $file = $request->file('image');
            
            // Generate unique filename
            $filename = Str::random(20) . '_' . time() . '.' . $file->getClientOriginalExtension();
            
            // Store image in public/storage/products
            $path = $file->storeAs('products', $filename, 'public');
            
            $imageUrl = Storage::disk('public')->url($path);

            return response()->json([
                'success' => true,
                'data' => [
                    'path' => $path,
                    'url' => $imageUrl,
                    'filename' => $filename,
                    'size' => $file->getSize(),
                    'mime' => $file->getMimeType()
                ],
                'message' => 'Image uploaded successfully'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Image upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload multiple product images
     */
    public function uploadProductImages(Request $request)
    {
        $request->validate([
            'images' => 'required|array|min:1|max:10',
            'images.*' => 'image|mimes:jpeg,png,jpg,gif,webp|max:5120',
            'product_id' => 'nullable|exists:products,id'
        ]);

        try {
            $uploadedImages = [];

            foreach ($request->file('images') as $image) {
                $filename = Str::random(20) . '_' . time() . '_' . Str::random(5) . '.' . $image->getClientOriginalExtension();
                $path = $image->storeAs('products', $filename, 'public');
                $imageUrl = Storage::disk('public')->url($path);

                $uploadedImages[] = [
                    'path' => $path,
                    'url' => $imageUrl,
                    'filename' => $filename,
                    'size' => $image->getSize(),
                    'mime' => $image->getMimeType()
                ];
            }

            return response()->json([
                'success' => true,
                'data' => $uploadedImages,
                'message' => count($uploadedImages) . ' images uploaded successfully'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Batch upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete image
     */
    public function deleteImage(Request $request)
    {
        $request->validate([
            'path' => 'required|string'
        ]);

        try {
            if (!auth()->user()->isSeller() && !auth()->user()->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            if (Storage::disk('public')->exists($request->path)) {
                Storage::disk('public')->delete($request->path);

                return response()->json([
                    'success' => true,
                    'message' => 'Image deleted successfully'
                ]);
            } else {
                return response()->json([
                    'success' => false,
                    'message' => 'Image not found'
                ], 404);
            }
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete image: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get image info
     */
    public function getImageInfo($path)
    {
        try {
            $fullPath = "storage/" . $path;

            if (!Storage::disk('public')->exists($path)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Image not found'
                ], 404);
            }

            $size = Storage::disk('public')->size($path);
            $lastModified = Storage::disk('public')->lastModified($path);
            $url = Storage::disk('public')->url($path);

            return response()->json([
                'success' => true,
                'data' => [
                    'path' => $path,
                    'url' => $url,
                    'size' => $size,
                    'last_modified' => $lastModified
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get image info: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload avatar
     */
    public function uploadAvatar(Request $request)
    {
        $request->validate([
            'avatar' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:2048'
        ]);

        try {
            $user = auth()->user();
            
            // Delete old avatar if exists
            if ($user->avatar_path && Storage::disk('public')->exists($user->avatar_path)) {
                Storage::disk('public')->delete($user->avatar_path);
            }

            $file = $request->file('avatar');
            $filename = 'avatar_' . $user->id . '_' . time() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('avatars', $filename, 'public');
            $avatarUrl = Storage::disk('public')->url($path);

            $user->update([
                'avatar_path' => $path,
                'avatar_url' => $avatarUrl
            ]);

            return response()->json([
                'success' => true,
                'data' => [
                    'avatar_path' => $path,
                    'avatar_url' => $avatarUrl
                ],
                'message' => 'Avatar uploaded successfully'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Avatar upload failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Optimize image (resize, compress)
     */
    public function optimizeImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:10240',
            'width' => 'nullable|integer|min:100|max:2000',
            'height' => 'nullable|integer|min:100|max:2000'
        ]);

        try {
            // In production, use Intervention Image or similar library
            // For now, just upload normally
            $result = $this->uploadProductImage($request);
            
            return $result;
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Image optimization failed: ' . $e->getMessage()
            ], 500);
        }
    }
}
