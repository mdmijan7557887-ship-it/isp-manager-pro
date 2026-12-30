<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('routers', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('name', 120);
            $table->string('host', 120)->comment('Private WireGuard VPN IP preferred');
            $table->unsignedSmallInteger('api_port')->default(8729);
            $table->boolean('use_ssl')->default(true);
            $table->string('api_username', 80);
            $table->text('api_password_encrypted');
            $table->string('model', 80)->nullable();
            $table->string('routeros_version', 32)->nullable();
            $table->enum('status', ['Online', 'Offline'])->default('Offline');
            $table->unsignedTinyInteger('cpu_pct')->default(0);
            $table->unsignedInteger('ram_used_mb')->default(0);
            $table->unsignedInteger('ram_total_mb')->default(0);
            $table->string('uptime', 64)->nullable();
            $table->unsignedInteger('rx_mbps')->default(0);
            $table->unsignedInteger('tx_mbps')->default(0);
            $table->date('last_backup_at')->nullable();
            $table->timestamp('last_seen_at')->nullable();
            $table->timestamps();
        });

        Schema::create('ip_pools', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->foreignId('router_id')->constrained('routers')->cascadeOnDelete();
            $table->string('name', 80);
            $table->string('ip_range', 80);
            $table->string('gateway', 45);
            $table->unsignedInteger('total_ips')->default(0);
            $table->unsignedInteger('used_ips')->default(0);
            $table->timestamps();
        });

        Schema::create('packages', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('name', 120);
            $table->decimal('price', 10, 2);
            $table->unsignedInteger('download_mbps');
            $table->unsignedInteger('upload_mbps');
            $table->unsignedSmallInteger('validity_days')->default(30);
            $table->string('data_limit', 40)->default('Unlimited');
            $table->enum('compat', ['PPPoE', 'Hotspot', 'Both'])->default('PPPoE');
            $table->string('mikrotik_profile', 80)->nullable();
            $table->enum('status', ['Active', 'Inactive'])->default('Active');
            $table->boolean('is_popular')->default(false);
            $table->timestamps();
        });

        Schema::create('olts', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('name', 120);
            $table->string('area', 120);
            $table->string('location', 255)->nullable();
            $table->string('brand', 60)->nullable();
            $table->string('model', 80)->nullable();
            $table->string('type', 20)->default('EPON');
            $table->unsignedSmallInteger('pon_total')->default(8);
            $table->unsignedSmallInteger('pon_up')->default(0);
            $table->unsignedInteger('onu_active')->default(0);
            $table->string('uplink_via', 160)->nullable();
            $table->string('core_info', 160)->nullable();
            $table->string('temp_c', 16)->nullable();
            $table->enum('status', ['Online', 'Offline'])->default('Online');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->string('customer_code', 32)->unique();
            $table->string('name', 120);
            $table->string('mobile', 20)->index();
            $table->string('address', 255);
            $table->string('nid_number', 40)->nullable();
            $table->date('install_date')->nullable();
            $table->enum('conn_type', ['PPPoE', 'Hotspot'])->default('PPPoE');
            $table->string('username', 80)->unique();
            $table->text('router_password_encrypted');
            $table->string('mac_address', 32)->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->string('local_ip', 45)->nullable();
            $table->foreignId('router_id')->nullable()->constrained('routers')->nullOnDelete();
            $table->foreignId('package_id')->constrained('packages');
            $table->foreignId('olt_id')->nullable()->constrained('olts')->nullOnDelete();
            $table->decimal('monthly_bill', 10, 2);
            $table->unsignedTinyInteger('billing_cycle_day')->default(1);
            $table->date('expire_date');
            $table->enum('status', ['Active', 'Suspended', 'Disabled'])->default('Active');
            $table->boolean('is_online')->default(false);
            $table->unsignedTinyInteger('session_limit')->default(1);
            $table->timestamps();

            $table->index(['status', 'expire_date']);
        });

        Schema::create('onus', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->foreignId('olt_id')->constrained('olts')->cascadeOnDelete();
            $table->string('pon_port', 32);
            $table->string('serial_mac', 64)->unique();
            $table->string('rx_power', 24)->nullable();
            $table->enum('status', ['Online', 'Offline', 'LOS'])->default('Online');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('onus');
        Schema::dropIfExists('customers');
        Schema::dropIfExists('olts');
        Schema::dropIfExists('packages');
        Schema::dropIfExists('ip_pools');
        Schema::dropIfExists('routers');
    }
};
