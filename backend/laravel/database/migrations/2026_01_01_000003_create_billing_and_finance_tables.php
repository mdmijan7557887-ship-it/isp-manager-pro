<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_code', 40)->unique();
            $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->char('billing_month', 7); // YYYY-MM
            $table->decimal('amount', 10, 2);
            $table->decimal('prev_due', 10, 2)->default(0.00);
            $table->decimal('paid_amount', 10, 2)->default(0.00);
            $table->enum('status', ['Paid', 'Partial', 'Unpaid'])->default('Unpaid');
            $table->date('due_date');
            $table->timestamps();

            $table->unique(['customer_id', 'billing_month']);
            $table->index(['status', 'due_date']);
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->string('payment_code', 40)->unique();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->decimal('amount', 10, 2);
            $table->enum('method', ['bKash', 'Nagad', 'Rocket', 'Bank', 'Cash', 'SSLCommerz']);
            $table->string('trx_id', 100)->nullable();
            $table->string('note', 255)->nullable();
            $table->foreignId('collected_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('paid_at')->useCurrent();

            $table->unique(['method', 'trx_id']);
        });

        Schema::create('incomes', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->date('income_date')->index();
            $table->string('category', 80);
            $table->decimal('amount', 10, 2);
            $table->string('description', 255)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->date('expense_date')->index();
            $table->string('category', 80);
            $table->enum('expense_type', ['operating', 'capital'])->default('operating');
            $table->decimal('amount', 10, 2);
            $table->string('description', 255)->nullable();
            $table->string('receipt_path', 255)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('vouchers', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('password', 32);
            $table->foreignId('package_id')->constrained('packages');
            $table->decimal('price', 10, 2);
            $table->enum('status', ['Unused', 'Used', 'Expired'])->default('Unused');
            $table->timestamp('used_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vouchers');
        Schema::dropIfExists('expenses');
        Schema::dropIfExists('incomes');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('invoices');
    }
};
