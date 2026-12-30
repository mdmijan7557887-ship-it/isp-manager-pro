-- ============================================================================
-- ISP Manager Pro (Surma Network BD) — Production MySQL 8 Schema
-- Directly mapped from js/data.js demo collections
-- Charset: utf8mb4 (full Bengali + emoji support)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS isp_manager_pro
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE isp_manager_pro;

-- 1. Organization & billing settings
CREATE TABLE settings (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  lang ENUM('bn', 'en') NOT NULL DEFAULT 'bn',
  isp_name VARCHAR(120) NOT NULL DEFAULT 'সুরমা নেটওয়ার্ক বিডি',
  phone VARCHAR(32) NOT NULL,
  address VARCHAR(255) NOT NULL,
  sms_provider VARCHAR(80) DEFAULT NULL,
  sms_sender_id VARCHAR(32) DEFAULT NULL,
  sms_api_key_encrypted TEXT DEFAULT NULL,
  sms_balance DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  auto_suspend_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  grace_days TINYINT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Admin / Staff users (Laravel Sanctum + RBAC)
CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(32) DEFAULT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'billing_manager', 'technician', 'viewer') NOT NULL DEFAULT 'viewer',
  status ENUM('Active', 'Disabled') NOT NULL DEFAULT 'Active',
  two_factor_secret TEXT DEFAULT NULL,
  last_login_at TIMESTAMP NULL DEFAULT NULL,
  remember_token VARCHAR(100) DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. MikroTik backbone routers (connect ONLY over private WireGuard/VPN IP)
CREATE TABLE routers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,               -- e.g. RTR-01
  name VARCHAR(120) NOT NULL,
  host VARCHAR(120) NOT NULL,                     -- VPN/private IP preferred
  api_port SMALLINT UNSIGNED NOT NULL DEFAULT 8729, -- 8729 = API-SSL
  use_ssl BOOLEAN NOT NULL DEFAULT TRUE,
  api_username VARCHAR(80) NOT NULL,
  api_password_encrypted TEXT NOT NULL,
  model VARCHAR(80) DEFAULT NULL,
  routeros_version VARCHAR(32) DEFAULT NULL,
  status ENUM('Online', 'Offline') NOT NULL DEFAULT 'Offline',
  cpu_pct TINYINT UNSIGNED NOT NULL DEFAULT 0,
  ram_used_mb INT UNSIGNED NOT NULL DEFAULT 0,
  ram_total_mb INT UNSIGNED NOT NULL DEFAULT 0,
  uptime VARCHAR(64) DEFAULT NULL,
  rx_mbps INT UNSIGNED NOT NULL DEFAULT 0,
  tx_mbps INT UNSIGNED NOT NULL DEFAULT 0,
  last_backup_at DATE DEFAULT NULL,
  last_seen_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. IP Pools per router
CREATE TABLE ip_pools (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,               -- e.g. PL-1
  router_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(80) NOT NULL,
  ip_range VARCHAR(80) NOT NULL,
  gateway VARCHAR(45) NOT NULL,
  total_ips INT UNSIGNED NOT NULL DEFAULT 0,
  used_ips INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pools_router FOREIGN KEY (router_id) REFERENCES routers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Broadband & Hotspot packages
CREATE TABLE packages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,               -- e.g. PKG-1
  name VARCHAR(120) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  download_mbps INT UNSIGNED NOT NULL,
  upload_mbps INT UNSIGNED NOT NULL,
  validity_days SMALLINT UNSIGNED NOT NULL DEFAULT 30,
  data_limit VARCHAR(40) NOT NULL DEFAULT 'Unlimited',
  compat ENUM('PPPoE', 'Hotspot', 'Both') NOT NULL DEFAULT 'PPPoE',
  mikrotik_profile VARCHAR(80) DEFAULT NULL,      -- matches RouterOS profile name
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. OLT / POP nodes
CREATE TABLE olts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  area VARCHAR(120) NOT NULL,
  location VARCHAR(255) DEFAULT NULL,
  brand VARCHAR(60) DEFAULT NULL,
  model VARCHAR(80) DEFAULT NULL,
  type VARCHAR(20) NOT NULL DEFAULT 'EPON',       -- EPON / GPON
  pon_total SMALLINT UNSIGNED NOT NULL DEFAULT 8,
  pon_up SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  onu_active INT UNSIGNED NOT NULL DEFAULT 0,
  uplink_via VARCHAR(160) DEFAULT NULL,
  core_info VARCHAR(160) DEFAULT NULL,
  temp_c VARCHAR(16) DEFAULT NULL,
  status ENUM('Online', 'Offline') NOT NULL DEFAULT 'Online',
  notes TEXT DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Customers (PPPoE & Hotspot subscribers)
CREATE TABLE customers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_code VARCHAR(32) NOT NULL UNIQUE,      -- e.g. ISP-1001
  name VARCHAR(120) NOT NULL,
  mobile VARCHAR(20) NOT NULL,
  address VARCHAR(255) NOT NULL,
  nid_number VARCHAR(40) DEFAULT NULL,
  install_date DATE DEFAULT NULL,
  conn_type ENUM('PPPoE', 'Hotspot') NOT NULL DEFAULT 'PPPoE',
  username VARCHAR(80) NOT NULL UNIQUE,
  router_password_encrypted TEXT NOT NULL,        -- PPPoE/Hotspot secret for RouterOS sync
  mac_address VARCHAR(32) DEFAULT NULL,
  ip_address VARCHAR(45) DEFAULT NULL,
  local_ip VARCHAR(45) DEFAULT NULL,
  router_id BIGINT UNSIGNED DEFAULT NULL,
  package_id BIGINT UNSIGNED NOT NULL,
  olt_id BIGINT UNSIGNED DEFAULT NULL,
  monthly_bill DECIMAL(10, 2) NOT NULL,
  billing_cycle_day TINYINT UNSIGNED NOT NULL DEFAULT 1,
  expire_date DATE NOT NULL,
  status ENUM('Active', 'Suspended', 'Disabled') NOT NULL DEFAULT 'Active',
  is_online BOOLEAN NOT NULL DEFAULT FALSE,
  session_limit TINYINT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_customers_mobile (mobile),
  INDEX idx_customers_status_expire (status, expire_date),
  CONSTRAINT fk_customers_router FOREIGN KEY (router_id) REFERENCES routers(id) ON DELETE SET NULL,
  CONSTRAINT fk_customers_package FOREIGN KEY (package_id) REFERENCES packages(id),
  CONSTRAINT fk_customers_olt FOREIGN KEY (olt_id) REFERENCES olts(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. ONU optical links
CREATE TABLE onus (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED DEFAULT NULL,
  olt_id BIGINT UNSIGNED NOT NULL,
  pon_port VARCHAR(32) NOT NULL,
  serial_mac VARCHAR(64) NOT NULL UNIQUE,
  rx_power VARCHAR(24) DEFAULT NULL,
  status ENUM('Online', 'Offline', 'LOS') NOT NULL DEFAULT 'Online',
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_onus_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  CONSTRAINT fk_onus_olt FOREIGN KEY (olt_id) REFERENCES olts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Monthly invoices
CREATE TABLE invoices (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invoice_code VARCHAR(40) NOT NULL UNIQUE,       -- e.g. INV-2026-001
  customer_id BIGINT UNSIGNED NOT NULL,
  billing_month CHAR(7) NOT NULL,                 -- YYYY-MM
  amount DECIMAL(10, 2) NOT NULL,
  prev_due DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  paid_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  status ENUM('Paid', 'Partial', 'Unpaid') NOT NULL DEFAULT 'Unpaid',
  due_date DATE NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_invoice_customer_month (customer_id, billing_month),
  INDEX idx_invoices_status_due (status, due_date),
  CONSTRAINT fk_invoices_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Payments (verified server-side / webhook)
CREATE TABLE payments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  payment_code VARCHAR(40) NOT NULL UNIQUE,       -- e.g. PAY-501
  invoice_id BIGINT UNSIGNED NOT NULL,
  customer_id BIGINT UNSIGNED NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  method ENUM('bKash', 'Nagad', 'Rocket', 'Bank', 'Cash', 'SSLCommerz') NOT NULL,
  trx_id VARCHAR(100) DEFAULT NULL,
  note VARCHAR(255) DEFAULT NULL,
  collected_by BIGINT UNSIGNED DEFAULT NULL,
  paid_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_payments_method_trx (method, trx_id),
  CONSTRAINT fk_payments_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  CONSTRAINT fk_payments_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  CONSTRAINT fk_payments_user FOREIGN KEY (collected_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Other incomes & 12-category expenses
CREATE TABLE incomes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  income_date DATE NOT NULL,
  category VARCHAR(80) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  created_by BIGINT UNSIGNED DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_incomes_date (income_date),
  CONSTRAINT fk_incomes_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE expenses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  expense_date DATE NOT NULL,
  category VARCHAR(80) NOT NULL,
  expense_type ENUM('operating', 'capital') NOT NULL DEFAULT 'operating',
  amount DECIMAL(10, 2) NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  receipt_path VARCHAR(255) DEFAULT NULL,
  created_by BIGINT UNSIGNED DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_expenses_date (expense_date),
  CONSTRAINT fk_expenses_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Hotspot vouchers
CREATE TABLE vouchers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  password VARCHAR(32) NOT NULL,
  package_id BIGINT UNSIGNED NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  status ENUM('Unused', 'Used', 'Expired') NOT NULL DEFAULT 'Unused',
  used_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_vouchers_package FOREIGN KEY (package_id) REFERENCES packages(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Support complaints / tickets (accepts submissions from index.html)
CREATE TABLE complaints (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ticket_code VARCHAR(32) NOT NULL UNIQUE,        -- e.g. CMP-301
  customer_id BIGINT UNSIGNED DEFAULT NULL,
  contact_query VARCHAR(120) DEFAULT NULL,        -- raw ID/mobile from public form
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  solution TEXT DEFAULT NULL,
  assigned_to BIGINT UNSIGNED DEFAULT NULL,
  status ENUM('Pending', 'Processing', 'Resolved') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_complaints_status (status),
  CONSTRAINT fk_complaints_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  CONSTRAINT fk_complaints_tech FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. New connection requests & technician work orders (from index.html)
CREATE TABLE work_orders (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_code VARCHAR(32) NOT NULL UNIQUE,         -- e.g. WO-401
  order_type ENUM('New Connection', 'Repair', 'Shifting') NOT NULL DEFAULT 'New Connection',
  applicant_name VARCHAR(120) NOT NULL,
  mobile VARCHAR(20) NOT NULL,
  address VARCHAR(255) NOT NULL,
  package_id BIGINT UNSIGNED DEFAULT NULL,
  assigned_to BIGINT UNSIGNED DEFAULT NULL,
  scheduled_date DATE DEFAULT NULL,
  cable_meters INT UNSIGNED NOT NULL DEFAULT 0,
  equipment_note VARCHAR(160) DEFAULT NULL,
  cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  status ENUM('Pending', 'Scheduled', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_work_orders_status (status),
  CONSTRAINT fk_wo_package FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE SET NULL,
  CONSTRAINT fk_wo_tech FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Inventory stock
CREATE TABLE inventory_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  qty INT NOT NULL DEFAULT 0,
  unit_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. SMS, Network, Expiry, Activity & Backup Logs
CREATE TABLE sms_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED DEFAULT NULL,
  recipient VARCHAR(20) NOT NULL,
  recipient_name VARCHAR(120) DEFAULT NULL,
  sms_type VARCHAR(60) NOT NULL,
  message TEXT NOT NULL,
  gateway_response VARCHAR(255) DEFAULT NULL,
  status ENUM('Queued', 'Delivered', 'Failed') NOT NULL DEFAULT 'Queued',
  sent_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sms_status (status),
  CONSTRAINT fk_sms_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE expiry_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NOT NULL,
  action ENUM('Remind', 'AutoSuspend', 'ManualSuspend', 'Reactivate') NOT NULL,
  reason VARCHAR(255) DEFAULT NULL,
  performed_by BIGINT UNSIGNED DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_exp_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  CONSTRAINT fk_exp_user FOREIGN KEY (performed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE activity_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED DEFAULT NULL,
  action VARCHAR(120) NOT NULL,
  target_type VARCHAR(60) DEFAULT NULL,
  target_id VARCHAR(60) DEFAULT NULL,
  meta JSON DEFAULT NULL,
  ip_address VARCHAR(45) DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_activity_created (created_at),
  CONSTRAINT fk_activity_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
