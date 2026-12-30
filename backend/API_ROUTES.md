# Laravel REST API Contract — ISP Manager Pro

Frontend (`index.html` ও `admin.html`) এই API-এর সাথে `JSON` মাধ্যমে যুক্ত হবে।

> **নিরাপত্তা নীতি:**
> - **পাবলিক ওয়েবসাইট (`index.html`)** লগইন ছাড়াই খোলা থাকবে, তবে পাবলিক API-তে **Rate Limit** (`throttle:30,1`) থাকবে এবং গ্রাহকের গোপন তথ্য (পূর্ণ মোবাইল, ঠিকানা, PPPoE পাসওয়ার্ড) কখনো ফেরত দেওয়া হবে না।
> - **অ্যাডমিন প্যানেল (`admin.html`)** সবসময় **Laravel Sanctum** টোকেন ও **RBAC (Role-Based Access Control)** দ্বারা সুরক্ষিত থাকবে।

---

## ১. পাবলিক এন্ডপয়েন্ট (No Login Required — `index.html`)

| Method | Route | কাজ | নিরাপত্তা / নোট |
|---|---|---|---|
| `GET` | `/api/v1/public/bootstrap` | ব্র্যান্ডিং নাম, ফোন, ঠিকানা, সক্রিয় প্যাকেজ ও OLT কভারেজ এরিয়া | শুধু পাবলিক তথ্য |
| `POST` | `/api/v1/public/bill-lookup` | গ্রাহকের বিল ও স্ট্যাটাস চেক | ইনপুট: `{ customer_code, mobile_last4 }` — শেষ ৪ ডিজিট না মিললে ৪04 দেবে |
| `POST` | `/api/v1/public/work-orders` | নতুন সংযোগের আবেদন জমা | `work_orders` টেবিলে `status = Pending` হিসেবে সেভ + SMS |
| `POST` | `/api/v1/public/complaints` | অভিযোগ / সাপোর্ট টিকিট তৈরি | `complaints` টেবিলে `status = Pending` হিসেবে সেভ |
| `POST` | `/api/v1/payments/bkash/callback` | bKash পেমেন্ট ভেরিফিকেশন Webhook | সার্ভার থেকে bKash Execute API যাচাইয়ের পর ইনভয়েস `Paid` ও রাউটার রিয়্যাক্টিভেট |

---

## ২. অথেন্টিকেশন (`admin.html`)

| Method | Route | কাজ |
|---|---|---|
| `POST` | `/api/v1/auth/login` | Email + Password যাচাই করে Sanctum token ও User Role ফেরত দেয় |
| `POST` | `/api/v1/auth/logout` | বর্তমান টোকেন বাতিল করে |
| `GET` | `/api/v1/auth/me` | লগইন করা ইউজারের প্রোফাইল ও পারমিশন |
| `POST` | `/api/v1/auth/change-password` | বর্তমান পাসওয়ার্ড যাচাই করে নতুন পাসওয়ার্ড সেট করে |

---

## ৩. সুরক্ষিত অ্যাডমিন এন্ডপয়েন্ট (`auth:sanctum`)

| মডিউল | Routes | অনুমোদিত Role |
|---|---|---|
| **ড্যাশবোর্ড** | `GET /api/v1/dashboard/summary` | `admin`, `billing_manager`, `viewer` |
| **গ্রাহক** | `GET/POST/PUT/DELETE /api/v1/customers` | `admin`, `billing_manager` |
| | `POST /api/v1/customers/{id}/suspend` / `reactivate` | `admin`, `billing_manager` |
| **প্যাকেজ** | `GET/POST/PUT/DELETE /api/v1/packages` | `admin` |
| **বিলিং ও পেমেন্ট** | `GET /api/v1/invoices`, `POST /api/v1/invoices/generate` | `admin`, `billing_manager` |
| | `POST /api/v1/payments` | `admin`, `billing_manager` |
| **আয় ও খরচ** | `GET/POST/DELETE /api/v1/incomes`, `/api/v1/expenses` | `admin`, `billing_manager` |
| **অভিযোগ** | `GET/POST/PUT /api/v1/complaints` | `admin`, `technician` |
| **ইনস্টলেশন** | `GET/POST/PUT /api/v1/work-orders` | `admin`, `technician` |
| **রাউটার ও OLT** | `GET/POST/PUT/DELETE /api/v1/routers`, `/api/v1/olts` | `admin` |
| **SMS** | `GET /api/v1/sms/logs`, `POST /api/v1/sms/send` | `admin`, `billing_manager` |
| **স্টক ও রিপোর্ট** | `/api/v1/inventory`, `/api/v1/reports/{type}` | `admin`, `billing_manager` |
| **সেটিংস ও ইউজার** | `/api/v1/settings`, `/api/v1/users`, `/api/v1/activity-logs` | `admin` |
