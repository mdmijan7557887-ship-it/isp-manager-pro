<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->unsignedTinyInteger('id')->primary()->default(1);
            $table->enum('lang', ['bn', 'en'])->default('bn');
            $table->string('isp_name', 120)->default('সুরমা নেটওয়ার্ক বিডি');
            $table->string('phone', 32);
            $table->string('address', 255);
            $table->string('sms_provider', 80)->nullable();
            $table->string('sms_sender_id', 32)->nullable();
            $table->text('sms_api_key_encrypted')->nullable();
            $table->decimal('sms_balance', 10, 2)->default(0.00);
            $table->boolean('auto_suspend_enabled')->default(true);
            $table->unsignedTinyInteger('grace_days')->default(0);
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'phone')) {
                $table->string('phone', 32)->nullable()->after('email');
            }
            if (!Schema::hasColumn('users', 'role')) {
                $table->enum('role', ['admin', 'billing_manager', 'technician', 'viewer'])
                    ->default('viewer')
                    ->after('password');
            }
            if (!Schema::hasColumn('users', 'status')) {
                $table->enum('status', ['Active', 'Disabled'])->default('Active')->after('role');
            }
            if (!Schema::hasColumn('users', 'two_factor_secret')) {
                $table->text('two_factor_secret')->nullable()->after('status');
            }
            if (!Schema::hasColumn('users', 'last_login_at')) {
                $table->timestamp('last_login_at')->nullable()->after('two_factor_secret');
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');

        Schema::table('users', function (Blueprint $table) {
            foreach (['phone', 'role', 'status', 'two_factor_secret', 'last_login_at'] as $col) {
                if (Schema::hasColumn('users', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
