<?php

namespace App\Http\Controllers\Api;

use App\Models\Inquiry;
use App\Models\Notification;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;

class InquiryController extends Controller
{
    public function index(Request $request)
    {
        $query = Inquiry::query();

        if (Auth::user()->isCustomer()) {
            $query->where('user_id', Auth::id());
        } elseif (Auth::user()->isSeller()) {
            $query->where('seller_id', Auth::id());
        }

        $inquiries = $query->with('product', 'user', 'seller')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $inquiries,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'nullable|exists:products,id',
            'subject' => 'required|string',
            'message' => 'required|string',
        ]);

        $product = $request->product_id ? Product::findOrFail($request->product_id) : null;
        $sellerId = $product ? $product->seller_id : null;

        $inquiry = Inquiry::create([
            'user_id' => Auth::id(),
            'product_id' => $request->product_id,
            'seller_id' => $sellerId,
            'subject' => $request->subject,
            'message' => $request->message,
        ]);

        // Notify seller
        if ($sellerId) {
            Notification::create([
                'user_id' => $sellerId,
                'type' => 'inquiry_received',
                'title' => 'New Inquiry',
                'message' => Auth::user()->name . ' sent an inquiry about a product',
                'related_model' => 'Inquiry',
                'related_id' => $inquiry->id,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Inquiry sent successfully',
            'data' => $inquiry,
        ], 201);
    }

    public function reply(Request $request, $inquiryId)
    {
        $request->validate([
            'response' => 'required|string',
        ]);

        $inquiry = Inquiry::findOrFail($inquiryId);

        if ($inquiry->seller_id !== Auth::id() && !Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized');
        }

        $inquiry->status = 'responded';
        $inquiry->admin_notes = $request->response;
        $inquiry->responded_at = now();
        $inquiry->save();

        // Notify customer
        Notification::create([
            'user_id' => $inquiry->user_id,
            'type' => 'inquiry_replied',
            'title' => 'Inquiry Reply',
            'message' => 'Your inquiry has been replied',
            'related_model' => 'Inquiry',
            'related_id' => $inquiry->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Reply sent',
            'data' => $inquiry,
        ]);
    }

    public function close($inquiryId)
    {
        $inquiry = Inquiry::findOrFail($inquiryId);

        if ($inquiry->user_id !== Auth::id() && !Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized');
        }

        $inquiry->status = 'closed';
        $inquiry->save();

        return response()->json([
            'success' => true,
            'message' => 'Inquiry closed',
            'data' => $inquiry,
        ]);
    }
}
