<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\ExpiryHistory;
use App\Services\MikroTikService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Customer::with(['package:id,code,name,price', 'router:id,code,name', 'olt:id,code,area'])
            ->latest('id');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($search = trim((string) $request->query('q', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('customer_code', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%")
                    ->orWhere('mobile', 'like', "%{$search}%")
                    ->orWhere('username', 'like', "%{$search}%");
            });
        }

        return response()->json($query->paginate((int) $request->query('per_page', 25)));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'customer_code' => ['required', 'string', 'max:32', 'unique:customers,customer_code'],
            'name' => ['required', 'string', 'max:120'],
            'mobile' => ['required', 'string', 'max:20'],
            'address' => ['required', 'string', 'max:255'],
            'nid_number' => ['nullable', 'string', 'max:40'],
            'conn_type' => ['required', 'in:PPPoE,Hotspot'],
            'username' => ['required', 'string', 'max:80', 'unique:customers,username'],
            'router_password' => ['required', 'string', 'min:4', 'max:100'],
            'router_id' => ['nullable', 'exists:routers,id'],
            'package_id' => ['required', 'exists:packages,id'],
            'olt_id' => ['nullable', 'exists:olts,id'],
            'monthly_bill' => ['required', 'numeric', 'min:0'],
            'billing_cycle_day' => ['nullable', 'integer', 'min:1', 'max:28'],
            'expire_date' => ['required', 'date'],
        ]);

        $data['router_password_encrypted'] = $data['router_password'];
        unset($data['router_password']);
        $data['install_date'] = now()->toDateString();

        $customer = Customer::create($data);
        ActivityLog::record($request->user()->id, 'customer_created', 'Customer', $customer->customer_code);

        return response()->json($customer->load(['package', 'router', 'olt']), 201);
    }

    public function show(Customer $customer): JsonResponse
    {
        return response()->json([
            'customer' => $customer->load(['package', 'router', 'olt', 'invoices', 'payments', 'complaints']),
            'total_due' => $customer->totalDue(),
        ]);
    }

    public function update(Request $request, Customer $customer): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'mobile' => ['sometimes', 'string', 'max:20'],
            'address' => ['sometimes', 'string', 'max:255'],
            'package_id' => ['sometimes', 'exists:packages,id'],
            'router_id' => ['nullable', 'exists:routers,id'],
            'olt_id' => ['nullable', 'exists:olts,id'],
            'monthly_bill' => ['sometimes', 'numeric', 'min:0'],
            'expire_date' => ['sometimes', 'date'],
            'router_password' => ['sometimes', 'string', 'min:4', 'max:100'],
        ]);

        if (isset($data['router_password'])) {
            $data['router_password_encrypted'] = $data['router_password'];
            unset($data['router_password']);
        }

        $customer->update($data);
        ActivityLog::record($request->user()->id, 'customer_updated', 'Customer', $customer->customer_code);

        return response()->json($customer->fresh(['package', 'router', 'olt']));
    }

    public function suspend(Request $request, Customer $customer, MikroTikService $mikrotik): JsonResponse
    {
        $routerOk = $mikrotik->suspendCustomer($customer);
        $customer->update(['status' => 'Suspended', 'is_online' => false]);

        ExpiryHistory::create([
            'customer_id' => $customer->id,
            'action' => 'ManualSuspend',
            'reason' => $request->input('reason', 'Suspended by admin'),
            'performed_by' => $request->user()->id,
        ]);

        ActivityLog::record($request->user()->id, 'customer_suspended', 'Customer', $customer->customer_code, [
            'router_synced' => $routerOk,
        ]);

        return response()->json([
            'status' => $customer->status,
            'router_synced' => $routerOk,
        ]);
    }

    public function reactivate(Request $request, Customer $customer, MikroTikService $mikrotik): JsonResponse
    {
        $routerOk = $mikrotik->reactivateCustomer($customer);
        $customer->update(['status' => 'Active']);

        ExpiryHistory::create([
            'customer_id' => $customer->id,
            'action' => 'Reactivate',
            'reason' => $request->input('reason', 'Reactivated by admin'),
            'performed_by' => $request->user()->id,
        ]);

        ActivityLog::record($request->user()->id, 'customer_reactivated', 'Customer', $customer->customer_code, [
            'router_synced' => $routerOk,
        ]);

        return response()->json([
            'status' => $customer->status,
            'router_synced' => $routerOk,
        ]);
    }
}
