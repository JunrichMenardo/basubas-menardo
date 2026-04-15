<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentMethod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    /**
     * Get available payment methods
     */
    public function getPaymentMethods()
    {
        try {
            $methods = PaymentMethod::where('is_active', true)->get();
            
            return response()->json([
                'success' => true,
                'data' => $methods
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch payment methods'
            ], 500);
        }
    }

    /**
     * Process payment for order
     */
    public function processPayment(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'payment_method_id' => 'required|exists:payment_methods,id',
            'amount' => 'required|numeric|min:0.01',
        ]);

        try {
            DB::beginTransaction();

            $order = Order::findOrFail($validated['order_id']);
            $paymentMethod = PaymentMethod::findOrFail($validated['payment_method_id']);

            // Check if order exists and user is authorized
            if ($order->user_id !== auth()->id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            // Route to appropriate payment handler
            $paymentHandler = $this->getPaymentHandler($paymentMethod->code);
            $result = $paymentHandler->process($order, $paymentMethod, $validated['amount']);

            if ($result['success']) {
                DB::commit();
                return response()->json($result, 201);
            } else {
                DB::rollBack();
                return response()->json($result, 400);
            }
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Payment processing failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Stripe payment handler
     */
    public function processStripePayment(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'amount' => 'required|numeric|min:0.01',
            'token' => 'required|string',
        ]);

        try {
            $order = Order::findOrFail($validated['order_id']);

            if ($order->user_id !== auth()->id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            // Initialize Stripe (requires composer require stripe/stripe-php)
            $stripeKey = env('STRIPE_SECRET_KEY');
            if (!$stripeKey) {
                throw new \Exception('Stripe API key not configured');
            }

            $payment = Payment::create([
                'order_id' => $order->id,
                'payment_method_id' => PaymentMethod::where('code', 'stripe')->first()->id,
                'transaction_id' => 'stripe_' . uniqid(),
                'amount' => $validated['amount'],
                'status' => 'pending',
            ]);

            // In production, integrate actual Stripe API
            // For now, mark as completed (mock payment)
            $payment->update([
                'status' => 'completed',
                'paid_at' => now(),
                'response_data' => json_encode(['token' => $validated['token']])
            ]);

            $order->update(['status' => 'payment_received']);

            return response()->json([
                'success' => true,
                'data' => [
                    'payment_id' => $payment->id,
                    'transaction_id' => $payment->transaction_id,
                    'status' => 'completed'
                ],
                'message' => 'Payment processed successfully'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Stripe payment failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * PayMongo payment handler
     */
    public function processPayMongoPayment(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'amount' => 'required|numeric|min:0.01',
            'source_id' => 'required|string',
        ]);

        try {
            $order = Order::findOrFail($validated['order_id']);

            if ($order->user_id !== auth()->id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            // Initialize PayMongo
            $paymongoKey = env('PAYMONGO_SECRET_KEY');
            if (!$paymongoKey) {
                throw new \Exception('PayMongo API key not configured');
            }

            $payment = Payment::create([
                'order_id' => $order->id,
                'payment_method_id' => PaymentMethod::where('code', 'paymongo')->first()->id,
                'transaction_id' => 'paymongo_' . uniqid(),
                'amount' => $validated['amount'],
                'status' => 'pending',
            ]);

            // In production, integrate actual PayMongo API
            // For now, mark as completed (mock payment)
            $payment->update([
                'status' => 'completed',
                'paid_at' => now(),
                'response_data' => json_encode(['source_id' => $validated['source_id']])
            ]);

            $order->update(['status' => 'payment_received']);

            return response()->json([
                'success' => true,
                'data' => [
                    'payment_id' => $payment->id,
                    'transaction_id' => $payment->transaction_id,
                    'status' => 'completed'
                ],
                'message' => 'Payment processed successfully'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'PayMongo payment failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Cash on Delivery payment handler
     */
    public function processCODPayment(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'amount' => 'required|numeric|min:0.01',
        ]);

        try {
            $order = Order::findOrFail($validated['order_id']);

            if ($order->user_id !== auth()->id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            $payment = Payment::create([
                'order_id' => $order->id,
                'payment_method_id' => PaymentMethod::where('code', 'cod')->first()->id,
                'transaction_id' => 'cod_' . uniqid(),
                'amount' => $validated['amount'],
                'status' => 'pending', // Will be marked paid when order is delivered
            ]);

            $order->update(['status' => 'processing']);

            return response()->json([
                'success' => true,
                'data' => [
                    'payment_id' => $payment->id,
                    'transaction_id' => $payment->transaction_id,
                    'status' => 'pending',
                    'message' => 'Payment will be collected upon delivery'
                ],
                'message' => 'COD order created successfully'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'COD order creation failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Verify payment status
     */
    public function verifyPayment($paymentId)
    {
        try {
            $payment = Payment::findOrFail($paymentId);

            if ($payment->order->user_id !== auth()->id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            return response()->json([
                'success' => true,
                'data' => $payment
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Payment not found'
            ], 404);
        }
    }

    /**
     * Get order payments
     */
    public function getOrderPayments($orderId)
    {
        try {
            $order = Order::findOrFail($orderId);

            if ($order->user_id !== auth()->id() && !auth()->user()->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            $payments = $order->payments()
                ->with('paymentMethod')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $payments
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch payments: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * [Admin] List all payments
     */
    public function listPayments(Request $request)
    {
        try {
            if (!auth()->user()->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            $query = Payment::with(['order.user', 'paymentMethod']);

            // Filter by status
            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            // Filter by payment method
            if ($request->has('payment_method_id')) {
                $query->where('payment_method_id', $request->payment_method_id);
            }

            // Filter by date range
            if ($request->has('from_date') && $request->has('to_date')) {
                $query->whereBetween('created_at', [
                    $request->from_date,
                    $request->to_date
                ]);
            }

            $payments = $query->paginate(15);

            return response()->json([
                'success' => true,
                'data' => $payments
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch payments: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * [Admin] Show payment details
     */
    public function showPayment($paymentId)
    {
        try {
            if (!auth()->user()->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            $payment = Payment::with(['order.user', 'paymentMethod'])->findOrFail($paymentId);

            return response()->json([
                'success' => true,
                'data' => $payment
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Payment not found'
            ], 404);
        }
    }

    /**
     * [Admin] Update payment details
     */
    public function updatePayment(Request $request, $paymentId)
    {
        $validated = $request->validate([
            'response_data' => 'nullable|array',
            'notes' => 'nullable|string',
        ]);

        try {
            if (!auth()->user()->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            $payment = Payment::findOrFail($paymentId);
            $payment->update($validated);

            return response()->json([
                'success' => true,
                'data' => $payment,
                'message' => 'Payment updated successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update payment: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * [Admin] Confirm payment manually
     */
    public function confirmPayment($paymentId)
    {
        try {
            if (!auth()->user()->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            DB::beginTransaction();

            $payment = Payment::findOrFail($paymentId);

            $payment->update([
                'status' => 'completed',
                'paid_at' => now(),
            ]);

            $payment->order->update(['status' => 'payment_received']);

            DB::commit();

            return response()->json([
                'success' => true,
                'data' => $payment,
                'message' => 'Payment confirmed successfully'
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to confirm payment: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * [Admin] Refund payment
     */
    public function refundPayment(Request $request, $paymentId)
    {
        $validated = $request->validate([
            'reason' => 'required|string',
            'full_refund' => 'nullable|boolean',
            'refund_amount' => 'nullable|numeric',
        ]);

        try {
            if (!auth()->user()->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 403);
            }

            DB::beginTransaction();

            $payment = Payment::findOrFail($paymentId);

            if ($payment->status !== 'completed') {
                throw new \Exception('Only completed payments can be refunded');
            }

            $payment->update([
                'status' => 'refunded',
                'response_data' => json_encode([
                    'refund_reason' => $validated['reason'],
                    'refund_date' => now(),
                    'original_response_data' => json_decode($payment->response_data, true)
                ])
            ]);

            $payment->order->update(['status' => 'cancelled']);

            DB::commit();

            return response()->json([
                'success' => true,
                'data' => $payment,
                'message' => 'Payment refunded successfully'
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to refund payment: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get helper to return payment handler
     */
    private function getPaymentHandler($method)
    {
        switch ($method) {
            case 'stripe':
                return new \stdClass(); // Placeholder
            case 'paymongo':
                return new \stdClass(); // Placeholder
            case 'cod':
                return new \stdClass(); // Placeholder
            default:
                throw new \Exception('Payment method not supported');
        }
    }
}
