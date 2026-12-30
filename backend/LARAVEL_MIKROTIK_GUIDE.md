# Laravel + MySQL + MikroTik VPS সেটআপ গাইড

এই গাইডটি অনুসরণ করে আপনি একটি Ubuntu 24.04 VPS-এ **ISP Manager Pro**-এর আসল ব্যাকএন্ড, MySQL ডাটাবেস এবং নিরাপদ MikroTik অটো-সাসপেন্ড চালু করতে পারবেন।

---

## ১. VPS-এ প্রয়োজনীয় সফটওয়্যার
- Ubuntu 24.04 LTS (কমপক্ষে **1 vCPU, 2 GB RAM, 25 GB SSD**)
- Nginx + PHP 8.3 (`php-mysql`, `php-mbstring`, `php-xml`, `php-curl`, `php-zip`, `php-bcmath`)
- MySQL 8.0
- Composer + Certbot (ফ্রি SSL)
- **WireGuard** (VPS থেকে আপনার অফিসের MikroTik রাউটারে নিরাপদ প্রাইভেট টানেলের জন্য)

---

## ২. ডাটাবেস ও Laravel প্রজেক্ট তৈরি

```bash
# ১. MySQL-এ schema.sql ইমপোর্ট করুন
mysql -u root -p < backend/schema.sql

# ২. Laravel প্রজেক্ট তৈরি করুন (যেমন /var/www/isp-api)
composer create-project laravel/laravel /var/www/isp-api
cd /var/www/isp-api

# ৩. Sanctum ও MikroTik RouterOS PHP প্যাকেজ ইনস্টল করুন
php artisan install:api
composer require evilfreelancer/routeros-api-php

# ৪. .env সেটআপ করুন (backend/.env.example দেখে)
cp /path/to/isp-manager-pro/backend/.env.example .env
php artisan key:generate
```

---

## ৩. নিরাপদ MikroTik সংযোগ (গুরুত্বপূর্ণ!)

> **সতর্কতা:** কখনোই MikroTik-এর API পোর্ট `8728` সরাসরি পাবলিক ইন্টারনেটে খুলবেন না।

1. VPS-এ **WireGuard** সার্ভার চালু করুন (যেমন `10.99.0.1/24`)।
2. আপনার অফিসের MikroTik (RouterOS v7)-এ WireGuard client যোগ করুন (`10.99.0.2/24`)।
3. MikroTik-এ শুধু API-র জন্য আলাদা লিমিটেড ইউজার বানান ও `api-ssl` (`8729`) অথবা WireGuard IP-তে সীমাবদ্ধ `api` চালু করুন:
   ```routeros
   /user group add name=isp-api policy=read,write,api,test
   /user add name=api-billing group=isp-api password="STRONG_RANDOM_PASSWORD"
   /ip service set api address=10.99.0.1/32 disabled=no
   ```
4. Laravel-এর `routers` টেবিলে `host = 10.99.0.2` সেভ করুন।

---

## ৪. অটো বিলিং ও অটো-সাসপেন্ড Cron Job

VPS-এ `crontab -e` চালিয়ে যোগ করুন:
```cron
* * * * * cd /var/www/isp-api && php artisan schedule:run >> /dev/null 2>&1
```

Laravel-এর `routes/console.php`-তে রাখতে হবে:
1. **মাসের ১ তারিখে (সকাল ০৬:০০):** সক্রিয় গ্রাহকদের জন্য `invoices` টেবিলে মাসিক বিল তৈরি (`isp:generate-monthly-invoices`)।
2. **প্রতিদিন (সকাল ০৯:০০):** যাদের মেয়াদ ৩ দিন বা আজ শেষ হবে তাদের SMS রিমাইন্ডার পাঠানো (`isp:send-expiry-reminders`)।
3. **প্রতিদিন (রাত ১২:০৫):** মেয়াদ শেষ ও বকেয়া গ্রাহকদের MikroTik PPPoE secret `disabled=yes` করা (বা `expired` প্রোফাইলে সরানো) এবং `status = Suspended` আপডেট (`isp:auto-suspend-expired`)।
4. **বিল পরিশোধের সাথে সাথে (Webhook / Admin Collect):** `payments` সেভ → `invoices` `Paid` → MikroTik secret পুনরায় `disabled=no` + সেশন ড্রপ করে অটো-অ্যাক্টিভেট + কনফার্মেশন SMS।
5. **প্রতিদিন রাত ০৩:০০:** `mysqldump` করে এনক্রিপ্টেড অফসাইট ব্যাকআপ (Google Drive / S3 / Backblaze)।

---

## ৫. ফ্রন্টএন্ড কানেকশন (`index.html` ও `admin.html`)

ব্যাকএন্ড API লাইভ হয়ে গেলে (`https://api.yourdomain.com`):
1. `index.html`-কে নিজস্ব ডোমেইনে (`https://yourisp.com`) বা GitHub Pages-এ রাখুন।
2. `js/data.js`-এ `localStorage` কলের বদলে `fetch('https://api.yourdomain.com/api/v1/...')` অ্যাডাপ্টার বসিয়ে দিন।
3. `admin.html`-এ বর্তমান `js/auth.js`-এর ক্লায়েন্ট-সাইড লগইন বাদ দিয়ে `/api/v1/auth/login` (Laravel Sanctum টোকেন) চালু করুন।
