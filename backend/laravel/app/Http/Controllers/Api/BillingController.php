<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\ExpiryHistory;
use App\Models\Invoice;
use App\Models\Payment;
use App\Services\MikroTikService;
use App\Services\SmsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

class BillingController extends Controller
{
    public function invoices(Request $request): JsonResponse
    {
        $query = Invoice::with('customer:id,customer_code,name,mobile')->latest('id');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }
        if ($month = $request->query('month')) {
            $query->where('billing_month', $month);
        }

        return response()->json($query->paginate((int) $request->query('per_page', 25)));
    }

    public function generate(Request $request): JsonResponse
    {
        $month = $request->input('month', now()->format('Y-m'));
        Artisan::call('isp:generate-monthly-invoices', ['--month' => $month]);

        return response()->json([
            'message' => trim(Artisan::output()),
            'month' => $month,
        ]);
    }

    public function recordPayment(Request $request, MikroTikService $mikrotik, SmsService $sms): JsonResponse
    {
        $data = $request->validate([
            'invoice_id' => ['required', 'exists:invoices,id'],
            'amount' => ['required', 'numeric', 'min:1'],
            'method' => ['required', 'in:bKash,Nagad,Rocket,Bank,Cash,SSLCommerz'],
            'trx_id' => ['nullable', 'string', 'max:100'],
            'note' => ['nullable', 'string', 'max:255'],
            'extend_days' => ['nullable', 'integer', 'min:1', 'max:365'],
        ]);

        $result = DB::transaction(function () use ($data, $request, $mikrotik) {
            $invoice = Invoice::with('customer.router', 'customer.package')
                ->lockForUpdate()
                ->findOrFail($data['invoice_id']);

            $customer = $invoice->customer;
            $amount = (float) $data['amount'];

            $payment = Payment::create([
                'payment_code' => 'PAY-' . now()->format('ymd') . '-' . random_int(1000, 9999),
                'invoice_id' => $invoice->id,
                'customer_id' => $customer->id,
                'amount' => $amount,
                'method' => $data['method'],
                'trx_id' => $data['trx_id'] ?? null,
                'note' => $data['note'] ?? null,
                'collected_by' => $request->user()->id,
                'paid_at' => now(),
            ]);

            $newPaid = (float) $invoice->paid_amount + $amount;
            $invoiceAmount = (float) $invoice->amount;
            $newStatus = $newPaid >= $invoiceAmount ? 'Paid' : 'Partial';

            $invoice->update([
                'paid_amount' => $newPaid,
                'status' => $newStatus,
            ]);

            $reactivated = false;
            if ($newStatus === 'Paid' && $customer->status === 'Suspended') {
                $base = $customer->expire_date && $customer->expire_date->isFuture()
                    ? $customer->expire_date
                    : now();
                $days = (int) ($data['extend_days'] ?? ($customer->package?->validity_days ?? 30));

                $mikrotik->reactivateCustomer($customer);
                $customer->update([
                    'status' => 'Active',
                    'expire_date' => $base->copy()->addDays($days)->toDateString(),
                ]);

                ExpiryHistory::create([
                    'customer_id' => $customer->id,
                    'action' => 'Reactivate',
                    'reason' => "Auto-reactivated after payment {$payment->payment_code}",
                    'performed_by' => $request->user()->id,
                ]);
                $reactivated = true;
            }

            ActivityLog::record($request->user()->id, 'payment_recorded', 'Payment', $payment->payment_code, [
                'invoice_code' => $invoice->invoice_code,
                'amount' => $amount,
                'reactivated' => $reactivated,
            ]);

            return compact('payment', 'invoice', 'customer', 'reactivated');
        });

        $sms->send(
            $result['customer']->mobile,
            "ধন্যবাদ! আপনার ৳" . number_format($data['amount'], 0) . " পেমেন্ট গ্রহণ হয়েছে ({$data['method']}, রসিদ: {$result['payment']->payment_code})।",
            'Payment Confirmation',
            $result['customer']
        );

        return response()->json([
            'payment' => $result['payment'],
            'invoice_status' => $result['invoice']->status,
            'customer_reactivated' => $result['reactivated'],
        ], 201);
    }
}
