<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BillingController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\OperationsController;
use App\Http\Controllers\Api\PublicController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // ------------------------------------------------------------------------
    // Public routes (no login required — consumed by index.html)
    // ------------------------------------------------------------------------
    Route::prefix('public')->middleware('throttle:30,1')->group(function () {
        Route::get('bootstrap', [PublicController::class, 'bootstrap']);
        Route::post('bill-lookup', [PublicController::class, 'billLookup']);
        Route::post('work-orders', [PublicController::class, 'submitWorkOrder']);
        Route::post('complaints', [PublicController::class, 'submitComplaint']);
    });

    // ------------------------------------------------------------------------
    // Auth routes (admin.html)
    // ------------------------------------------------------------------------
    Route::prefix('auth')->group(function () {
        Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');

        Route::middleware('auth:sanctum')->group(function () {
            Route::get('me', [AuthController::class, 'me']);
            Route::post('change-password', [AuthController::class, 'changePassword']);
            Route::post('logout', [AuthController::class, 'logout']);
        });
    });

    // ------------------------------------------------------------------------
    // Protected admin & staff routes (Laravel Sanctum + RBAC)
    // ------------------------------------------------------------------------
    Route::middleware('auth:sanctum')->group(function () {
        // Dashboard KPIs
        Route::get('dashboard/summary', [OperationsController::class, 'dashboardSummary'])
            ->middleware('role:admin,billing_manager,viewer');

        // Customers & MikroTik suspend/reactivate
        Route::middleware('role:admin,billing_manager')->group(function () {
            Route::get('customers', [CustomerController::class, 'index']);
            Route::post('customers', [CustomerController::class, 'store']);
            Route::get('customers/{customer}', [CustomerController::class, 'show']);
            Route::put('customers/{customer}', [CustomerController::class, 'update']);
            Route::post('customers/{customer}/suspend', [CustomerController::class, 'suspend']);
            Route::post('customers/{customer}/reactivate', [CustomerController::class, 'reactivate']);

            // Billing & Payments
            Route::get('invoices', [BillingController::class, 'invoices']);
            Route::post('invoices/generate', [BillingController::class, 'generate']);
            Route::post('payments', [BillingController::class, 'recordPayment']);
        });

        // Complaints & Work Orders (admin + technician)
        Route::middleware('role:admin,technician')->group(function () {
            Route::get('complaints', [OperationsController::class, 'complaints']);
            Route::put('complaints/{complaint}', [OperationsController::class, 'updateComplaint']);

            Route::get('work-orders', [OperationsController::class, 'workOrders']);
            Route::put('work-orders/{workOrder}', [OperationsController::class, 'updateWorkOrder']);
        });
    });
});
