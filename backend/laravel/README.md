# ISP Manager Pro — Laravel API Overlay (`backend/laravel/`)

এই ফোল্ডারে আসল **Laravel 11/12 + MySQL 8 + Sanctum + MikroTik RouterOS API** কোড রেডি করে রাখা হয়েছে। VPS নেওয়ার পর নিচের কমান্ডগুলো চালালেই সম্পূর্ণ ব্যাকএন্ড চালু হয়ে যাবে।

## দ্রুত ইনস্টলেশন (Ubuntu 24.04 VPS)

```bash
# ১. নতুন Laravel প্রজেক্ট তৈরি করুন
composer create-project laravel/laravel /var/www/isp-api
cd /var/www/isp-api

# ২. Sanctum ও MikroTik SDK ইনস্টল করুন
php artisan install:api
composer require evilfreelancer/routeros-api-php

# ৩. এই ফোল্ডারের ফাইলগুলো Laravel প্রজেক্টে কপি করুন
cp -r /path/to/isp-manager-pro/backend/laravel/* /var/www/isp-api/

# ৪. .env সেটআপ করুন
cp /path/to/isp-manager-pro/backend/.env.example .env
php artisan key:generate
# .env ফাইলে DB_DATABASE, DB_USERNAME, DB_PASSWORD, SMS_API_KEY ও SEED_ADMIN_PASSWORD বসান
```

## `bootstrap/app.php`-এ Role Middleware রেজিস্টার করুন

`withMiddleware(function (Middleware $middleware) { ... })`-এর ভেতরে নিচের লাইনটি যোগ করুন:

```php
$middleware->alias([
    'role' => \App\Http\Middleware\EnsureRole::class,
]);
```

## ডাটাবেস মাইগ্রেশন ও প্রাথমিক ডেটা

```bash
php artisan migrate --seed
```

*(সতর্কতা: প্রথমবার লগইনের পরই অ্যাডমিন পাসওয়ার্ড পরিবর্তন করুন — কখনো ডিফল্ট `ChangeMe@2026!` চালু রাখবেন না।)*

## টেস্ট ও ক্রন জব

```bash
# ড্রাই-রান চেক (কোনো গ্রাহককে বন্ধ না করে শুধু লিস্ট দেখাবে)
php artisan isp:auto-suspend-expired --dry-run

# বিল জেনারেট টেস্ট
php artisan isp:generate-monthly-invoices

# Crontab যোগ করুন (crontab -e)
* * * * * cd /var/www/isp-api && php artisan schedule:run >> /dev/null 2>&1
```

## ফাইল তালিকা

- `database/migrations/` — ৪টি মাইগ্রেশন ফাইল (`settings`, `users`, `routers`, `ip_pools`, `packages`, `olts`, `customers`, `onus`, `invoices`, `payments`, `incomes`, `expenses`, `vouchers`, `complaints`, `work_orders`, `inventory_items`, `sms_logs`, `expiry_history`, `activity_logs`)
- `database/seeders/DatabaseSeeder.php` — ডিফল্ট সেটিংস, অ্যাডমিন ইউজার ও ৬টি প্যাকেজ
- `app/Models/` — ১৫টি Eloquent মডেল (এনক্রিপ্টেড রাউটার পাসওয়ার্ডসহ)
- `app/Services/MikroTikService.php` — PPPoE ও Hotspot সাসপেন্ড/রিয়্যাক্টিভেট + অ্যাক্টিভ সেশন ড্রপ
- `app/Services/SmsService.php` — বাংলাদেশি SMS গেটওয়ে অ্যাডাপ্টার (dry-run লগিংসহ)
- `app/Console/Commands/` — অটো-বিলিং, SMS রিমাইন্ডার ও অটো-সাসপেন্ড Artisan কমান্ড
- `app/Http/Middleware/EnsureRole.php` — RBAC (`admin`, `billing_manager`, `technician`, `viewer`)
- `app/Http/Controllers/Api/` — `AuthController`, `PublicController`, `CustomerController`, `BillingController`, `OperationsController`
- `routes/api.php` ও `routes/console.php` — REST রুট ও ক্রন শিডিউল
