/* Shared data layer for Surma Network BD — ISP Manager Pro
 * Uses the exact seed data & localStorage key from the uploaded demo.
 * Both index.html (public website & portal) and admin.html (21-module panel)
 * read/write the same localStorage store so changes sync automatically.
 */
(function (global) {
  'use strict';
    const KEY = 'isp_pro_full_demo_v2';
    const pad = n => String(n).padStart(2, '0');
    const day = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };
    const ym = (offM = 0) => { const d = new Date(); d.setMonth(d.getMonth() + offM); return `${d.getFullYear()}-${pad(d.getMonth()+1)}`; };
    const nowTS = () => { const d = new Date(); return `${day(0)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
    const daysTo = (ds) => Math.round((new Date(ds + 'T00:00:00') - new Date(day(0) + 'T00:00:00')) / 86400000);
    const addDays = (ds, n) => { const d = new Date((ds || day(0)) + 'T00:00:00'); d.setDate(d.getDate() + Number(n || 30)); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };

    const EXP_CATS = [
      ['Bandwidth Bill', 'ব্যান্ডউইথ বিল', 'operating'],
      ['Electricity Bill', 'বিদ্যুৎ বিল', 'operating'],
      ['Cable Purchase', 'ক্যাবল ক্রয়', 'capital'],
      ['Fiber Cable', 'ফাইবার ক্যাবল', 'capital'],
      ['Router Purchase', 'রাউটার ক্রয়', 'capital'],
      ['OLT / Switch Purchase', 'OLT / সুইচ ক্রয়', 'capital'],
      ['Equipment Repair', 'যন্ত্রপাতি মেরামত', 'operating'],
      ['Employee Salary', 'কর্মচারী বেতন', 'operating'],
      ['Office Rent', 'অফিস ভাড়া', 'operating'],
      ['Transport Cost', 'যাতায়াত খরচ', 'operating'],
      ['Maintenance Cost', 'রক্ষণাবেক্ষণ খরচ', 'operating'],
      ['Other Expenses', 'অন্যান্য খরচ', 'operating']
    ];
    const INC_CATS = [
      ['Monthly Internet Bill', 'মাসিক ইন্টারনেট বিল'],
      ['New Connection Fee', 'নতুন সংযোগ ফি'],
      ['Installation Charge', 'ইনস্টলেশন চার্জ'],
      ['Router Sale', 'রাউটার বিক্রি'],
      ['Cable Charge', 'ক্যাবল চার্জ'],
      ['Other Income', 'অন্যান্য আয়']
    ];

    function seed() {
      const m = ym(0), pm = ym(-1);
      return {
        settings: {
          lang: 'bn', ispName: 'সুরমা নেটওয়ার্ক বিডি', phone: '01711-223344', address: 'কলেজ রোড, সদর, বাংলাদেশ',
          pinEnabled: false, pinCode: '1234', twoFA: false, apiBaseUrl: 'https://api.yourdomain.com/api/v1',
          smsProvider: 'BulkSMSBD / GreenWeb', senderId: 'SURMANET', smsApiKey: '••••••••4F9A', smsBalance: 482.5,
          dbSecurity: 'HTTPS + Encrypted Credentials + RBAC + Sanctum Token'
        },
        roles: [
          { name: 'মিজানুর রহমান', email: 'admin@surmanet.bd', role: 'Admin', status: 'Active', lastLogin: nowTS() },
          { name: 'রাশেদুল ইসলাম', email: 'billing@surmanet.bd', role: 'Billing Manager', status: 'Active', lastLogin: day(0) + ' 09:15' },
          { name: 'তানভীর আহমেদ', email: 'tech@surmanet.bd', role: 'Technician', status: 'Active', lastLogin: day(-1) + ' 18:20' },
          { name: 'সোহেল রানা', email: 'collector@surmanet.bd', role: 'Bill Collector', status: 'Active', lastLogin: day(0) + ' 10:02' }
        ],
        routers: [
          { id: 'RTR-01', name: 'Core-CCR1009-Main', ip: '103.145.22.10', port: 8728, ssl: false, user: 'api-billing', model: 'CCR1009-7G-1C-1S+', ros: '7.15.2', status: 'Online', cpu: 24, ramUsed: 620, ramTot: 2048, uptime: '18d 06h 42m', rx: 412, tx: 186, backup: day(-2), ifaces: [{n:'ether1-WAN',rx:'412M',tx:'186M',s:'up'},{n:'sfp1-OLT',rx:'164M',tx:'382M',s:'up'},{n:'ether2-Hotspot',rx:'22M',tx:'31M',s:'up'}] },
          { id: 'RTR-02', name: 'Branch-RB4011-Bazar', ip: '103.145.22.14', port: 8729, ssl: true, user: 'api-admin', model: 'RB4011iGS+', ros: '7.14.3', status: 'Online', cpu: 38, ramUsed: 410, ramTot: 1024, uptime: '9d 14h 11m', rx: 198, tx: 94, backup: day(-5), ifaces: [{n:'ether1-Uplink',rx:'198M',tx:'94M',s:'up'},{n:'ether3-PPPoE',rx:'72M',tx:'162M',s:'up'}] },
          { id: 'RTR-03', name: 'POP-hEX-North', ip: '10.20.30.5', port: 8728, ssl: false, user: 'api-pop', model: 'RB750Gr3 (hEX)', ros: '6.49.13', status: 'Offline', cpu: 0, ramUsed: 0, ramTot: 256, uptime: '0m', rx: 0, tx: 0, backup: day(-12), ifaces: [{n:'ether1-WAN',rx:'0M',tx:'0M',s:'down'}] }
        ],
        packages: [
          { id: 'PKG-1', name: 'Starter 10 Mbps', price: 500, down: 10, up: 10, days: 30, limit: 'Unlimited', compat: 'PPPoE', status: 'Active' },
          { id: 'PKG-2', name: 'Home 20 Mbps', price: 800, down: 20, up: 20, days: 30, limit: 'Unlimited', compat: 'PPPoE', status: 'Active' },
          { id: 'PKG-3', name: 'Family 30 Mbps', price: 1000, down: 30, up: 25, days: 30, limit: 'Unlimited', compat: 'PPPoE', status: 'Active' },
          { id: 'PKG-4', name: 'Business 50 Mbps', price: 1800, down: 50, up: 50, days: 30, limit: 'Unlimited', compat: 'Both', status: 'Active' },
          { id: 'PKG-5', name: 'Hotspot Daily 5M', price: 30, down: 5, up: 3, days: 1, limit: '3 GB', compat: 'Hotspot', status: 'Active' },
          { id: 'PKG-6', name: 'Hotspot Monthly 8M', price: 350, down: 8, up: 5, days: 30, limit: '120 GB', compat: 'Hotspot', status: 'Active' }
        ],
        pools: [
          { id: 'PL-1', name: 'pool-pppoe-main', range: '10.10.10.2-10.10.11.254', gw: '10.10.10.1', routerId: 'RTR-01', used: 118, total: 508 },
          { id: 'PL-2', name: 'pool-pppoe-bazar', range: '10.10.20.2-10.10.20.254', gw: '10.10.20.1', routerId: 'RTR-02', used: 64, total: 253 },
          { id: 'PL-3', name: 'pool-hotspot-wifi', range: '172.16.10.2-172.16.10.254', gw: '172.16.10.1', routerId: 'RTR-01', used: 39, total: 253 }
        ],
        customers: [
          { id: 'ISP-1001', name: 'কামরুল হাসান', mobile: '01712345601', address: 'হাউজ ১২, কলেজ রোড', installDate: '2025-06-12', type: 'PPPoE', username: 'kamrul_1001', password: 'pw@1001', mac: 'C8:3A:35:11:A2:01', ip: '10.10.10.12', localIp: '10.10.10.1', routerId: 'RTR-01', packageId: 'PKG-2', bill: 800, cycle: 1, expire: day(18), status: 'Active', online: true, uptime: '3d 11h', sessLimit: 1, notes: 'নিয়মিত গ্রাহক', photo: '' },
          { id: 'ISP-1002', name: 'নাজমুল হক', mobile: '01819334455', address: 'বাজার রোড, ২য় তলা', installDate: '2025-08-05', type: 'PPPoE', username: 'nazmul_1002', password: 'pw@1002', mac: 'D4:6E:0E:22:B4:19', ip: '10.10.10.18', localIp: '10.10.10.1', routerId: 'RTR-01', packageId: 'PKG-3', bill: 1000, cycle: 1, expire: day(0), status: 'Active', online: true, uptime: '1d 04h', sessLimit: 1, notes: 'আজ মেয়াদ শেষ', photo: '' },
          { id: 'ISP-1003', name: 'ফারজানা আক্তার', mobile: '01911223388', address: 'পূর্বপাড়া, স্কুল লেন', installDate: '2026-01-14', type: 'PPPoE', username: 'farzana_1003', password: 'pw@1003', mac: 'A0:F3:C1:88:12:40', ip: '10.10.20.11', localIp: '10.10.20.1', routerId: 'RTR-02', packageId: 'PKG-1', bill: 500, cycle: 5, expire: day(3), status: 'Active', online: false, uptime: '—', sessLimit: 1, notes: '৩ দিন আগে SMS দিতে হবে', photo: '' },
          { id: 'ISP-1004', name: 'মোস্তফা কামাল ট্রেডার্স', mobile: '01755667788', address: 'মেইন মার্কেট, দোকান ৯', installDate: '2024-11-20', type: 'PPPoE', username: 'mostafa_biz', password: 'pw@1004', mac: '50:C7:BF:7A:91:CC', ip: '10.10.10.25', localIp: '10.10.10.1', routerId: 'RTR-01', packageId: 'PKG-4', bill: 1800, cycle: 1, expire: day(6), status: 'Active', online: true, uptime: '6d 09h', sessLimit: 1, notes: 'কর্পোরেট গ্রাহক', photo: '' },
          { id: 'ISP-1005', name: 'রফিকুল ইসলাম', mobile: '01677889900', address: 'উত্তরপাড়া, মসজিদ গলি', installDate: '2025-03-09', type: 'PPPoE', username: 'rafiq_1005', password: 'pw@1005', mac: 'E8:DE:27:44:50:10', ip: '10.10.10.33', localIp: '10.10.10.1', routerId: 'RTR-03', packageId: 'PKG-2', bill: 800, cycle: 1, expire: day(-4), status: 'Suspended', online: false, uptime: '—', sessLimit: 1, notes: 'বকেয়ার কারণে সাসপেন্ড', photo: '' },
          { id: 'ISP-1006', name: 'সাব্বির আহমেদ', mobile: '01799001122', address: 'স্টেশন রোড, বাসা ৪', installDate: '2026-03-01', type: 'Hotspot', username: 'hs_sabbir', password: 'hs7788', mac: '3C:52:A1:19:4E:90', ip: '172.16.10.14', localIp: '172.16.10.1', routerId: 'RTR-01', packageId: 'PKG-6', bill: 350, cycle: 1, expire: day(12), status: 'Active', online: true, uptime: '02h 31m', sessLimit: 2, notes: 'MAC Binding চালু', photo: '' },
          { id: 'ISP-1007', name: 'আরিফুল ইসলাম', mobile: '01521445566', address: 'ছাত্রাবাস ব্লক-B', installDate: day(-1), type: 'Hotspot', username: 'hs_ariful', password: 'hs4411', mac: '74:DA:38:61:7B:21', ip: '172.16.10.22', localIp: '172.16.10.1', routerId: 'RTR-01', packageId: 'PKG-6', bill: 350, cycle: 1, expire: day(29), status: 'Active', online: true, uptime: '00h 48m', sessLimit: 1, notes: 'নতুন নিবন্ধন', photo: '' },
          { id: 'ISP-1008', name: 'মাহমুদা খাতুন', mobile: '01733112200', address: 'দক্ষিণ পাড়া, বাড়ি ১৯', installDate: '2025-10-10', type: 'PPPoE', username: 'mahmuda_1008', password: 'pw@1008', mac: '18:D6:C7:31:09:FA', ip: '10.10.20.41', localIp: '10.10.20.1', routerId: 'RTR-02', packageId: 'PKG-2', bill: 800, cycle: 10, expire: day(-18), status: 'Disabled', online: false, uptime: '—', sessLimit: 1, notes: 'বাসা পরিবর্তন', photo: '' },
          { id: 'ISP-1009', name: 'জাহিদুল করিম', mobile: '01844556622', address: 'আবাসিক এলাকা, প্লট ৭', installDate: day(-2), type: 'PPPoE', username: 'jahid_1009', password: 'pw@1009', mac: 'F4:F2:6D:91:3C:08', ip: '10.10.10.45', localIp: '10.10.10.1', routerId: 'RTR-01', packageId: 'PKG-3', bill: 1000, cycle: 1, expire: day(28), status: 'Active', online: true, uptime: '1d 19h', sessLimit: 1, notes: 'নতুন সংযোগ', photo: '' }
        ],
        invoices: [
          { id: 'INV-2026-001', custId: 'ISP-1001', month: m, amount: 800, prevDue: 0, paid: 800, status: 'Paid', dueDate: `${m}-07` },
          { id: 'INV-2026-002', custId: 'ISP-1002', month: m, amount: 1000, prevDue: 0, paid: 400, status: 'Partial', dueDate: day(0) },
          { id: 'INV-2026-003', custId: 'ISP-1003', month: m, amount: 500, prevDue: 0, paid: 0, status: 'Unpaid', dueDate: day(3) },
          { id: 'INV-2026-004', custId: 'ISP-1004', month: m, amount: 1800, prevDue: 0, paid: 1800, status: 'Paid', dueDate: `${m}-07` },
          { id: 'INV-2026-005', custId: 'ISP-1005', month: m, amount: 800, prevDue: 800, paid: 0, status: 'Unpaid', dueDate: day(-4) },
          { id: 'INV-2026-006', custId: 'ISP-1006', month: m, amount: 350, prevDue: 0, paid: 350, status: 'Paid', dueDate: `${m}-10` },
          { id: 'INV-2026-007', custId: 'ISP-1007', month: m, amount: 350, prevDue: 0, paid: 350, status: 'Paid', dueDate: day(-1) },
          { id: 'INV-2026-008', custId: 'ISP-1009', month: m, amount: 1000, prevDue: 0, paid: 1000, status: 'Paid', dueDate: day(-2) },
          { id: 'INV-PREV-001', custId: 'ISP-1001', month: pm, amount: 800, prevDue: 0, paid: 800, status: 'Paid', dueDate: `${pm}-07` }
        ],
        payments: [
          { id: 'PAY-501', invId: 'INV-2026-001', custId: 'ISP-1001', amount: 800, method: 'bKash', date: day(-6), note: 'TrxID: BK89A12' },
          { id: 'PAY-502', invId: 'INV-2026-004', custId: 'ISP-1004', amount: 1800, method: 'Bank', date: day(-4), note: 'City Bank' },
          { id: 'PAY-503', invId: 'INV-2026-002', custId: 'ISP-1002', amount: 400, method: 'Cash', date: day(0), note: 'আংশিক পেমেন্ট' },
          { id: 'PAY-504', invId: 'INV-2026-006', custId: 'ISP-1006', amount: 350, method: 'Nagad', date: day(-3), note: 'TrxID: NG44921' },
          { id: 'PAY-505', invId: 'INV-2026-007', custId: 'ISP-1007', amount: 350, method: 'Cash', date: day(0), note: 'Hotspot বিল' },
          { id: 'PAY-506', invId: 'INV-2026-008', custId: 'ISP-1009', amount: 1000, method: 'bKash', date: day(-2), note: 'নতুন সংযোগ' },
          { id: 'PAY-500', invId: 'INV-PREV-001', custId: 'ISP-1001', amount: 800, method: 'Cash', date: `${pm}-05`, note: 'গত মাসের বিল' }
        ],
        incomes: [
          { id: 'INC-1', date: day(-2), cat: 'New Connection Fee', amount: 1500, desc: 'জাহিদুল করিম নতুন সংযোগ ফি' },
          { id: 'INC-2', date: day(-1), cat: 'Router Sale', amount: 1950, desc: 'TP-Link Archer C54 বিক্রি' },
          { id: 'INC-3', date: day(0), cat: 'Installation Charge', amount: 600, desc: 'ক্যাবল ও ইনস্টলেশন' },
          { id: 'INC-0', date: `${pm}-12`, cat: 'New Connection Fee', amount: 2200, desc: 'গত মাসের সংযোগ ফি' }
        ],
        expenses: [
          { id: 'EXP-1', date: day(-5), cat: 'Bandwidth Bill', amount: 1200, desc: 'আপস্ট্রিম IIG বিল', receipt: '' },
          { id: 'EXP-2', date: day(-3), cat: 'Electricity Bill', amount: 450, desc: 'POP বিদ্যুৎ বিল', receipt: '' },
          { id: 'EXP-3', date: day(-1), cat: 'Fiber Cable', amount: 1100, desc: '২ কোর ড্রপ ফাইবার ৩০০ মিটার', receipt: '' },
          { id: 'EXP-4', date: day(0), cat: 'Transport Cost', amount: 180, desc: 'টেকনিশিয়ান যাতায়াত', receipt: '' },
          { id: 'EXP-5', date: day(-8), cat: 'Router Purchase', amount: 1650, desc: 'স্টকের জন্য ONU/রাউটার', receipt: '' },
          { id: 'EXP-0', date: `${pm}-15`, cat: 'Bandwidth Bill', amount: 1800, desc: 'গত মাসের ব্যান্ডউইথ', receipt: '' }
        ],
        vouchers: [
          { code: 'SN-4821', pass: '7741', pkgId: 'PKG-5', price: 30, status: 'Unused' },
          { code: 'SN-9134', pass: '2208', pkgId: 'PKG-5', price: 30, status: 'Used' },
          { code: 'SN-6602', pass: '5190', pkgId: 'PKG-6', price: 350, status: 'Unused' }
        ],
        remote: [
          { id: 'CPE-1', custId: 'ISP-1001', brand: 'TP-Link EC220-G5', proto: 'App Bridge (WSS)', gw: '192.168.0.1', ssid: 'Kamrul_Home_5G', pass: 'kamrul@2026', channel: 'Auto', security: 'WPA2-PSK', wanType: 'PPPoE', pppoeUser: 'kamrul_1001', pppoePass: 'pw@1001', dns1: '8.8.8.8', dns2: '1.1.1.1', adminUser: 'admin', adminPass: 'admin1234', sig: -18.4, fw: '1.10.0', devices: ['Galaxy A54','HP Laptop','Smart TV','Redmi Note 12'], blockedDevices: [], status: 'Online' },
          { id: 'CPE-2', custId: 'ISP-1004', brand: 'MikroTik hAP ac2', proto: 'App Bridge (WSS)', gw: '192.168.88.1', ssid: 'Mostafa_Traders', pass: 'biz#9988', channel: '6', security: 'WPA2-PSK', wanType: 'PPPoE', pppoeUser: 'mostafa_biz', pppoePass: 'pw@1004', dns1: '1.1.1.1', dns2: '8.8.4.4', adminUser: 'admin', adminPass: 'bizAdmin99', sig: -16.9, fw: '7.14.3', devices: ['POS','Office PC-1','Office PC-2','iPhone 15','CCTV DVR'], blockedDevices: [], status: 'Online' },
          { id: 'CPE-3', custId: 'ISP-1003', brand: 'Tenda AC6', proto: 'App Bridge (WSS)', gw: '192.168.0.1', ssid: 'Farzana_WiFi', pass: 'home12345', channel: '11', security: 'WPA2-PSK', wanType: 'PPPoE', pppoeUser: 'farzana_1003', pppoePass: 'pw@1003', dns1: '8.8.8.8', dns2: '8.8.4.4', adminUser: 'admin', adminPass: 'tenda123', sig: -27.8, fw: '15.03.06', devices: ['Samsung A14','Laptop'], blockedDevices: [], status: 'Online' }
        ],
        bridgeSessions: [],
        bridgeAudit: [
          { time: day(-1) + ' 16:40', user: 'Admin', custName: 'কামরুল হাসান', code: '492817', action: 'Wi-Fi Password', detail: 'App Bridge সেশনের মাধ্যমে পাসওয়ার্ড আপডেট (সমাপ্ত)' }
        ],
        smsLogs: [
          { to: '01712345601', name: 'কামরুল হাসান', type: 'Payment Confirmation', msg: 'আপনার ৳800 বিল পরিশোধিত হয়েছে। ধন্যবাদ।', status: 'Delivered', date: day(-6) },
          { to: '01819334455', name: 'নাজমুল হক', type: 'Expiry Reminder', msg: 'আজ আপনার মেয়াদ শেষ হবে। বকেয়া ৳600।', status: 'Delivered', date: day(0) },
          { to: '01677889900', name: 'রফিকুল ইসলাম', type: 'Connection Suspended', msg: 'বকেয়ার কারণে সংযোগ বন্ধ করা হয়েছে।', status: 'Delivered', date: day(-4) }
        ],
        complaints: [
          { id: 'CMP-301', custId: 'ISP-1002', cat: 'Slow Speed', date: day(0), tech: 'তানভীর আহমেদ', status: 'Processing', desc: 'রাতে ইউটিউব বাফারিং', sol: 'লাইন সিগন্যাল চেক চলছে' },
          { id: 'CMP-302', custId: 'ISP-1003', cat: 'No Internet / LOS', date: day(-1), tech: 'তানভীর আহমেদ', status: 'Pending', desc: 'ONU লাল লাইট জ্বলছে', sol: '' },
          { id: 'CMP-303', custId: 'ISP-1001', cat: 'Wi-Fi Setup', date: day(-5), tech: 'সোহেল রানা', status: 'Resolved', desc: 'পাসওয়ার্ড পরিবর্তন', sol: 'রিমোট থেকে আপডেট করা হয়েছে' }
        ],
        workOrders: [
          { id: 'WO-401', type: 'New Connection', name: 'জাহিদুল করিম', mobile: '01844556622', addr: 'আবাসিক এলাকা, প্লট ৭', tech: 'তানভীর আহমেদ', date: day(-2), cable: 85, router: 'TP-Link C54 + ONU', cost: 1500, status: 'Completed' },
          { id: 'WO-402', type: 'New Connection', name: 'শহীদুল ইসলাম', mobile: '01766554433', addr: 'নতুন বাজার, ৩য় গলি', tech: 'তানভীর আহমেদ', date: day(1), cable: 120, router: 'নিজস্ব রাউটার', cost: 1200, status: 'Scheduled' },
          { id: 'WO-403', type: 'Repair Work Order', name: 'ফারজানা আক্তার', mobile: '01911223388', addr: 'পূর্বপাড়া, স্কুল লেন', tech: 'সোহেল রানা', date: day(0), cable: 20, router: 'প্যাচ কর্ড রিপ্লেস', cost: 0, status: 'In Progress' }
        ],
        netLogs: [
          { sev: 'danger', title: 'POP-hEX-North (RTR-03) Disconnected', detail: 'Ping timeout — fiber uplink check required', time: day(0) + ' 08:42' },
          { sev: 'warning', title: 'Optical Signal Low (-27.8 dBm)', detail: 'Farzana_WiFi (ISP-1003) attenuation alert', time: day(-1) + ' 21:10' },
          { sev: 'success', title: 'Core-CCR1009-Main Backup OK', detail: 'Config saved (142 KB)', time: day(-2) + ' 03:00' }
        ],
        expHistory: [
          { custId: 'ISP-1005', action: 'Auto-Suspended', reason: 'মেয়াদোত্তীর্ণ ও বকেয়া ৳1600', date: day(-4) },
          { custId: 'ISP-1001', action: 'Renewed', reason: 'পেমেন্ট ৳800 → ৩০ দিন বৃদ্ধি', date: day(-6) }
        ],
        backups: [
          { label: 'Auto Daily Snapshot', size: '42 KB', type: 'Auto', date: day(0) + ' 03:00' },
          { label: 'Manual Local Backup', size: '40 KB', type: 'Local', date: day(-2) + ' 11:20' }
        ],
        activity: [
          { user: 'Admin', action: 'App Loaded', detail: 'সম্পূর্ণ ২০ মডিউল সক্রিয়', time: nowTS() },
          { user: 'Admin', action: 'Payment', detail: 'নাজমুল হক (ISP-1002) — ৳400 আংশিক', time: day(0) + ' 09:40' },
          { user: 'Cron', action: 'SMS Reminder', detail: 'নাজমুল হককে আজ মেয়াদ শেষ SMS', time: day(0) + ' 08:00' }
        ],
        inventory: [
          { id: 'ST-1', name: 'TP-Link Archer C54 Router', qty: 6, price: 1650 },
          { id: 'ST-2', name: 'XPON Single-Port ONU', qty: 14, price: 950 },
          { id: 'ST-3', name: '2-Core Drop Fiber (m)', qty: 1200, price: 4 },
          { id: 'ST-4', name: 'Cat6 UTP Cable (m)', qty: 450, price: 18 }
        ],
        oltStatus: [
          { name: 'Core-OLT-EPON-8P', status: 'Online', ponUp: '7/8', temp: '41°C' },
          { name: 'Core-Switch-CRS328', status: 'Online', ponUp: '22/24', temp: '38°C' }
        ]
      };
    }

    function load() { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch(e){} return seed(); }
    let S = load();
    function ensureBridgeState() {
      if (!Array.isArray(S.bridgeSessions)) S.bridgeSessions = [];
      if (!Array.isArray(S.bridgeAudit)) S.bridgeAudit = [];
      if (!Array.isArray(S.remote)) S.remote = [];
      S.remote.forEach((r, idx) => {
        if (!r.gw) r.gw = idx === 1 ? '192.168.88.1' : '192.168.0.1';
        if (!r.channel) r.channel = 'Auto';
        if (!r.security) r.security = 'WPA2-PSK';
        if (!r.wanType) r.wanType = 'PPPoE';
        const c = (S.customers || []).find(x => x.id === r.custId);
        if (!r.pppoeUser) r.pppoeUser = c?.username || 'user_pppoe';
        if (!r.pppoePass) r.pppoePass = c?.password || 'pw@1234';
        if (!r.dns1) r.dns1 = '8.8.8.8';
        if (!r.dns2) r.dns2 = '1.1.1.1';
        if (!r.adminUser) r.adminUser = 'admin';
        if (!r.adminPass) r.adminPass = 'admin1234';
        if (!Array.isArray(r.blockedDevices)) r.blockedDevices = [];
        if (!Array.isArray(r.devices)) r.devices = [];
      });
    }
    ensureBridgeState();
    function ensureOltState() {
      const splitBrandModel = (raw) => {
        const parts = String(raw || '').trim().split(/\s+/);
        if (parts.length >= 2) return { brand: parts[0], model: parts.slice(1).join(' ') };
        return { brand: parts[0] || 'VSOL', model: '' };
      };
      if (!Array.isArray(S.olts) || !S.olts.length) {
        S.olts = [
          {
            id: 'OLT-01',
            name: 'Sadar-OLT-EPON-8P',
            brand: 'VSOL',
            model: 'V1600D8',
            type: 'EPON',
            area: 'সদর বাজার',
            location: 'বাজার রোড মেইন পপ, ২য় তলা',
            ip: '10.10.1.10',
            uplinkPort: 'XGE0/1 (10G SFP+)',
            layerNumber: 1,
            ponUp: 7,
            ponTotal: 8,
            onuActive: 142,
            temp: '41°C',
            status: 'Online',
            coreInfo: '12-Core ODF (C1-2 Uplink, C3-6 Dist)',
            uplinkFrom: 'Core-CCR1009-Main',
            uplinkVia: 'মেইন রোড আন্ডারগ্রাউন্ড ডাক্ট',
            notes: 'প্রধান ডিস্ট্রিবিউশন পপ (UPS ব্যাকআপ ৮ ঘন্টা)'
          },
          {
            id: 'OLT-02',
            name: 'College-OLT-GPON-8P',
            brand: 'C-DATA',
            model: 'FD1608S',
            type: 'GPON',
            area: 'কলেজ রোড',
            location: 'কলেজ মোড় টাওয়ার রুম, ৩য় তলা',
            ip: '10.10.1.11',
            uplinkPort: 'GE0/1 (1G/10G SFP)',
            layerNumber: 2,
            ponUp: 6,
            ponTotal: 8,
            onuActive: 118,
            temp: '43°C',
            status: 'Online',
            coreInfo: '6-Core Fiber (C1-2 Main, C3-4 Ring)',
            uplinkFrom: 'Sadar-OLT-EPON-8P',
            uplinkVia: 'কলেজ রোড পোল লাইন, মসজিদ মোড়',
            notes: 'ছাত্রাবাস ও কলেজ এলাকা কাভার করে'
          },
          {
            id: 'OLT-03',
            name: 'Station-OLT-EPON-4P',
            brand: 'BDCOM',
            model: 'P3604',
            type: 'EPON',
            area: 'স্টেশন রোড',
            location: 'রেল স্টেশন সংলগ্ন মার্কেট, দোকান-৫',
            ip: '10.10.1.12',
            uplinkPort: 'GE0/2 (SFP)',
            layerNumber: 2,
            ponUp: 3,
            ponTotal: 4,
            onuActive: 64,
            temp: '46°C',
            status: 'Online',
            coreInfo: '4-Core Drop/Armored (C1-2 Main)',
            uplinkFrom: 'Sadar-OLT-EPON-8P',
            uplinkVia: 'বাস টার্মিনাল হয়ে স্টেশন রোড',
            notes: 'বাইপাস রিং ব্যাকআপ চালু'
          },
          {
            id: 'OLT-04',
            name: 'North-OLT-GPON-4P',
            brand: 'Huawei',
            model: 'MA5608T',
            type: 'GPON',
            area: 'উত্তরপাড়া',
            location: 'উত্তরপাড়া বাজার পপ, ২য় তলা',
            ip: '10.10.1.13',
            uplinkPort: 'GE0/1 (SFP)',
            layerNumber: 3,
            ponUp: 0,
            ponTotal: 4,
            onuActive: 0,
            temp: '—',
            status: 'Offline',
            coreInfo: '4-Core Armored (C1-2 Uplink)',
            uplinkFrom: 'College-OLT-GPON-8P',
            uplinkVia: 'উত্তরপাড়া পোল লাইন',
            notes: 'আপলিংক ফাইবার কাট — জরুরি টিম পাঠানো হয়েছে'
          }
        ];
      } else {
        // Auto-migrate legacy OLT records saved in localStorage
        S.olts.forEach((o, i) => {
          if (!o.model) {
            const sp = splitBrandModel(o.brand);
            o.brand = sp.brand;
            o.model = sp.model || (o.type === 'GPON' ? 'FD1608S' : 'V1600D8');
          }
          if (!o.uplinkPort) o.uplinkPort = i === 0 ? 'XGE0/1 (10G SFP+)' : 'GE0/1 (SFP)';
          if (!o.layerNumber) o.layerNumber = i === 0 ? 1 : (i <= 2 ? 2 : 3);
          if (!o.status) o.status = 'Online';
          if (!o.ponTotal) o.ponTotal = 4;
          if (o.ponUp === undefined) o.ponUp = o.status === 'Online' ? Math.max(1, o.ponTotal - 1) : 0;
        });
      }

      if (!Array.isArray(S.ponPorts) || !S.ponPorts.length) {
        const makePorts = (oltId, total, upCount, baseTx, prefix, splitters) => {
          const arr = [];
          for (let p = 1; p <= total; p++) {
            const isUp = p <= upCount;
            const status = !isUp ? (p === upCount + 1 && upCount > 0 ? 'LOS' : 'Down') : (p === 3 && oltId === 'OLT-01' ? 'Degraded' : 'Up');
            arr.push({
              id: `${oltId}-PON${p}`,
              oltId,
              portName: `PON-${p} (${prefix}0/${p})`,
              linkStatus: status,
              txPower: isUp ? `+${(baseTx - (p % 3) * 0.2).toFixed(1)} dBm` : '—',
              rxPower: isUp ? `-${(17.2 + p * 0.7 + (status === 'Degraded' ? 6.5 : 0)).toFixed(1)} dBm` : 'LOS',
              splitter: splitters[(p - 1) % splitters.length],
              distance: `${(0.6 + p * 0.35).toFixed(2)} km`,
              maxOnu: prefix === 'GPON' ? 128 : 64
            });
          }
          return arr;
        };
        S.ponPorts = [
          ...makePorts('OLT-01', 8, 7, 6.4, 'EPON', [
            'PLC 1:8 • বাজার মোড় TJ-01',
            'PLC 1:8 • মেইন রোড TJ-02',
            'PLC 1:16 • পোস্ট অফিস TJ-03',
            'PLC 1:8 • হাসপাতাল মোড় TJ-04'
          ]),
          ...makePorts('OLT-02', 8, 6, 5.8, 'GPON', [
            'PLC 1:16 • কলেজ গেট TJ-05',
            'PLC 1:8 • ছাত্রাবাস ব্লক-B TJ-06',
            'PLC 1:8 • মসজিদ মোড় TJ-07',
            'PLC 1:16 • পূর্বপাড়া স্কুল TJ-08'
          ]),
          ...makePorts('OLT-03', 4, 3, 5.6, 'EPON', [
            'PLC 1:8 • রেল স্টেশন TJ-09',
            'PLC 1:8 • বাস টার্মিনাল TJ-10'
          ]),
          ...makePorts('OLT-04', 4, 0, 5.5, 'GPON', [
            'PLC 1:8 • উত্তরপাড়া বাজার TJ-11',
            'PLC 1:8 • মসজিদ গলি TJ-12'
          ])
        ];
      }

      if (!Array.isArray(S.onus) || !S.onus.length) {
        S.onus = [
          // OLT-01 PON-1 (5-ONU cascading chain)
          { id: 'ONU-101', oltId: 'OLT-01', ponPortId: 'OLT-01-PON1', seq: 1, prevOnuId: null, custId: 'ISP-1002', customerName: 'নাজমুল হক', mac: 'D4:6E:0E:22:B4:19', txPower: '+2.4 dBm', rxPower: '-16.8 dBm', linkStatus: 'Online', poleLocation: 'বাজার রোড পোল #01 (মেইন পপ সংলগ্ন)', splitterPort: 'SP-01 / P1', distanceM: 120, notes: 'প্রথম ONU (Splitter ইনলাইন)' },
          { id: 'ONU-102', oltId: 'OLT-01', ponPortId: 'OLT-01-PON1', seq: 2, prevOnuId: 'ONU-101', custId: 'ISP-1004', customerName: 'মোস্তফা কামাল ট্রেডার্স', mac: '50:C7:BF:7A:91:CC', txPower: '+2.2 dBm', rxPower: '-18.1 dBm', linkStatus: 'Online', poleLocation: 'মেইন মার্কেট পোল #04 (দোকান ৯)', splitterPort: 'SP-01 / P2', distanceM: 280, notes: 'কর্পোরেট লাইন' },
          { id: 'ONU-103', oltId: 'OLT-01', ponPortId: 'OLT-01-PON1', seq: 3, prevOnuId: 'ONU-102', custId: 'ISP-1009', customerName: 'জাহিদুল করিম', mac: 'F4:F2:6D:91:3C:08', txPower: '+2.1 dBm', rxPower: '-20.4 dBm', linkStatus: 'Online', poleLocation: 'আবাসিক এলাকা পোল #09 (প্লট ৭)', splitterPort: 'SP-01 / P3', distanceM: 460, notes: 'সাব-স্প্লিটার ১:২ যুক্ত' },
          { id: 'ONU-104', oltId: 'OLT-01', ponPortId: 'OLT-01-PON1', seq: 4, prevOnuId: 'ONU-103', custId: '', customerName: 'মেহেদী হাসান', mac: 'B8:A3:86:44:2E:11', txPower: '+1.9 dBm', rxPower: '-24.6 dBm', linkStatus: 'Online', poleLocation: 'হাসপাতাল গলি পোল #14', splitterPort: 'SP-01 / P4', distanceM: 710, notes: 'সিগন্যাল কিছুটা দুর্বল — ফিউশন চেক দরকার' },
          { id: 'ONU-105', oltId: 'OLT-01', ponPortId: 'OLT-01-PON1', seq: 5, prevOnuId: 'ONU-104', custId: '', customerName: 'সায়মা আক্তার', mac: '9C:5C:8E:71:90:AB', txPower: '—', rxPower: 'LOS', linkStatus: 'LOS', poleLocation: 'দক্ষিণ মোড় পোল #18', splitterPort: 'SP-01 / P5', distanceM: 940, notes: 'ড্রপ ফাইবার কাটা সন্দেহ' },
          // OLT-01 PON-2
          { id: 'ONU-106', oltId: 'OLT-01', ponPortId: 'OLT-01-PON2', seq: 1, prevOnuId: null, custId: '', customerName: 'আনিসুর রহমান', mac: 'A4:2B:B0:12:4C:01', txPower: '+2.5 dBm', rxPower: '-17.2 dBm', linkStatus: 'Online', poleLocation: 'মেইন রোড পোল #06', splitterPort: 'SP-02 / P1', distanceM: 190, notes: '' },
          { id: 'ONU-107', oltId: 'OLT-01', ponPortId: 'OLT-01-PON2', seq: 2, prevOnuId: 'ONU-106', custId: '', customerName: 'নুসরাত জাহান', mac: '6C:B7:49:81:22:0F', txPower: '+2.3 dBm', rxPower: '-19.5 dBm', linkStatus: 'Online', poleLocation: 'থানা রোড পোল #11', splitterPort: 'SP-02 / P2', distanceM: 410, notes: '' },
          { id: 'ONU-108', oltId: 'OLT-01', ponPortId: 'OLT-01-PON2', seq: 3, prevOnuId: 'ONU-107', custId: 'ISP-1008', customerName: 'মাহমুদা খাতুন', mac: '18:D6:C7:31:09:FA', txPower: '—', rxPower: 'Offline', linkStatus: 'DyingGasp', poleLocation: 'দক্ষিণ পাড়া পোল #19', splitterPort: 'SP-02 / P3', distanceM: 680, notes: 'বাসা পরিবর্তন / বিদ্যুৎ বন্ধ' },
          // OLT-01 PON-3 (Degraded example)
          { id: 'ONU-109', oltId: 'OLT-01', ponPortId: 'OLT-01-PON3', seq: 1, prevOnuId: null, custId: '', customerName: 'সোহেল ফার্মেসি', mac: 'E4:6F:13:55:9A:20', txPower: '+1.8 dBm', rxPower: '-25.8 dBm', linkStatus: 'Online', poleLocation: 'পোস্ট অফিস পোল #03', splitterPort: 'SP-03 / P1', distanceM: 350, notes: 'ব্যান্ড লস / ওপেন কানেক্টর চেক করুন' },
          { id: 'ONU-110', oltId: 'OLT-01', ponPortId: 'OLT-01-PON3', seq: 2, prevOnuId: 'ONU-109', custId: '', customerName: 'ইমরান হোসেন', mac: '70:4F:57:2A:11:3C', txPower: '+1.5 dBm', rxPower: '-27.4 dBm', linkStatus: 'Online', poleLocation: 'কোর্ট রোড পোল #08', splitterPort: 'SP-03 / P2', distanceM: 620, notes: 'হাই লস অ্যালার্ট' },
          // OLT-02 PON-1 (GPON chain)
          { id: 'ONU-201', oltId: 'OLT-02', ponPortId: 'OLT-02-PON1', seq: 1, prevOnuId: null, custId: 'ISP-1001', customerName: 'কামরুল হাসান', mac: 'C8:3A:35:11:A2:01', txPower: '+2.6 dBm', rxPower: '-15.9 dBm', linkStatus: 'Online', poleLocation: 'কলেজ রোড পোল #02 (হাউজ ১২)', splitterPort: 'SP-05 / P1', distanceM: 140, notes: 'ডুয়াল ব্যান্ড ONT' },
          { id: 'ONU-202', oltId: 'OLT-02', ponPortId: 'OLT-02-PON1', seq: 2, prevOnuId: 'ONU-201', custId: 'ISP-1007', customerName: 'আরিফুল ইসলাম', mac: '74:DA:38:61:7B:21', txPower: '+2.4 dBm', rxPower: '-17.6 dBm', linkStatus: 'Online', poleLocation: 'ছাত্রাবাস ব্লক-B পোল #05', splitterPort: 'SP-05 / P2', distanceM: 310, notes: 'হটস্পট জোন' },
          { id: 'ONU-203', oltId: 'OLT-02', ponPortId: 'OLT-02-PON1', seq: 3, prevOnuId: 'ONU-202', custId: 'ISP-1003', customerName: 'ফারজানা আক্তার', mac: 'A0:F3:C1:88:12:40', txPower: '—', rxPower: 'LOS', linkStatus: 'LOS', poleLocation: 'পূর্বপাড়া স্কুল লেন পোল #10', splitterPort: 'SP-05 / P3', distanceM: 540, notes: 'ONU লাল লাইট জ্বলছে (CMP-302)' },
          // OLT-02 PON-2
          { id: 'ONU-204', oltId: 'OLT-02', ponPortId: 'OLT-02-PON2', seq: 1, prevOnuId: null, custId: '', customerName: 'শামীম রেজা', mac: '2C:AB:25:19:03:88', txPower: '+2.3 dBm', rxPower: '-18.2 dBm', linkStatus: 'Online', poleLocation: 'মসজিদ মোড় পোল #07', splitterPort: 'SP-06 / P1', distanceM: 220, notes: '' },
          { id: 'ONU-205', oltId: 'OLT-02', ponPortId: 'OLT-02-PON2', seq: 2, prevOnuId: 'ONU-204', custId: '', customerName: 'রুমানা পারভীন', mac: '48:8F:5A:33:C1:72', txPower: '+2.2 dBm', rxPower: '-19.9 dBm', linkStatus: 'Online', poleLocation: 'টিচার্স কলোনি পোল #12', splitterPort: 'SP-06 / P2', distanceM: 490, notes: '' },
          // OLT-03 PON-1
          { id: 'ONU-301', oltId: 'OLT-03', ponPortId: 'OLT-03-PON1', seq: 1, prevOnuId: null, custId: 'ISP-1006', customerName: 'সাব্বির আহমেদ', mac: '3C:52:A1:19:4E:90', txPower: '+2.4 dBm', rxPower: '-17.5 dBm', linkStatus: 'Online', poleLocation: 'স্টেশন রোড পোল #03 (বাসা ৪)', splitterPort: 'SP-09 / P1', distanceM: 180, notes: 'MAC Binding চালু' },
          { id: 'ONU-302', oltId: 'OLT-03', ponPortId: 'OLT-03-PON1', seq: 2, prevOnuId: 'ONU-301', custId: '', customerName: 'আল-আমিন হোটেল', mac: 'DC:9F:DB:66:45:12', txPower: '+2.1 dBm', rxPower: '-20.2 dBm', linkStatus: 'Online', poleLocation: 'রেল গেট পোল #08', splitterPort: 'SP-09 / P2', distanceM: 430, notes: '' },
          // OLT-04 PON-1 (Offline OLT example)
          { id: 'ONU-401', oltId: 'OLT-04', ponPortId: 'OLT-04-PON1', seq: 1, prevOnuId: null, custId: 'ISP-1005', customerName: 'রফিকুল ইসলাম', mac: 'E8:DE:27:44:50:10', txPower: '—', rxPower: 'LOS', linkStatus: 'Offline', poleLocation: 'উত্তরপাড়া মসজিদ গলি পোল #04', splitterPort: 'SP-11 / P1', distanceM: 290, notes: 'OLT-04 অফলাইন থাকায় সংযোগ বিচ্ছিন্ন' }
        ];
      }

      if (!Array.isArray(S.oltTopology) || !S.oltTopology.length) {
        S.oltTopology = [
          {
            id: 'TOPO-01',
            parentOltId: 'CORE-SRV',
            childOltId: 'OLT-01',
            uplinkPort: 'sfp1-OLT → XGE0/1',
            layerNumber: 1,
            linkType: 'Primary Uplink',
            fiberInfo: '12-Core (C1-2) • 0.8 km',
            via: 'মেইন রোড আন্ডারগ্রাউন্ড ডাক্ট',
            status: 'Online',
            powerHistory: [
              { time: day(-6) + ' 09:00', txDbm: 1.8, rxDbm: -6.4, note: 'স্থিতিশীল' },
              { time: day(-4) + ' 14:20', txDbm: 1.9, rxDbm: -6.3, note: 'স্থিতিশীল' },
              { time: day(-2) + ' 18:10', txDbm: 1.8, rxDbm: -6.6, note: 'পিক আওয়ার' },
              { time: day(-1) + ' 22:00', txDbm: 1.8, rxDbm: -6.5, note: 'স্বাভাবিক' },
              { time: day(0) + ' 08:30', txDbm: 1.9, rxDbm: -6.4, note: 'সর্বশেষ রিডিং' }
            ]
          },
          {
            id: 'TOPO-02',
            parentOltId: 'OLT-01',
            childOltId: 'OLT-02',
            uplinkPort: 'GE0/3 → GE0/1',
            layerNumber: 2,
            linkType: 'Distribution',
            fiberInfo: '6-Core (C1-2) • 1.9 km',
            via: 'কলেজ রোড পোল লাইন, মসজিদ মোড়',
            status: 'Online',
            powerHistory: [
              { time: day(-6) + ' 09:10', txDbm: 0.4, rxDbm: -9.8, note: 'স্বাভাবিক' },
              { time: day(-4) + ' 14:25', txDbm: 0.3, rxDbm: -10.1, note: 'হালকা লস' },
              { time: day(-2) + ' 18:15', txDbm: 0.4, rxDbm: -10.0, note: 'স্বাভাবিক' },
              { time: day(-1) + ' 22:05', txDbm: 0.4, rxDbm: -9.9, note: 'স্বাভাবিক' },
              { time: day(0) + ' 08:35', txDbm: 0.4, rxDbm: -9.7, note: 'TJ #4 ক্লিন করা হয়েছে' }
            ]
          },
          {
            id: 'TOPO-03',
            parentOltId: 'OLT-01',
            childOltId: 'OLT-03',
            uplinkPort: 'GE0/4 → GE0/2',
            layerNumber: 2,
            linkType: 'Distribution',
            fiberInfo: '4-Core (C1-2) • 2.4 km',
            via: 'বাস টার্মিনাল হয়ে স্টেশন রোড',
            status: 'Online',
            powerHistory: [
              { time: day(-6) + ' 09:20', txDbm: 0.2, rxDbm: -11.4, note: 'স্বাভাবিক' },
              { time: day(-4) + ' 14:30', txDbm: 0.2, rxDbm: -11.9, note: 'বৃষ্টি ছিল' },
              { time: day(-2) + ' 18:20', txDbm: 0.1, rxDbm: -12.3, note: 'সতর্কতা' },
              { time: day(-1) + ' 22:10', txDbm: 0.2, rxDbm: -11.6, note: 'রিস্প্লাইস সম্পন্ন' },
              { time: day(0) + ' 08:40', txDbm: 0.2, rxDbm: -11.5, note: 'স্থিতিশীল' }
            ]
          },
          {
            id: 'TOPO-04',
            parentOltId: 'OLT-02',
            childOltId: 'OLT-04',
            uplinkPort: 'GE0/5 → GE0/1',
            layerNumber: 3,
            linkType: 'Distribution',
            fiberInfo: '4-Core Armored • 3.1 km',
            via: 'উত্তরপাড়া পোল লাইন',
            status: 'Offline',
            powerHistory: [
              { time: day(-6) + ' 09:30', txDbm: 0.1, rxDbm: -13.2, note: 'স্বাভাবিক' },
              { time: day(-4) + ' 14:35', txDbm: 0.1, rxDbm: -14.8, note: 'সতর্কতা: লস বাড়ছে' },
              { time: day(-2) + ' 18:25', txDbm: 0.0, rxDbm: -17.9, note: 'ক্রিটিক্যাল সিগন্যাল' },
              { time: day(-1) + ' 22:15', txDbm: 0.0, rxDbm: -29.5, note: 'ফাইবার বেন্ড/ড্রপ' },
              { time: day(0) + ' 07:50', txDbm: 0.0, rxDbm: -40.0, note: 'LOS — ফাইবার কাট!' }
            ]
          },
          {
            id: 'TOPO-05',
            parentOltId: 'OLT-02',
            childOltId: 'OLT-03',
            uplinkPort: 'GE0/6 → GE0/3',
            layerNumber: 2,
            linkType: 'Backup Ring',
            fiberInfo: '4-Core (C3-4) • 1.5 km',
            via: 'বাইপাস রোড ওভারহেড',
            status: 'Standby',
            powerHistory: [
              { time: day(-6) + ' 10:00', txDbm: -0.2, rxDbm: -12.1, note: 'স্ট্যান্ডবাই OK' },
              { time: day(-3) + ' 10:00', txDbm: -0.2, rxDbm: -12.2, note: 'স্ট্যান্ডবাই OK' },
              { time: day(0) + ' 08:45', txDbm: -0.2, rxDbm: -12.0, note: 'ফেইলওভার রেডি' }
            ]
          }
        ];
      }

      if (!Array.isArray(S.oltLinks)) S.oltLinks = [];
      // Normalize all PON cascade chains on startup
      const ponIds = [...new Set((S.onus || []).map(u => u.ponPortId))];
      ponIds.forEach(pid => recalcPonSequence(pid));
      syncOltStatus();
    }
    function recalcPonSequence(ponPortId) {
      if (!Array.isArray(S.onus)) return;
      const group = S.onus
        .filter(u => u.ponPortId === ponPortId)
        .sort((a, b) => (Number(a.seq) || 0) - (Number(b.seq) || 0));
      group.forEach((u, idx) => {
        u.seq = idx + 1;
        u.prevOnuId = idx === 0 ? null : group[idx - 1].id;
      });
    }
    function syncOltStatus() {
      if (!Array.isArray(S.olts)) return;
      S.olts.forEach(o => {
        const ports = (S.ponPorts || []).filter(p => p.oltId === o.id);
        if (ports.length) {
          o.ponTotal = ports.length;
          o.ponUp = ports.filter(p => p.linkStatus === 'Up' || p.linkStatus === 'Degraded').length;
        }
        const onus = (S.onus || []).filter(u => u.oltId === o.id);
        if (onus.length) {
          o.onuListed = onus.length;
          o.onuOnlineListed = onus.filter(u => u.linkStatus === 'Online').length;
        } else {
          o.onuListed = 0;
          o.onuOnlineListed = 0;
        }
      });
      S.oltStatus = S.olts.map(o => ({ name: o.name, status: o.status, ponUp: `${o.ponUp}/${o.ponTotal}`, temp: o.temp }));
      if (Array.isArray(S.oltTopology)) {
        const nameOf = (id) => {
          if (id === 'CORE-SRV') return S.routers?.[0]?.name || 'Core-CCR1009-Main';
          return (S.olts || []).find(x => x.id === id)?.name || id;
        };
        S.oltLinks = S.oltTopology.map(l => ({
          id: l.id, from: nameOf(l.parentOltId), to: nameOf(l.childOltId),
          via: l.via, fiber: l.fiberInfo, distance: '', linkType: l.linkType, status: l.status, notes: l.uplinkPort
        }));
      }
    }
    ensureOltState();
    const MON3 = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const fmtDMonY = (ds) => {
      if (!ds) return '—';
      const p = String(ds).slice(0, 10).split('-');
      if (p.length !== 3) return ds;
      const mi = Math.max(0, Math.min(11, Number(p[1]) - 1));
      return `${p[2]}/${MON3[mi]}/${p[0].slice(-2)}`;
    };
    function ensurePppoeFields() {
      const nids = ['199045231088','198867124509','199534887210','198421009345','199255661180','199711228833','199933447766','198744559922','199466778811'];
      const transfers = ['65.714 MB/1.418 GB','142.310 MB/2.845 GB','18.420 MB/412.600 MB','814.550 MB/18.210 GB','0 MB/0 MB','48.902 MB/910.220 MB','12.118 MB/225.440 MB','0 MB/0 MB','210.450 MB/4.120 GB'];
      const vlans = ['VLAN-101 / TJ-04 / P-02','VLAN-101 / TJ-02 / P-05','VLAN-102 / TJ-07 / P-01','VLAN-101 / BIZ-01 / P-03','','','' ,'VLAN-102 / TJ-05 / P-04','VLAN-101 / TJ-08 / P-01'];
      (S.customers || []).forEach((c, idx) => {
        const rtr = (S.routers || []).find(r => r.id === c.routerId) || S.routers?.[0];
        if (!c.nid) c.nid = nids[idx % nids.length];
        if (!c.owner) c.owner = c.routerId === 'RTR-02' ? 'SURMA-BAZAR' : c.routerId === 'RTR-03' ? 'SURMA-NORTH' : 'SURMA-MAIN';
        if (!c.popArea) c.popArea = c.owner + '-POP';
        if (c.vlanPort === undefined) c.vlanPort = vlans[idx % vlans.length] || '';
        if (!c.queue) c.queue = 'Package Default';
        if (c.discount === undefined || c.discount === null) c.discount = 0;
        if (!c.nasPort) c.nasPort = rtr?.ifaces?.[1]?.n || '';
        if (!c.connectedAt) c.connectedAt = c.online ? `${fmtDMonY(day(0))} ${pad(8 + (idx % 10))}:${pad((idx * 13) % 60)}:${pad((idx * 17) % 60)}` : '—';
        if (!c.dataTransfer) c.dataTransfer = c.online ? transfers[idx % transfers.length] : '0 MB/0 MB';
        if (!c.vatRegNo) c.vatRegNo = '';
        if (!c.nidDoc) c.nidDoc = '';
        if (!Array.isArray(c.logoutLogs)) c.logoutLogs = [
          { time: `${fmtDMonY(day(-1))} 23:14:08`, reason: 'User Request / Router Reboot', ip: c.ip || '—', duration: '11:42:19' },
          { time: `${fmtDMonY(day(-3))} 04:02:51`, reason: 'NAS Reboot / Link Flap', ip: c.ip || '—', duration: '1d 08:15:02' }
        ];
      });
    }
    ensurePppoeFields();
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} };

  function ensureAll() {
    ensureBridgeState();
    ensureOltState();
    ensurePppoeFields();
    return S;
  }

  function reload() {
    S = load();
    ensureAll();
    return S;
  }

  function getState() {
    return S;
  }

  function setState(next) {
    S = next;
    ensureAll();
    save();
    return S;
  }

  function resetDemo() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    S = seed();
    ensureAll();
    save();
    return S;
  }

  function getDue(custId) {
    return (S.invoices || [])
      .filter(i => i.custId === custId && i.status !== 'Paid')
      .reduce((sum, i) => sum + Math.max(0, (Number(i.amount) + Number(i.prevDue || 0)) - Number(i.paid || 0)), 0);
  }

  function findCustomer(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return null;
    const digits = q.replace(/\D/g, '');
    return (S.customers || []).find(c => {
      const id = String(c.id || '').toLowerCase();
      const user = String(c.username || '').toLowerCase();
      const mob = String(c.mobile || '').replace(/\D/g, '');
      return id === q || user === q || (digits.length >= 6 && mob === digits);
    }) || null;
  }

  function addWorkOrder(payload) {
    const nextNum = 401 + (S.workOrders || []).length + Math.floor(Math.random() * 10);
    const id = 'WO-' + nextNum;
    const order = {
      id,
      type: payload.type || 'New Connection',
      name: String(payload.name || '').trim(),
      mobile: String(payload.mobile || '').trim(),
      addr: String(payload.addr || '').trim(),
      tech: 'তানভীর আহমেদ',
      date: day(0),
      cable: 0,
      router: payload.pkgName ? ('প্যাকেজ: ' + payload.pkgName) : 'নির্ধারিত হয়নি',
      cost: Number(payload.price || 0),
      status: 'Scheduled'
    };
    S.workOrders.unshift(order);
    S.activity.unshift({
      user: 'Website Portal',
      action: 'New Request',
      detail: `${order.name} (${order.mobile}) — ${order.router}`,
      time: nowTS()
    });
    save();
    return order;
  }

  function addComplaint(payload) {
    const nextNum = 301 + (S.complaints || []).length + Math.floor(Math.random() * 10);
    const id = 'CMP-' + nextNum;
    const cust = findCustomer(payload.custQuery);
    const ticket = {
      id,
      custId: cust ? cust.id : String(payload.custQuery || 'GUEST').toUpperCase(),
      cat: payload.cat || 'Slow Speed',
      date: day(0),
      tech: 'তানভীর আহমেদ',
      status: 'Pending',
      desc: String(payload.desc || '').trim(),
      sol: ''
    };
    S.complaints.unshift(ticket);
    S.activity.unshift({
      user: 'Website Portal',
      action: 'Complaint',
      detail: `${ticket.id} (${ticket.custId}) — ${ticket.cat}`,
      time: nowTS()
    });
    save();
    return { ticket, customer: cust };
  }

  function payInvoiceDemo(custId, method, trxId) {
    const unpaid = (S.invoices || []).filter(i => i.custId === custId && i.status !== 'Paid');
    if (!unpaid.length) return { ok: false, reason: 'no_due' };
    const cust = (S.customers || []).find(c => c.id === custId);
    let totalPaid = 0;
    const payDate = day(0);
    unpaid.forEach(inv => {
      const rem = Math.max(0, (Number(inv.amount) + Number(inv.prevDue || 0)) - Number(inv.paid || 0));
      if (rem <= 0) return;
      inv.paid = Number(inv.paid || 0) + rem;
      inv.status = 'Paid';
      totalPaid += rem;
      const pid = 'PAY-' + (500 + S.payments.length + 1);
      S.payments.unshift({
        id: pid,
        invId: inv.id,
        custId,
        amount: rem,
        method: method || 'bKash',
        date: payDate,
        note: trxId ? ('TrxID: ' + trxId + ' (Portal)') : 'Online Portal Demo Payment'
      });
    });
    if (cust && cust.status === 'Suspended') {
      cust.status = 'Active';
      cust.online = true;
      cust.expire = addDays(day(0), 30);
    } else if (cust && daysTo(cust.expire) <= 3) {
      cust.expire = addDays(daysTo(cust.expire) < 0 ? day(0) : cust.expire, 30);
    }
    S.activity.unshift({
      user: 'Website Portal',
      action: 'Payment',
      detail: `${cust ? cust.name : custId} — ৳${totalPaid} (${method})`,
      time: nowTS()
    });
    save();
    return { ok: true, amount: totalPaid, method };
  }

  function getStats() {
    const olts = S.olts || [];
    const routers = S.routers || [];
    const customers = S.customers || [];
    const onus = S.onus || [];
    const onlineRouters = routers.filter(r => r.status === 'Online').length;
    const onlineOlts = olts.filter(o => o.status === 'Online').length;
    const totalOnuActive = olts.reduce((sum, o) => sum + Number(o.onuActive || 0), 0);
    const totalPonUp = olts.reduce((sum, o) => sum + Number(o.ponUp || 0), 0);
    const totalPon = olts.reduce((sum, o) => sum + Number(o.ponTotal || 0), 0);
    const activeCustomers = customers.filter(c => c.status === 'Active').length;
    const onlineCustomers = customers.filter(c => c.online).length;
    const totalRx = routers.reduce((sum, r) => sum + Number(r.rx || 0), 0);
    const totalTx = routers.reduce((sum, r) => sum + Number(r.tx || 0), 0);
    const maxSpeed = (S.packages || []).reduce((m, p) => Math.max(m, Number(p.down || 0)), 0);
    const minPrice = (S.packages || []).reduce((m, p) => Math.min(m, Number(p.price || 99999)), 99999);
    return {
      totalOlts: olts.length,
      onlineOlts,
      totalRouters: routers.length,
      onlineRouters,
      totalPonUp,
      totalPon,
      totalOnuActive,
      trackedOnus: onus.length,
      activeCustomers,
      onlineCustomers,
      totalCustomers: customers.length,
      totalRx,
      totalTx,
      maxSpeed,
      minPrice: minPrice === 99999 ? 0 : minPrice
    };
  }

  global.ISPData = {
    KEY,
    day,
    ym,
    nowTS,
    daysTo,
    addDays,
    fmtDMonY,
    EXP_CATS,
    INC_CATS,
    seed,
    load,
    reload,
    save,
    getState,
    setState,
    ensureAll,
    resetDemo,
    getDue,
    findCustomer,
    addWorkOrder,
    addComplaint,
    payInvoiceDemo,
    getStats
  };
})(window);
