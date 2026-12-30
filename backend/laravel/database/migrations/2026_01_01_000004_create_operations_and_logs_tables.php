<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('complaints', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_code', 32)->unique();
            $table->foreignId('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->string('contact_query', 120)->nullable();
            $table->string('category', 80);
            $table->text('description');
            $table->text('solution')->nullable();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('status', ['Pending', 'Processing', 'Resolved'])->default('Pending')->index();
            $table->timestamps();
        });

        Schema::create('work_orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_code', 32)->unique();
            $table->enum('order_type', ['New Connection', 'Repair', 'Shifting'])->default('New Connection');
            $table->string('applicant_name', 120);
            $table->string('mobile', 20);
            $table->string('address', 255);
            $table->foreignId('package_id')->nullable()->constrained('packages')->nullOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->date('scheduled_date')->nullable();
            $table->unsignedInteger('cable_meters')->default(0);
            $table->string('equipment_note', 160)->nullable();
            $table->decimal('cost', 10, 2)->default(0.00);
            $table->enum('status', ['Pending', 'Scheduled', 'Completed', 'Cancelled'])->default('Pending')->index();
            $table->timestamps();
        });

        Schema::create('inventory_items', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('name', 160);
            $table->integer('qty')->default(0);
            $table->decimal('unit_price', 10, 2)->default(0.00);
            $table->timestamps();
        });

        Schema::create('sms_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->string('recipient', 20);
            $table->string('recipient_name', 120)->nullable();
            $table->string('sms_type', 60);
            $table->text('message');
            $table->string('gateway_response', 255)->nullable();
            $table->enum('status', ['Queued', 'Delivered', 'Failed'])->default('Queued')->index();
            $table->timestamp('sent_at')->useCurrent();
        });

        Schema::create('expiry_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->enum('action', ['Remind', 'AutoSuspend', 'ManualSuspend', 'Reactivate']);
            $table->string('reason', 255)->nullable();
            $table->foreignId('performed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 120);
            $table->string('target_type', 60)->nullable();
            $table->string('target_id', 60)->nullable();
            $table->json('meta')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('expiry_history');
        Schema::dropIfExists('sms_logs');
        Schema::dropIfExists('inventory_items');
        Schema::dropIfExists('work_orders');
        Schema::dropIfExists('complaints');
    }
};
