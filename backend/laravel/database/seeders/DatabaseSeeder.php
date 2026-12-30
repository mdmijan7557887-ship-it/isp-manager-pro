<?php

namespace Database\Seeders;

use App\Models\Package;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        Setting::firstOrCreate(
            ['id' => 1],
            [
                'lang' => 'bn',
                'isp_name' => 'সুরমা নেটওয়ার্ক বিডি',
                'phone' => '01711-223344',
                'address' => 'কলেজ রোড, সদর, বাংলাদেশ',
                'sms_provider' => 'bulksmsbd',
                'sms_sender_id' => 'SURMANET',
                'sms_balance' => 0.00,
                'auto_suspend_enabled' => true,
                'grace_days' => 0,
            ]
        );

        // IMPORTANT: Immediately change the seeded admin password after first login!
        $adminPassword = env('SEED_ADMIN_PASSWORD', 'ChangeMe@2026!');

        User::firstOrCreate(
            ['email' => env('SEED_ADMIN_EMAIL', 'admin@surmanet.bd')],
            [
                'name' => 'মিজানুর রহমান',
                'phone' => '01711-223344',
                'password' => Hash::make($adminPassword),
                'role' => 'admin',
                'status' => 'Active',
            ]
        );

        $packages = [
            ['code' => 'PKG-1', 'name' => 'Starter 10 Mbps',  'price' => 500,  'download_mbps' => 10, 'upload_mbps' => 10, 'validity_days' => 30, 'data_limit' => 'Unlimited', 'compat' => 'PPPoE',   'mikrotik_profile' => '10M-PPPoE',  'is_popular' => false],
            ['code' => 'PKG-2', 'name' => 'Home 20 Mbps',     'price' => 800,  'download_mbps' => 20, 'upload_mbps' => 20, 'validity_days' => 30, 'data_limit' => 'Unlimited', 'compat' => 'PPPoE',   'mikrotik_profile' => '20M-PPPoE',  'is_popular' => false],
            ['code' => 'PKG-3', 'name' => 'Family 30 Mbps',   'price' => 1000, 'download_mbps' => 30, 'upload_mbps' => 25, 'validity_days' => 30, 'data_limit' => 'Unlimited', 'compat' => 'PPPoE',   'mikrotik_profile' => '30M-PPPoE',  'is_popular' => true],
            ['code' => 'PKG-4', 'name' => 'Business 50 Mbps', 'price' => 1800, 'download_mbps' => 50, 'upload_mbps' => 40, 'validity_days' => 30, 'data_limit' => 'Unlimited', 'compat' => 'PPPoE',   'mikrotik_profile' => '50M-PPPoE',  'is_popular' => false],
            ['code' => 'PKG-5', 'name' => 'Hotspot Daily',    'price' => 30,   'download_mbps' => 10, 'upload_mbps' => 10, 'validity_days' => 1,  'data_limit' => '5 GB',      'compat' => 'Hotspot', 'mikrotik_profile' => '10M-HS-Day', 'is_popular' => false],
            ['code' => 'PKG-6', 'name' => 'Hotspot Monthly',  'price' => 350,  'download_mbps' => 15, 'upload_mbps' => 10, 'validity_days' => 30, 'data_limit' => 'Unlimited', 'compat' => 'Hotspot', 'mikrotik_profile' => '15M-HS-Mon', 'is_popular' => false],
        ];

        foreach ($packages as $pkg) {
            Package::firstOrCreate(['code' => $pkg['code']], $pkg + ['status' => 'Active']);
        }
    }
}
