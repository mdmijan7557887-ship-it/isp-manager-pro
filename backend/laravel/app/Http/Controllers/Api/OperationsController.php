<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Complaint;
use App\Models\Customer;
use App\Models\Expense;
use App\Models\Income;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\WorkOrder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OperationsController extends Controller
{
    public function dashboardSummary(): JsonResponse
    {
        $month = now()->format('Y-m');

        return response()->json([
            'customers' => [
                'total' => Customer::count(),
                'active' => Customer::where('status', 'Active')->count(),
                'suspended' => Customer::where('status', 'Suspended')->count(),
            ],
            'billing' => [
                'month' => $month,
                'collected_this_month' => (float) Payment::where('paid_at', 'like', "{$month}%")->sum('amount'),
                'unpaid_total' => max(0.0, (float) Invoice::whereIn('status', ['Unpaid', 'Partial'])
                    ->selectRaw('COALESCE(SUM(amount - paid_amount), 0) as due')
                    ->value('due')),
                'other_income_month' => (float) Income::where('income_date', 'like', "{$month}%")->sum('amount'),
                'expense_month' => (float) Expense::where('expense_date', 'like', "{$month}%")->sum('amount'),
            ],
            'operations' => [
                'pending_orders' => WorkOrder::where('status', 'Pending')->count(),
                'open_complaints' => Complaint::whereIn('status', ['Pending', 'Processing'])->count(),
            ],
        ]);
    }

    public function complaints(Request $request): JsonResponse
    {
        $q = Complaint::with(['customer:id,customer_code,name,mobile', 'technician:id,name'])->latest('id');
        if ($status = $request->query('status')) {
            $q->where('status', $status);
        }

        return response()->json($q->paginate(25));
    }

    public function updateComplaint(Request $request, Complaint $complaint): JsonResponse
    {
        $data = $request->validate([
            'status' => ['sometimes', 'in:Pending,Processing,Resolved'],
            'assigned_to' => ['nullable', 'exists:users,id'],
            'solution' => ['nullable', 'string', 'max:1500'],
        ]);

        $complaint->update($data);
        ActivityLog::record($request->user()->id, 'complaint_updated', 'Complaint', $complaint->ticket_code);

        return response()->json($complaint->fresh(['customer', 'technician']));
    }

    public function workOrders(Request $request): JsonResponse
    {
        $q = WorkOrder::with(['package:id,code,name,price', 'technician:id,name'])->latest('id');
        if ($status = $request->query('status')) {
            $q->where('status', $status);
        }

        return response()->json($q->paginate(25));
    }

    public function updateWorkOrder(Request $request, WorkOrder $workOrder): JsonResponse
    {
        $data = $request->validate([
            'status' => ['sometimes', 'in:Pending,Scheduled,Completed,Cancelled'],
            'assigned_to' => ['nullable', 'exists:users,id'],
            'scheduled_date' => ['nullable', 'date'],
            'cable_meters' => ['nullable', 'integer', 'min:0'],
            'equipment_note' => ['nullable', 'string', 'max:160'],
            'cost' => ['nullable', 'numeric', 'min:0'],
        ]);

        $workOrder->update($data);
        ActivityLog::record($request->user()->id, 'work_order_updated', 'WorkOrder', $workOrder->order_code);

        return response()->json($workOrder->fresh(['package', 'technician']));
    }
}
