<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Complaint;
use App\Models\Customer;
use App\Models\Olt;
use App\Models\Package;
use App\Models\Setting;
use App\Models\WorkOrder;
use App\Services\SmsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        $settings = Setting::find(1);

        return response()->json([
            'isp' => [
                'name' => $settings?->isp_name ?? 'সুরমা নেটওয়ার্ক বিডি',
                'phone' => $settings?->phone ?? '01711-223344',
                'address' => $settings?->address ?? 'কলেজ রোড, সদর, বাংলাদেশ',
                'lang' => $settings?->lang ?? 'bn',
            ],
            'packages' => Package::where('status', 'Active')
                ->orderBy('price')
                ->get(['code', 'name', 'price', 'download_mbps', 'upload_mbps', 'validity_days', 'data_limit', 'compat', 'is_popular']),
            'coverage' => Olt::orderBy('area')
                ->get(['code', 'name', 'area', 'location', 'type', 'status']),
        ]);
    }

    /**
     * Privacy-safe customer bill check: requires customer_code + last 4 digits of mobile.
     */
    public function billLookup(Request $request): JsonResponse
    {
        $data = $request->validate([
            'customer_code' => ['required', 'string', 'max:40'],
            'mobile_last4' => ['required', 'digits:4'],
        ]);

        $customer = Customer::with('package:id,name')
            ->where('customer_code', strtoupper(trim($data['customer_code'])))
            ->first();

        if (!$customer || substr(preg_replace('/\D+/', '', $customer->mobile), -4) !== $data['mobile_last4']) {
            return response()->json(['message' => 'Customer ID or mobile verification did not match.'], 404);
        }

        $invoices = $customer->invoices()
            ->latest('billing_month')
            ->limit(6)
            ->get(['invoice_code', 'billing_month', 'amount', 'prev_due', 'paid_amount', 'due_date', 'status']);

        return response()->json([
            'customer' => [
                'customer_code' => $customer->customer_code,
                'name' => $customer->name,
                'package' => $customer->package?->name,
                'monthly_bill' => (float) $customer->monthly_bill,
                'expire_date' => $customer->expire_date?->toDateString(),
                'status' => $customer->status,
                'total_due' => $customer->totalDue(),
            ],
            'invoices' => $invoices,
        ]);
    }

    public function submitWorkOrder(Request $request, SmsService $sms): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'mobile' => ['required', 'string', 'min:10', 'max:20'],
            'address' => ['required', 'string', 'max:255'],
            'package_code' => ['nullable', 'string', 'max:32'],
        ]);

        $pkgId = null;
        if (!empty($data['package_code'])) {
            $pkgId = Package::where('code', $data['package_code'])->value('id');
        }

        $order = WorkOrder::create([
            'order_code' => 'WO-' . now()->format('ymd') . '-' . random_int(100, 999),
            'order_type' => 'New Connection',
            'applicant_name' => $data['name'],
            'mobile' => $data['mobile'],
            'address' => $data['address'],
            'package_id' => $pkgId,
            'status' => 'Pending',
        ]);

        $sms->send(
            $order->mobile,
            "ধন্যবাদ {$order->applicant_name}! আপনার নতুন সংযোগের আবেদন জমা হয়েছে। অর্ডার আইডি: {$order->order_code}।",
            'New Connection Received',
            null,
            $order->applicant_name
        );

        return response()->json([
            'order_code' => $order->order_code,
            'status' => $order->status,
        ], 201);
    }

    public function submitComplaint(Request $request): JsonResponse
    {
        $data = $request->validate([
            'contact_query' => ['required', 'string', 'max:120'],
            'category' => ['required', 'string', 'max:80'],
            'description' => ['required', 'string', 'max:1500'],
        ]);

        $q = trim($data['contact_query']);
        $customer = Customer::where('customer_code', strtoupper($q))
            ->orWhere('mobile', $q)
            ->first();

        $ticket = Complaint::create([
            'ticket_code' => 'CMP-' . now()->format('ymd') . '-' . random_int(100, 999),
            'customer_id' => $customer?->id,
            'contact_query' => $q,
            'category' => $data['category'],
            'description' => $data['description'],
            'status' => 'Pending',
        ]);

        return response()->json([
            'ticket_code' => $ticket->ticket_code,
            'category' => $ticket->category,
            'status' => $ticket->status,
        ], 201);
    }
}
