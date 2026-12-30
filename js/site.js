/* Public website & customer portal controller for Surma Network BD.
 * Reads and writes through window.ISPData so every action syncs live with admin.html.
 */
(function () {
  'use strict';

  const D = window.ISPData;
  let S = D.getState();
  let pkgFilter = 'All';
  let activeLookupId = '';

  const I18N = {
    bn: {
      navPackages: 'প্যাকেজ',
      navCoverage: 'কভারেজ',
      navPortal: 'গ্রাহক পোর্টাল',
      navNetwork: 'নেটওয়ার্ক',
      navContact: 'যোগাযোগ',
      navAdmin: 'অ্যাডমিন প্যানেল',
      navAdminFull: 'অ্যাডমিন প্যানেল (ISP Manager Pro)',
      navChangePass: 'পাসওয়ার্ড পরিবর্তন',
      navLogout: 'লগআউট',
      heroPkgBtn: 'প্যাকেজ দেখুন',
      heroPortalBtn: 'বিল ও স্ট্যাটাস চেক',
      pkgKicker: 'প্যাকেজ ও মূল্য',
      pkgTitle: 'আপনার প্রয়োজন অনুযায়ী ইন্টারনেট প্যাকেজ',
      pkgDesc: 'বাসা, ব্যবসা ও হটস্পট ব্যবহারকারীদের জন্য স্বচ্ছ মাসিক ও দৈনিক প্যাকেজ।',
      filterAll: 'সব',
      covKicker: 'ফাইবার কভারেজ',
      covTitle: 'সক্রিয় OLT পপ ও কভারেজ এলাকা',
      covDesc: 'আমাদের প্রতিটি POP স্টেশন ও আপলিংক ফাইবার রুটের রিয়েল-টাইম অবস্থা নিচে দেখুন।',
      portalKicker: 'সেলফ-সার্ভিস পোর্টাল',
      portalTitle: 'বিল চেক, নতুন সংযোগ ও সাপোর্ট টিকিট',
      portalDesc: 'এখান থেকে করা প্রতিটি আবেদন ও অভিযোগ সরাসরি অ্যাডমিন প্যানেলের (ISP Manager Pro) ডেটাবেজে যুক্ত হয়।',
      tabLookup: 'বিল ও স্ট্যাটাস চেক',
      tabOrder: 'নতুন সংযোগের আবেদন',
      tabComplaint: 'অভিযোগ / সাপোর্ট',
      btnSearch: 'খুঁজুন',
      demoIds: 'ডেমো আইডি:',
      chip1002: 'ISP-1002 (আংশিক বকেয়া)',
      chip1005: 'ISP-1005 (সাসপেন্ড)',
      chip1004: 'ISP-1004 (কর্পোরেট)',
      lblName: 'পূর্ণ নাম',
      lblMobile: 'মোবাইল নম্বর',
      lblPackage: 'পছন্দের প্যাকেজ',
      lblArea: 'এলাকা / OLT জোন',
      lblAddress: 'বিস্তারিত ঠিকানা',
      btnSubmitOrder: 'আবেদন জমা দিন',
      lblCustId: 'গ্রাহক আইডি বা মোবাইল নম্বর',
      lblIssueCat: 'সমস্যার ধরন',
      lblDesc: 'সমস্যার বিবরণ',
      btnSubmitComplaint: 'টিকিট তৈরি করুন',
      netKicker: 'স্বচ্ছ নেটওয়ার্ক মনিটরিং',
      netTitle: 'কোর রাউটার স্ট্যাটাস ও সাপোর্ট টিম',
      netDesc: 'আমাদের MikroTik ব্যাকবোন রাউটারগুলোর লাইভ অবস্থা এবং দায়িত্বপ্রাপ্ত টিম সদস্যদের তালিকা।',
      openFullMonitor: 'সম্পূর্ণ মনিটরিং দেখুন →',
      routerCardTitle: 'MikroTik ব্যাকবোন রাউটারসমূহ',
      teamCardTitle: 'ব্যবস্থাপনা ও টেকনিক্যাল টিম',
      ftrTag: 'ISP Manager Pro • ডেমো ওয়েবসাইট',
      ftrDesc: 'গ্রাহকদের জন্য সহজ সেলফ-সার্ভিস পোর্টাল এবং ISP ব্যবসার জন্য সম্পূর্ণ ২১-মডিউল অ্যাডমিন কন্ট্রোল প্যানেল।',
      ftrContactHead: 'যোগাযোগ',
      ftrLinksHead: 'দ্রুত লিংক',
      btnResetDemo: 'ডেমো ডেটা রিসেট করুন',
      ftrAdminHint: 'সুরক্ষিত পোর্টাল • লগইন আবশ্যক',
      orderNow: 'সংযোগ নিন',
      popular: 'জনপ্রিয়',
      online: 'অনলাইন',
      offline: 'অফলাইন',
      active: 'সক্রিয়',
      suspended: 'সাসপেন্ড',
      disabled: 'বন্ধ',
      paid: 'পরিশোধিত',
      partial: 'আংশিক',
      unpaid: 'বকেয়া',
      download: 'ডাউনলোড',
      upload: 'আপলোড',
      validity: 'মেয়াদ',
      dataLimit: 'ডেটা লিমিট',
      daysUnit: 'দিন'
    },
    en: {
      navPackages: 'Packages',
      navCoverage: 'Coverage',
      navPortal: 'Customer Portal',
      navNetwork: 'Network',
      navContact: 'Contact',
      navAdmin: 'Admin Panel',
      navAdminFull: 'Admin Panel (ISP Manager Pro)',
      navChangePass: 'Change Password',
      navLogout: 'Logout',
      heroPkgBtn: 'Explore Packages',
      heroPortalBtn: 'Check Bill & Status',
      pkgKicker: 'Plans & Pricing',
      pkgTitle: 'Fiber Broadband Packages for Every Need',
      pkgDesc: 'Transparent monthly and daily packages for home, business, and hotspot users.',
      filterAll: 'All',
      covKicker: 'Fiber Coverage',
      covTitle: 'Active OLT POPs & Coverage Zones',
      covDesc: 'Live operational view of each POP station, active PON ports, and fiber uplink route.',
      portalKicker: 'Self-Service Portal',
      portalTitle: 'Bill Lookup, New Connection & Support',
      portalDesc: 'Every request or ticket submitted here syncs live into the ISP Manager Pro admin panel.',
      tabLookup: 'Bill & Status Check',
      tabOrder: 'New Connection',
      tabComplaint: 'Report Issue',
      btnSearch: 'Search',
      demoIds: 'Demo IDs:',
      chip1002: 'ISP-1002 (Partial Due)',
      chip1005: 'ISP-1005 (Suspended)',
      chip1004: 'ISP-1004 (Corporate)',
      lblName: 'Full Name',
      lblMobile: 'Mobile Number',
      lblPackage: 'Preferred Package',
      lblArea: 'Area / OLT Zone',
      lblAddress: 'Full Address',
      btnSubmitOrder: 'Submit Request',
      lblCustId: 'Customer ID or Mobile',
      lblIssueCat: 'Issue Category',
      lblDesc: 'Issue Details',
      btnSubmitComplaint: 'Create Ticket',
      netKicker: 'Live Network Status',
      netTitle: 'Core Routers & Support Team',
      netDesc: 'Operational status of our MikroTik backbone routers and assigned team members.',
      openFullMonitor: 'Open Full Monitoring →',
      routerCardTitle: 'MikroTik Backbone Routers',
      teamCardTitle: 'Operations & Technical Team',
      ftrTag: 'ISP Manager Pro • Demo Website',
      ftrDesc: 'Customer self-service portal paired with the complete 21-module ISP management console.',
      ftrContactHead: 'Contact',
      ftrLinksHead: 'Quick Links',
      btnResetDemo: 'Reset Demo Data',
      ftrAdminHint: 'Protected Portal • Login Required',
      orderNow: 'Order Connection',
      popular: 'Popular',
      online: 'Online',
      offline: 'Offline',
      active: 'Active',
      suspended: 'Suspended',
      disabled: 'Disabled',
      paid: 'Paid',
      partial: 'Partial',
      unpaid: 'Unpaid',
      download: 'Download',
      upload: 'Upload',
      validity: 'Validity',
      dataLimit: 'Data Limit',
      daysUnit: 'days'
    }
  };

  const isBn = () => (S.settings?.lang || 'bn') === 'bn';
  const t = (k) => (I18N[isBn() ? 'bn' : 'en'][k] || I18N.bn[k] || k);
  const L = (bn, en) => isBn() ? bn : en;
  const tk = (v) => '৳' + Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel) => document.querySelector(sel);

  function showToast(msg) {
    const wrap = $('#toastWrap');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    const icon = $('#themeIcon');
    if (icon) {
      icon.innerHTML = theme === 'dark'
        ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    }
    try { localStorage.setItem('surma_site_theme', theme); } catch (e) {}
  }

  function initTheme() {
    let saved = '';
    try { saved = localStorage.getItem('surma_site_theme') || ''; } catch (e) {}
    applyTheme(saved === 'dark' ? 'dark' : 'light');
  }

  function translateStatic() {
    document.documentElement.lang = isBn() ? 'bn' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });
    $('#langToggle').textContent = isBn() ? 'EN' : 'বাংলা';
    $('#hdrBrandName').textContent = S.settings.ispName || 'সুরমা নেটওয়ার্ক বিডি';
    $('#ftrBrandName').textContent = S.settings.ispName || 'সুরমা নেটওয়ার্ক বিডি';
    $('#hdrBrandSub').textContent = L('ফাইবার ব্রডব্যান্ড ইন্টারনেট', 'Fiber Broadband Internet');
    $('#heroEyebrow').textContent = L(
      `${S.settings.ispName} • ${S.settings.address}`,
      `${S.settings.ispName} • Reliable Local Fiber Network`
    );
    $('#heroTitle').textContent = L(
      'নির্ভরযোগ্য ফাইবার ব্রডব্যান্ড, আপনার বাসা ও অফিসের জন্য',
      'Dependable Fiber Broadband for Home and Business'
    );
    const st = D.getStats();
    $('#heroLead').textContent = L(
      `স্থিতিশীল EPON ও GPON ফাইবার সংযোগ, ${st.maxSpeed} Mbps পর্যন্ত দ্রুতগতির প্যাকেজ, তাৎক্ষণিক বিল চেক এবং স্থানীয় টেকনিশিয়ান সাপোর্ট — সবকিছু এক জায়গায়।`,
      `Stable EPON & GPON fiber connectivity, packages up to ${st.maxSpeed} Mbps, instant online bill checks, and responsive local field support.`
    );
    $('#lookupInput').placeholder = L(
      'গ্রাহক আইডি (যেমন: ISP-1001), ইউজারনেম বা মোবাইল নম্বর দিন',
      'Enter Customer ID (e.g. ISP-1001), username, or mobile'
    );
    $('#ftrCopy').textContent = `© 2026 ${S.settings.ispName}`;
    document.title = isBn()
      ? `${S.settings.ispName} — ফাইবার ব্রডব্যান্ড ইন্টারনেট ও গ্রাহক পোর্টাল`
      : `${S.settings.ispName} — Fiber Broadband & Customer Portal`;
  }

  function renderHeroAndStats() {
    const st = D.getStats();
    const core = S.routers?.[0];
    $('#heroCaptionLeft').textContent = core
      ? L(`কোর নেটওয়ার্ক: ${core.name}`, `Core Router: ${core.name}`)
      : L('কোর ফাইবার নেটওয়ার্ক', 'Core Fiber Network');
    const capSt = $('#heroCaptionStatus');
    const coreUp = core ? core.status === 'Online' : true;
    capSt.className = `badge ${coreUp ? 'badge-ok' : 'badge-err'}`;
    capSt.textContent = coreUp ? t('online') : t('offline');

    $('#heroMeta').innerHTML = `
      <div class="hero-meta-item">
        <strong class="num">${st.maxSpeed} Mbps</strong>
        <span>${L('সর্বোচ্চ স্পিড', 'Top Package Speed')}</span>
      </div>
      <div class="hero-meta-item">
        <strong class="num">${tk(st.minPrice)}+</strong>
        <span>${L('শুরুর মূল্য (Hotspot)', 'Starting From')}</span>
      </div>
      <div class="hero-meta-item">
        <strong class="num">${st.totalOnuActive}+</strong>
        <span>${L('সক্রিয় ONU সংযোগ', 'Active ONU Links')}</span>
      </div>
    `;

    $('#statsGrid').innerHTML = `
      <div class="stat-cell">
        <div class="stat-val num">${st.onlineOlts} / ${st.totalOlts}</div>
        <div class="stat-lbl">${L('সক্রিয় OLT স্টেশন', 'Active OLT Stations')}</div>
        <div class="stat-sub">${L(`${st.totalPonUp}/${st.totalPon} PON পোর্ট চালু`, `${st.totalPonUp}/${st.totalPon} PON Ports Up`)}</div>
      </div>
      <div class="stat-cell">
        <div class="stat-val num">${st.onlineRouters} / ${st.totalRouters}</div>
        <div class="stat-lbl">${L('MikroTik রাউটার অনলাইন', 'MikroTik Routers Online')}</div>
        <div class="stat-sub num">↓ ${st.totalRx} Mbps • ↑ ${st.totalTx} Mbps</div>
      </div>
      <div class="stat-cell">
        <div class="stat-val num">${st.totalOnuActive}</div>
        <div class="stat-lbl">${L('মোট সক্রিয় ONU', 'Active Field ONUs')}</div>
        <div class="stat-sub">${L(`${st.onlineCustomers} জন ডেমো গ্রাহক অনলাইন`, `${st.onlineCustomers} demo users online`)}</div>
      </div>
      <div class="stat-cell">
        <div class="stat-val num">${(S.packages || []).length}</div>
        <div class="stat-lbl">${L('ইন্টারনেট প্যাকেজ', 'Broadband Plans')}</div>
        <div class="stat-sub">${L('PPPoE এবং Hotspot উপলব্ধ', 'PPPoE & Hotspot available')}</div>
      </div>
    `;
  }

  function renderPackages() {
    const list = (S.packages || []).filter(p => {
      if (pkgFilter === 'All') return true;
      return p.compat === pkgFilter || p.compat === 'Both';
    });
    $('#pkgGrid').innerHTML = list.map(p => {
      const featured = p.id === 'PKG-3';
      const unit = p.days === 1 ? L('/দিন', '/day') : L('/মাস', '/month');
      return `
        <article class="pkg-card ${featured ? 'featured' : ''}">
          <div class="pkg-top">
            <span class="pkg-type">${esc(p.compat === 'Both' ? 'PPPoE / Hotspot' : p.compat)}</span>
            ${featured ? `<span class="pkg-pop">${t('popular')}</span>` : ''}
          </div>
          <h3 class="pkg-name">${esc(p.name)}</h3>
          <div class="pkg-speed num">${esc(p.down)} <small>Mbps</small></div>
          <div class="pkg-price">
            <strong class="num">${tk(p.price)}</strong>
            <span>${unit}</span>
          </div>
          <ul class="pkg-features">
            <li><span>${t('download')} / ${t('upload')}</span><strong class="num">${esc(p.down)} / ${esc(p.up)} Mbps</strong></li>
            <li><span>${t('validity')}</span><strong class="num">${esc(p.days)} ${p.days === 1 && !isBn() ? 'day' : t('daysUnit')}</strong></li>
            <li><span>${t('dataLimit')}</span><strong>${esc(p.limit)}</strong></li>
          </ul>
          <button type="button" class="btn ${featured ? 'btn-primary' : 'btn-secondary'} btn-block" data-select-pkg="${esc(p.id)}">
            ${t('orderNow')}
          </button>
        </article>
      `;
    }).join('');
  }

  function renderCoverage() {
    const olts = S.olts || [];
    const offlineOlts = olts.filter(o => o.status !== 'Online');
    $('#oltNotice').innerHTML = offlineOlts.length ? `
      <div class="notice-banner" role="status">
        <div>
          <strong>${L('রক্ষণাবেক্ষণ সতর্কতা:', 'Maintenance Alert:')}</strong>
          ${offlineOlts.map(o => L(
            `${esc(o.area)} (${esc(o.name)}) বর্তমানে অফলাইন — ${esc(o.notes || 'টিম কাজ করছে।')}`,
            `${esc(o.area)} (${esc(o.name)}) is currently offline — fiber uplink team dispatched.`
          )).join(' ')}
        </div>
      </div>
    ` : '';

    $('#oltGrid').innerHTML = olts.map(o => {
      const ok = o.status === 'Online';
      return `
        <article class="olt-card">
          <div class="olt-card-head">
            <div>
              <h3 class="olt-area">${esc(o.area)}</h3>
              <div class="olt-sub">${esc(o.location)} • <span class="mono">${esc(o.type)}</span></div>
            </div>
            <span class="badge ${ok ? 'badge-ok' : 'badge-err'}">${ok ? t('online') : t('offline')}</span>
          </div>
          <div class="olt-stats">
            <div>
              <div class="olt-stat-lbl">${L('মডেল', 'Model')}</div>
              <div class="olt-stat-val">${esc(o.brand)} ${esc(o.model)}</div>
            </div>
            <div>
              <div class="olt-stat-lbl">${L('PON পোর্ট', 'PON Ports')}</div>
              <div class="olt-stat-val num">${esc(o.ponUp)} / ${esc(o.ponTotal)}</div>
            </div>
            <div>
              <div class="olt-stat-lbl">${L('সক্রিয় ONU', 'Active ONUs')}</div>
              <div class="olt-stat-val num">${esc(o.onuActive)}</div>
            </div>
          </div>
          <div class="olt-route">
            ${L('ফাইবার রুট:', 'Fiber Route:')} ${esc(o.uplinkVia || '—')} (${esc(o.coreInfo || '')})
          </div>
        </article>
      `;
    }).join('');
  }

  function populateFormSelects() {
    $('#ordPkg').innerHTML = (S.packages || [])
      .map(p => `<option value="${esc(p.id)}">${esc(p.name)} — ${tk(p.price)} (${esc(p.compat)})</option>`)
      .join('');
    $('#ordArea').innerHTML = (S.olts || [])
      .map(o => `<option value="${esc(o.area)}">${esc(o.area)} (${esc(o.status)})</option>`)
      .join('');
  }

  function statusBadgeHtml(status) {
    const ok = status === 'Active' || status === 'Paid' || status === 'Resolved' || status === 'Completed';
    const warn = status === 'Partial' || status === 'Pending' || status === 'Processing' || status === 'Scheduled';
    const cls = ok ? 'badge-ok' : warn ? 'badge-warn' : 'badge-err';
    const lblMap = {
      Active: t('active'),
      Suspended: t('suspended'),
      Disabled: t('disabled'),
      Paid: t('paid'),
      Partial: t('partial'),
      Unpaid: t('unpaid')
    };
    return `<span class="badge ${cls}">${esc(lblMap[status] || status)}</span>`;
  }

  function renderLookupResult(query) {
    const box = $('#lookupResult');
    if (!query) {
      box.innerHTML = '';
      return;
    }
    const c = D.findCustomer(query);
    if (!c) {
      activeLookupId = '';
      box.innerHTML = `<div class="alert-box alert-err">${L(
        `"${esc(query)}" দিয়ে কোনো গ্রাহক খুঁজে পাওয়া যায়নি। ডেমো আইডি ISP-1001, ISP-1002 বা ISP-1005 ব্যবহার করে দেখুন।`,
        `No customer found matching "${esc(query)}". Try demo IDs ISP-1001, ISP-1002, or ISP-1005.`
      )}</div>`;
      return;
    }
    activeLookupId = c.id;
    const pkg = (S.packages || []).find(p => p.id === c.packageId);
    const rtr = (S.routers || []).find(r => r.id === c.routerId);
    const onu = (S.onus || []).find(u => u.custId === c.id);
    const invs = (S.invoices || []).filter(i => i.custId === c.id);
    const due = D.getDue(c.id);
    const daysLeft = D.daysTo(c.expire);
    const expText = daysLeft < 0
      ? L(`${Math.abs(daysLeft)} দিন আগে মেয়াদ শেষ`, `Expired ${Math.abs(daysLeft)}d ago`)
      : daysLeft === 0
        ? L('আজ মেয়াদ শেষ', 'Expires today')
        : L(`${daysLeft} দিন বাকি`, `${daysLeft} days left`);

    box.innerHTML = `
      <div class="lookup-result">
        <div class="cust-summary">
          <div>
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px;">
              <h3 class="cust-name">${esc(c.name)}</h3>
              ${statusBadgeHtml(c.status)}
              <span class="badge ${c.online ? 'badge-ok' : 'badge-err'}">${c.online ? t('online') : t('offline')}</span>
            </div>
            <div style="font-size:13.5px;color:var(--ink-muted);margin-top:2px;">
              <span class="mono">${esc(c.id)}</span> • ${esc(c.username)} • ${esc(c.type)}
            </div>
            <dl class="cust-meta-grid">
              <div><dt>${L('প্যাকেজ', 'Package')}</dt><dd>${esc(pkg ? pkg.name : '—')}</dd></div>
              <div><dt>${L('মাসিক বিল', 'Monthly Bill')}</dt><dd class="num">${tk(c.bill)}</dd></div>
              <div><dt>${L('মেয়াদ', 'Expiry')}</dt><dd>${esc(D.fmtDMonY(c.expire))} (${esc(expText)})</dd></div>
              <div><dt>${L('রাউটার / পপ', 'Router / POP')}</dt><dd>${esc(rtr ? rtr.name : '—')}</dd></div>
              <div><dt>${L('অপটিক্যাল সিগন্যাল (ONU)', 'Optical Signal')}</dt><dd class="mono">${esc(onu ? onu.rxPower : '—')}</dd></div>
              <div><dt>${L('ঠিকানা', 'Address')}</dt><dd>${esc(c.address)}</dd></div>
            </dl>
          </div>

          <div class="due-panel">
            <div>
              <div style="font-size:13px;color:var(--ink-muted);">${L('মোট বকেয়া বিল', 'Total Due Balance')}</div>
              <div class="due-amt num ${due > 0 ? 'has-due' : 'clear'}">${tk(due)}</div>
              <div style="font-size:12.5px;color:var(--ink-soft);margin-top:4px;">
                ${due > 0
                  ? L('অনলাইনে পরিশোধ করলে সংযোগ সাথে সাথে সক্রিয় হবে (ডেমো)।', 'Demo payment marks invoices paid and activates suspended lines.')
                  : L('আপনার কোনো বকেয়া বিল নেই।', 'All invoices are settled.')}
              </div>
            </div>
            ${due > 0 ? `
              <div style="display:flex;flex-direction:column;gap:8px;">
                <select id="payMethodSel" class="select" aria-label="পেমেন্ট মাধ্যম">
                  <option value="bKash">bKash</option>
                  <option value="Nagad">Nagad</option>
                  <option value="Rocket">Rocket</option>
                  <option value="Cash">Cash / Office</option>
                </select>
                <button type="button" class="btn btn-primary btn-block" id="demoPayBtn">
                  ${L(`এখনই ${tk(due)} পরিশোধ করুন (ডেমো)`, `Pay ${tk(due)} Now (Demo)`)}
                </button>
              </div>
            ` : `
              <button type="button" class="btn btn-secondary btn-block" data-quick-cmp="${esc(c.id)}">
                ${L('সাপোর্ট টিকিট খুলুন', 'Open Support Ticket')}
              </button>
            `}
          </div>
        </div>

        <div class="table-wrap">
          <table class="clean-tbl">
            <thead>
              <tr>
                <th>${L('ইনভয়েস আইডি', 'Invoice ID')}</th>
                <th>${L('মাস', 'Month')}</th>
                <th>${L('মোট বিল', 'Total')}</th>
                <th>${L('পরিশোধিত', 'Paid')}</th>
                <th>${L('বকেয়া তারিখ', 'Due Date')}</th>
                <th>${L('স্ট্যাটাস', 'Status')}</th>
              </tr>
            </thead>
            <tbody>
              ${invs.length ? invs.map(i => `
                <tr>
                  <td class="mono">${esc(i.id)}</td>
                  <td class="num">${esc(i.month)}</td>
                  <td class="num">${tk(Number(i.amount) + Number(i.prevDue || 0))}</td>
                  <td class="num">${tk(i.paid)}</td>
                  <td class="num">${esc(i.dueDate)}</td>
                  <td>${statusBadgeHtml(i.status)}</td>
                </tr>
              `).join('') : `<tr><td colspan="6" style="text-align:center;color:var(--ink-muted);">${L('কোনো ইনভয়েস নেই', 'No invoices recorded')}</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderNetworkAndTeam() {
    const routers = S.routers || [];
    const onCount = routers.filter(r => r.status === 'Online').length;
    const badge = $('#routerSummaryBadge');
    badge.className = `badge ${onCount === routers.length ? 'badge-ok' : 'badge-warn'}`;
    badge.textContent = L(`${onCount}/${routers.length} অনলাইন`, `${onCount}/${routers.length} Online`);

    $('#routerList').innerHTML = routers.map(r => {
      const ok = r.status === 'Online';
      const ramPct = r.ramTot ? Math.round((Number(r.ramUsed || 0) / Number(r.ramTot)) * 100) : 0;
      return `
        <div class="router-row">
          <div class="router-row-top">
            <div>
              <strong>${esc(r.name)}</strong>
              <span style="font-size:12.5px;color:var(--ink-soft);margin-left:8px;" class="mono">${esc(r.model)}</span>
            </div>
            <span class="badge ${ok ? 'badge-ok' : 'badge-err'}">${ok ? t('online') : t('offline')}</span>
          </div>
          <div class="router-metrics num">
            <span>CPU: <strong>${esc(r.cpu)}%</strong></span>
            <span>RAM: <strong>${ramPct}%</strong></span>
            <span>Rx/Tx: <strong>${esc(r.rx)} / ${esc(r.tx)} Mbps</strong></span>
            <span>Uptime: <strong>${esc(r.uptime)}</strong></span>
          </div>
          <div class="meter" aria-hidden="true">
            <div class="meter-fill" style="width:${ok ? Math.min(100, r.cpu) : 0}%;${r.cpu > 70 ? 'background:var(--err);' : ''}"></div>
          </div>
        </div>
      `;
    }).join('');

    $('#teamList').innerHTML = (S.roles || []).map(member => `
      <div class="team-row">
        <div class="avatar" aria-hidden="true">${esc((member.name || '?').trim().charAt(0))}</div>
        <div style="min-width:0;flex:1;">
          <div style="font-weight:700;font-size:14.5px;line-height:1.3;">${esc(member.name)}</div>
          <div style="font-size:12.5px;color:var(--ink-muted);">${esc(member.role)} • ${esc(member.email)}</div>
        </div>
        <span class="badge badge-ok">${esc(member.status)}</span>
      </div>
    `).join('');

    $('#footerContact').innerHTML = `
      <li>${esc(S.settings.address)}</li>
      <li><a href="tel:${esc(S.settings.phone)}" class="num">${esc(S.settings.phone)}</a></li>
      <li><a href="mailto:${esc((S.roles?.[0]?.email) || 'admin@surmanet.bd')}">${esc((S.roles?.[0]?.email) || 'admin@surmanet.bd')}</a></li>
      <li>SMS Sender ID: <strong class="mono">${esc(S.settings.senderId)}</strong></li>
    `;
  }

  function switchPortalTab(tab) {
    document.querySelectorAll('.portal-tab').forEach(btn => {
      const on = btn.dataset.ptab === tab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('#paneLookup').hidden = tab !== 'lookup';
    $('#paneOrder').hidden = tab !== 'order';
    $('#paneComplaint').hidden = tab !== 'complaint';
  }

  function renderAll() {
    S = D.reload();
    translateStatic();
    renderHeroAndStats();
    renderPackages();
    renderCoverage();
    populateFormSelects();
    renderNetworkAndTeam();
    if (activeLookupId) renderLookupResult(activeLookupId);
  }

  function bindEvents() {
    // Theme & Language
    $('#themeToggle').addEventListener('click', () => {
      applyTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark');
    });
    $('#langToggle').addEventListener('click', () => {
      S.settings.lang = isBn() ? 'en' : 'bn';
      D.save();
      renderAll();
    });

    // Mobile drawer
    const mobileNav = $('#mobileNav');
    const menuBtn = $('#mobileMenuBtn');
    menuBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.textContent = open ? '✕' : '☰';
    });
    mobileNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.textContent = '☰';
      });
    });

    // Package filter
    $('#pkgFilter').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-pkg-filter]');
      if (!b) return;
      pkgFilter = b.dataset.pkgFilter;
      document.querySelectorAll('#pkgFilter .seg-btn').forEach(x => {
        const on = x === b;
        x.classList.toggle('active', on);
        x.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderPackages();
    });

    // Order from package card
    $('#pkgGrid').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-select-pkg]');
      if (!b) return;
      switchPortalTab('order');
      $('#ordPkg').value = b.dataset.selectPkg;
      $('#portal').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $('#ordName').focus({ preventScroll: true }), 420);
    });

    // Portal tab switch
    document.querySelector('.portal-tabs').addEventListener('click', (e) => {
      const b = e.target.closest('.portal-tab');
      if (b) switchPortalTab(b.dataset.ptab);
    });

    // Lookup form
    $('#lookupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      renderLookupResult($('#lookupInput').value.trim());
    });

    // Quick demo chips
    document.querySelector('.quick-chips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-demo-id]');
      if (!chip) return;
      $('#lookupInput').value = chip.dataset.demoId;
      renderLookupResult(chip.dataset.demoId);
    });

    // Demo payment & quick complaint from lookup result
    $('#lookupResult').addEventListener('click', (e) => {
      if (e.target.closest('#demoPayBtn') && activeLookupId) {
        const method = $('#payMethodSel')?.value || 'bKash';
        const trx = method.slice(0, 2).toUpperCase() + Math.floor(100000 + Math.random() * 899999);
        const res = D.payInvoiceDemo(activeLookupId, method, trx);
        if (res.ok) {
          showToast(L(`পেমেন্ট সফল: ${tk(res.amount)} (${res.method})`, `Payment successful: ${tk(res.amount)} (${res.method})`));
          renderAll();
        }
      }
      const cmpBtn = e.target.closest('[data-quick-cmp]');
      if (cmpBtn) {
        switchPortalTab('complaint');
        $('#cmpCust').value = cmpBtn.dataset.quickCmp;
        $('#cmpDesc').focus();
      }
    });

    // New Connection Order submit
    $('#orderForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const pkg = (S.packages || []).find(p => p.id === $('#ordPkg').value);
      const area = $('#ordArea').value;
      const addr = $('#ordAddr').value.trim();
      const order = D.addWorkOrder({
        type: 'New Connection',
        name: $('#ordName').value.trim(),
        mobile: $('#ordMobile').value.trim(),
        addr: `${area} — ${addr}`,
        pkgName: pkg ? pkg.name : '',
        price: pkg ? pkg.price : 0
      });
      $('#orderFeedback').innerHTML = `
        <div class="alert-box alert-ok">
          <strong>${L('আবেদন সফলভাবে জমা হয়েছে!', 'Request submitted successfully!')}</strong>
          ${L(
            `আপনার অর্ডার নম্বর <span class="mono">${esc(order.id)}</span>। এটি অ্যাডমিন প্যানেলের (১৬. টেকনিশিয়ান ও ইনস্টলেশন) মডিউলে যুক্ত হয়েছে।`,
            `Reference ID <span class="mono">${esc(order.id)}</span>. This request now appears in Admin Panel → Module 16 (Installations).`
          )}
        </div>
      `;
      e.target.reset();
      showToast(L(`নতুন সংযোগের আবেদন জমা হয়েছে (${order.id})`, `Connection request saved (${order.id})`));
    });

    // Complaint submit
    $('#complaintForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = D.addComplaint({
        custQuery: $('#cmpCust').value.trim(),
        cat: $('#cmpCat').value,
        desc: $('#cmpDesc').value.trim()
      });
      $('#complaintFeedback').innerHTML = `
        <div class="alert-box alert-ok">
          <strong>${L('সাপোর্ট টিকিট তৈরি হয়েছে!', 'Support ticket created!')}</strong>
          ${L(
            `টিকিট নম্বর <span class="mono">${esc(res.ticket.id)}</span> (${esc(res.ticket.cat)})। এটি অ্যাডমিন প্যানেলের (১৫. গ্রাহক অভিযোগ) মডিউলে যুক্ত হয়েছে।`,
            `Ticket ID <span class="mono">${esc(res.ticket.id)}</span> (${esc(res.ticket.cat)}). It now appears in Admin Panel → Module 15 (Complaints).`
          )}
        </div>
      `;
      e.target.reset();
      showToast(L(`অভিযোগ টিকিট তৈরি হয়েছে (${res.ticket.id})`, `Support ticket created (${res.ticket.id})`));
    });

    // Reset demo data
    $('#resetDemoBtn').addEventListener('click', () => {
      D.resetDemo();
      activeLookupId = '';
      $('#lookupResult').innerHTML = '';
      $('#orderFeedback').innerHTML = '';
      $('#complaintFeedback').innerHTML = '';
      renderAll();
      showToast(L('ডেমো ডেটা পুনরায় সেট করা হয়েছে', 'Demo data restored to defaults'));
    });

    // Change Password buttons
    const doChangePass = (e) => {
      if (e) e.preventDefault();
      const mob = $('#mobileNav');
      if (mob) mob.classList.remove('open');
      const mb = $('#mobileMenuBtn');
      if (mb) mb.setAttribute('aria-expanded', 'false');
      if (window.ISPAuth && window.ISPAuth.openChangePasswordModal) {
        window.ISPAuth.openChangePasswordModal();
      }
    };
    if ($('#changePassBtn')) $('#changePassBtn').addEventListener('click', doChangePass);
    if ($('#mobileChangePassBtn')) $('#mobileChangePassBtn').addEventListener('click', doChangePass);

    // Logout buttons
    const doLogout = (e) => {
      if (e) e.preventDefault();
      if (window.ISPAuth) window.ISPAuth.logout();
      const mob = $('#mobileNav');
      if (mob) mob.classList.remove('open');
      const mb = $('#mobileMenuBtn');
      if (mb) mb.setAttribute('aria-expanded', 'false');
    };
    if ($('#logoutBtn')) $('#logoutBtn').addEventListener('click', doLogout);
    if ($('#mobileLogoutBtn')) $('#mobileLogoutBtn').addEventListener('click', doLogout);

    // Cross-tab sync when admin.html updates localStorage
    window.addEventListener('storage', (e) => {
      if (e.key === D.KEY) renderAll();
    });
  }

  initTheme();
  renderAll();
  bindEvents();
})();
