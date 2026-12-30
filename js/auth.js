/* Client-side Authentication Gate for Surma Network BD / ISP Manager Pro.
 * Protects both index.html and admin.html from casual browsing without credentials.
 * NOTE: Because GitHub Pages serves static files publicly, true server-side
 * protection requires private hosting or an edge auth proxy (e.g. Cloudflare Access).
 */
(function () {
  'use strict';

  var AUTH_SALT = 'surma-isp-pro-v1:';
  // SHA-256(AUTH_SALT + username.trim().toLowerCase() + ':' + password)
  // To rotate credentials, run in browser console:
  //   await ISPAuth.computeHash('NewUser', 'NewPassword')
  // and replace EXPECTED_CRED_HASH below.
  var EXPECTED_CRED_HASH = '7cfbb1067fbb652e1102987d3972152485987a746daa487845d0d808f5fcd71f';

  var SESSION_KEY = 'isp_pro_auth_session_v1';
  var OVERRIDE_KEY = 'isp_pro_auth_override_v1';
  var ATTEMPT_KEY = 'isp_pro_auth_attempts_v1';
  var THEME_KEY = 'surma_site_theme';
  var LANG_KEY = 'isp_pro_auth_lang_v1';
  var SESSION_TTL_MS = 12 * 60 * 60 * 1000;      // 12 hours (sessionStorage)
  var REMEMBER_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days (localStorage)
  var MAX_ATTEMPTS = 5;
  var LOCKOUT_MS = 30 * 1000;                    // 30 seconds after 5 wrong tries
  var MIN_PASS_LEN = 6;

  var I18N = {
    bn: {
      title: 'সুরমা নেটওয়ার্ক বিডি',
      subtitle: 'ISP Manager Pro • সুরক্ষিত প্রবেশদ্বার',
      desc: 'এই ওয়েবসাইটে ব্রাউজ করতে আপনার ইউজার আইডি ও পাসওয়ার্ড দিয়ে লগইন করুন।',
      userLabel: 'ইউজার আইডি',
      userPlaceholder: 'ইউজার আইডি লিখুন',
      passLabel: 'পাসওয়ার্ড',
      passPlaceholder: 'পাসওয়ার্ড লিখুন',
      remember: 'এই ব্রাউজারে ৭ দিন লগইন মনে রাখুন',
      submit: 'লগইন করুন',
      verifying: 'যাচাই হচ্ছে...',
      showPass: 'পাসওয়ার্ড দেখুন',
      hidePass: 'পাসওয়ার্ড লুকান',
      errEmpty: 'ইউজার আইডি ও পাসওয়ার্ড উভয়ই লিখুন।',
      errInvalid: 'ইউজার আইডি অথবা পাসওয়ার্ড ভুল। বাকি চেষ্টা: ',
      errLocked: 'অনেকবার ভুল চেষ্টা হয়েছে। অনুগ্রহ করে অপেক্ষা করুন: ',
      secUnit: ' সেকেন্ড',
      note: 'নিরাপত্তা যাচাই • অনুমোদিত ব্যবহারকারীদের জন্য',
      cpTitle: 'ইউজার আইডি ও পাসওয়ার্ড পরিবর্তন',
      cpSub: 'বর্তমান পাসওয়ার্ড যাচাই করে নতুন লগইন তথ্য সেট করুন।',
      cpBadgeDefault: 'মোড: ডিফল্ট (GitHub) পাসওয়ার্ড',
      cpBadgeCustom: 'মোড: এই ব্রাউজারে কাস্টম পাসওয়ার্ড চালু',
      cpCurUser: 'বর্তমান ইউজার আইডি',
      cpCurPass: 'বর্তমান পাসওয়ার্ড',
      cpCurPassPh: 'বর্তমান পাসওয়ার্ড লিখুন',
      cpNewUser: 'নতুন ইউজার আইডি (ঐচ্ছিক)',
      cpNewUserPh: 'ফাঁকা রাখলে আগেরটাই থাকবে',
      cpNewPass: 'নতুন পাসওয়ার্ড',
      cpNewPassPh: 'কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড',
      cpConfirmPass: 'নতুন পাসওয়ার্ড নিশ্চিত করুন',
      cpConfirmPassPh: 'নতুন পাসওয়ার্ড আবার লিখুন',
      cpSave: 'পাসওয়ার্ড সংরক্ষণ করুন',
      cpSaving: 'সংরক্ষণ হচ্ছে...',
      cpReset: 'ডিফল্টে ফিরুন',
      cpClose: 'বন্ধ করুন',
      cpErrFields: 'বর্তমান ইউজার আইডি, বর্তমান পাসওয়ার্ড এবং নতুন পাসওয়ার্ড লিখুন।',
      cpErrShort: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
      cpErrMismatch: 'নতুন পাসওয়ার্ড দুটি মেলেনি।',
      cpErrCurrent: 'বর্তমান ইউজার আইডি অথবা পাসওয়ার্ড ভুল।',
      cpErrResetNeedCur: 'ডিফল্টে ফিরতে আগে বর্তমান ইউজার আইডি ও পাসওয়ার্ড লিখুন।',
      cpOkSaved: 'সফল! নতুন পাসওয়ার্ড এই ব্রাউজারে চালু হয়েছে।',
      cpOkReset: 'রিসেট সম্পন্ন! এখন ডিফল্ট (GitHub) পাসওয়ার্ড চালু আছে।',
      cpSyncTitle: 'সব ডিভাইসে স্থায়ীভাবে পরিবর্তন করতে:',
      cpSyncDesc: 'যেহেতু GitHub Pages-এ কোনো সার্ভার নেই, উপরের পরিবর্তন শুধু এই ব্রাউজারেই কাজ করবে। অন্য সব ফোন/কম্পিউটারেও নতুন পাসওয়ার্ড চালু করতে নিচের লাইনটি js/auth.js-এ বদলে GitHub-এ সেভ করুন:',
      cpCopy: 'কপি করুন',
      cpCopied: 'কপি হয়েছে ✓',
      cpHintBrowser: 'এই পরিবর্তন সাথে সাথে এই ব্রাউজারে কার্যকর হবে।'
    },
    en: {
      title: 'Surma Network BD',
      subtitle: 'ISP Manager Pro • Protected Access',
      desc: 'Sign in with your User ID and password to browse this website.',
      userLabel: 'User ID',
      userPlaceholder: 'Enter User ID',
      passLabel: 'Password',
      passPlaceholder: 'Enter Password',
      remember: 'Keep me signed in for 7 days',
      submit: 'Sign In',
      verifying: 'Verifying...',
      showPass: 'Show password',
      hidePass: 'Hide password',
      errEmpty: 'Please enter both User ID and password.',
      errInvalid: 'Invalid User ID or password. Attempts left: ',
      errLocked: 'Too many failed attempts. Please wait: ',
      secUnit: 's',
      note: 'Protected portal • Authorized access only',
      cpTitle: 'Change User ID & Password',
      cpSub: 'Verify your current password to set new login credentials.',
      cpBadgeDefault: 'Active: Default (GitHub) password',
      cpBadgeCustom: 'Active: Custom password in this browser',
      cpCurUser: 'Current User ID',
      cpCurPass: 'Current Password',
      cpCurPassPh: 'Enter current password',
      cpNewUser: 'New User ID (optional)',
      cpNewUserPh: 'Leave blank to keep current ID',
      cpNewPass: 'New Password',
      cpNewPassPh: 'At least 6 characters',
      cpConfirmPass: 'Confirm New Password',
      cpConfirmPassPh: 'Re-enter new password',
      cpSave: 'Save Password',
      cpSaving: 'Saving...',
      cpReset: 'Reset to Default',
      cpClose: 'Close',
      cpErrFields: 'Please enter current User ID, current password, and new password.',
      cpErrShort: 'New password must be at least 6 characters long.',
      cpErrMismatch: 'The new passwords do not match.',
      cpErrCurrent: 'Current User ID or password is incorrect.',
      cpErrResetNeedCur: 'Enter your current User ID and password to reset to default.',
      cpOkSaved: 'Updated! The new password is active in this browser.',
      cpOkReset: 'Reset complete! Default (GitHub) password is active again.',
      cpSyncTitle: 'To apply permanently on all devices:',
      cpSyncDesc: 'Because GitHub Pages has no server, the change above applies to this browser only. To use it across all devices, replace this line in js/auth.js on GitHub:',
      cpCopy: 'Copy',
      cpCopied: 'Copied ✓',
      cpHintBrowser: 'Changes take effect immediately in this browser.'
    }
  };

  /* Pure-JS SHA-256 fallback (used when crypto.subtle is unavailable, e.g. file:// or plain HTTP LAN). */
  function sha256Fallback(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    var bytes = [];
    var encoded = unescape(encodeURIComponent(ascii));
    for (var i = 0; i < encoded.length; i++) bytes.push(encoded.charCodeAt(i));

    var mathPow = Math.pow;
    var maxWord = mathPow(2, 32);
    var lengthProperty = 'length';
    var result = '';
    var words = [];
    var bitLength = bytes[lengthProperty] * 8;

    var hash = [];
    var k = [];
    var primeCounter = 0;
    var isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (var j = 0; j < 313; j += candidate) isComposite[j] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    bytes.push(0x80);
    while (bytes[lengthProperty] % 64 !== 56) bytes.push(0);
    for (var b = 0; b < bytes[lengthProperty]; b++) {
      words[b >> 2] |= bytes[b] << (((3 - b) % 4) * 8);
    }
    words[words[lengthProperty]] = (bitLength / maxWord) | 0;
    words[words[lengthProperty]] = bitLength;

    for (var idx = 0; idx < words[lengthProperty]; ) {
      var w = words.slice(idx, (idx += 16));
      var oldHash = hash.slice(0);
      hash = hash.slice(0, 8);
      for (var t = 0; t < 64; t++) {
        var w15 = w[t - 15], w2 = w[t - 2];
        var a = hash[0], e = hash[4];
        var temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[t] +
          (w[t] =
            t < 16
              ? w[t]
              : (w[t - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[t - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        var temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (var h = 0; h < 8; h++) hash[h] = (hash[h] + oldHash[h]) | 0;
    }

    for (var m = 0; m < 8; m++) {
      for (var n = 3; n >= 0; n--) {
        var val = (hash[m] >> (n * 8)) & 255;
        result += (val < 16 ? '0' : '') + val.toString(16);
      }
    }
    return result;
  }

  function sha256Hex(text) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      var data = new TextEncoder().encode(text);
      return window.crypto.subtle.digest('SHA-256', data).then(function (buf) {
        var arr = Array.prototype.slice.call(new Uint8Array(buf));
        return arr
          .map(function (b) {
            return (b < 16 ? '0' : '') + b.toString(16);
          })
          .join('');
      });
    }
    return Promise.resolve(sha256Fallback(text));
  }

  function computeHash(username, password) {
    var normUser = String(username || '').trim().toLowerCase();
    return sha256Hex(AUTH_SALT + normUser + ':' + String(password || ''));
  }

  /* Constant-time string comparison. */
  function safeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    var diff = 0;
    for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }

  function randomToken() {
    var arr = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (var i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.prototype.slice
      .call(arr)
      .map(function (b) {
        return (b < 16 ? '0' : '') + b.toString(16);
      })
      .join('');
  }

  function getOverride() {
    try {
      var raw = window.localStorage.getItem(OVERRIDE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.hash !== 'string' || !/^[a-f0-9]{64}$/.test(parsed.hash)) {
        window.localStorage.removeItem(OVERRIDE_KEY);
        return null;
      }
      // If js/auth.js default hash changed on GitHub, discard old local override automatically.
      if (parsed.baseVersion !== EXPECTED_CRED_HASH.slice(0, 12)) {
        window.localStorage.removeItem(OVERRIDE_KEY);
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function saveOverride(newHash, newUser) {
    try {
      window.localStorage.setItem(
        OVERRIDE_KEY,
        JSON.stringify({
          hash: newHash,
          user: String(newUser || '').trim(),
          baseVersion: EXPECTED_CRED_HASH.slice(0, 12),
          updatedAt: new Date().toISOString()
        })
      );
      return true;
    } catch (e) {
      return false;
    }
  }

  function clearOverride() {
    try {
      window.localStorage.removeItem(OVERRIDE_KEY);
    } catch (e) {}
  }

  function getActiveCredHash() {
    var ov = getOverride();
    return ov ? ov.hash : EXPECTED_CRED_HASH;
  }

  function readSessionRaw(store) {
    try {
      var raw = store.getItem(SESSION_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.token || !parsed.exp || parsed.exp < Date.now()) {
        store.removeItem(SESSION_KEY);
        return null;
      }
      if (parsed.v !== getActiveCredHash().slice(0, 12)) {
        store.removeItem(SESSION_KEY);
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function getSession() {
    return readSessionRaw(window.sessionStorage) || readSessionRaw(window.localStorage);
  }

  function isRememberedSession() {
    return !!readSessionRaw(window.localStorage);
  }

  function saveSession(username, remember) {
    var ttl = remember ? REMEMBER_TTL_MS : SESSION_TTL_MS;
    var payload = JSON.stringify({
      user: String(username || '').trim(),
      token: randomToken(),
      v: getActiveCredHash().slice(0, 12),
      rem: !!remember,
      exp: Date.now() + ttl
    });
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
      window.localStorage.removeItem(SESSION_KEY);
      (remember ? window.localStorage : window.sessionStorage).setItem(SESSION_KEY, payload);
    } catch (e) {}
  }

  function clearSession() {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
      window.localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  function getAttempts() {
    try {
      var raw = window.localStorage.getItem(ATTEMPT_KEY);
      if (!raw) return { count: 0, lockUntil: 0 };
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.count !== 'number') return { count: 0, lockUntil: 0 };
      if (parsed.lockUntil && parsed.lockUntil < Date.now()) {
        window.localStorage.removeItem(ATTEMPT_KEY);
        return { count: 0, lockUntil: 0 };
      }
      return { count: parsed.count, lockUntil: parsed.lockUntil || 0 };
    } catch (e) {
      return { count: 0, lockUntil: 0 };
    }
  }

  function setAttempts(count, lockUntil) {
    try {
      window.localStorage.setItem(ATTEMPT_KEY, JSON.stringify({ count: count, lockUntil: lockUntil || 0 }));
    } catch (e) {}
  }

  function clearAttempts() {
    try {
      window.localStorage.removeItem(ATTEMPT_KEY);
    } catch (e) {}
  }

  function getLang() {
    try {
      var saved = window.localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'bn') return saved;
    } catch (e) {}
    return 'bn';
  }

  function setLang(lang) {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch (e) {}
  }

  function initTheme() {
    try {
      var saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'dark') document.documentElement.classList.add('dark');
      else if (saved === 'light') document.documentElement.classList.remove('dark');
    } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById('ispAuthStyles')) return;
    var css = [
      'html.isp-auth-locked, html.isp-auth-locked body { overflow: hidden !important; height: 100% !important; }',
      'html.isp-auth-locked body > :not(#ispAuthGate) { display: none !important; }',
      '#ispAuthGate {',
      '  position: fixed; inset: 0; z-index: 2147483647;',
      '  display: flex; align-items: center; justify-content: center;',
      '  padding: 20px;',
      '  font-family: "Hind Siliguri", "Inter", system-ui, -apple-system, sans-serif;',
      '  background: radial-gradient(1100px 620px at 18% 12%, rgba(11,110,99,0.16), transparent 58%),',
      '              radial-gradient(900px 540px at 88% 88%, rgba(37,99,235,0.12), transparent 56%),',
      '              #f1f5f9;',
      '  color: #0f172a;',
      '  box-sizing: border-box;',
      '}',
      'html.dark #ispAuthGate {',
      '  background: radial-gradient(1100px 620px at 18% 12%, rgba(20,184,166,0.16), transparent 58%),',
      '              radial-gradient(900px 540px at 88% 88%, rgba(59,130,246,0.14), transparent 56%),',
      '  #0b1120;',
      '  color: #f1f5f9;',
      '}',
      '#ispAuthGate * { box-sizing: border-box; }',
      '.isp-auth-card {',
      '  width: 100%; max-width: 410px;',
      '  background: #ffffff;',
      '  border: 1px solid #e2e8f0;',
      '  border-radius: 20px;',
      '  padding: 28px 26px 22px;',
      '  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.14);',
      '  position: relative;',
      '}',
      'html.dark .isp-auth-card {',
      '  background: #111827;',
      '  border-color: #1f2937;',
      '  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);',
      '}',
      '.isp-auth-topbar {',
      '  display: flex; align-items: center; justify-content: flex-end; gap: 8px;',
      '  margin-bottom: 10px;',
      '}',
      '.isp-auth-chip {',
      '  border: 1px solid #cbd5e1; background: #f8fafc; color: #334155;',
      '  border-radius: 8px; padding: 4px 10px; font-size: 12px; font-weight: 600;',
      '  cursor: pointer; line-height: 1.4; transition: border-color .15s, background .15s;',
      '}',
      '.isp-auth-chip:hover { border-color: #0b6e63; color: #0b6e63; }',
      'html.dark .isp-auth-chip { border-color: #334155; background: #1e293b; color: #e2e8f0; }',
      'html.dark .isp-auth-chip:hover { border-color: #2dd4bf; color: #2dd4bf; }',
      '.isp-auth-brand {',
      '  display: flex; flex-direction: column; align-items: center; text-align: center;',
      '  margin-bottom: 20px;',
      '}',
      '.isp-auth-logo {',
      '  width: 54px; height: 54px; border-radius: 16px;',
      '  background: linear-gradient(135deg, #0b6e63 0%, #0f766e 60%, #14b8a6 100%);',
      '  color: #ffffff; display: flex; align-items: center; justify-content: center;',
      '  margin-bottom: 12px;',
      '  box-shadow: 0 10px 24px rgba(11, 110, 99, 0.28);',
      '}',
      '.isp-auth-title { margin: 0; font-size: 21px; font-weight: 700; letter-spacing: -0.01em; }',
      '.isp-auth-sub { margin: 2px 0 0; font-size: 12.5px; font-weight: 600; color: #0b6e63; }',
      'html.dark .isp-auth-sub { color: #2dd4bf; }',
      '.isp-auth-desc { margin: 10px 0 0; font-size: 13.5px; color: #475569; line-height: 1.5; }',
      'html.dark .isp-auth-desc { color: #94a3b8; }',
      '.isp-auth-field { margin-bottom: 14px; }',
      '.isp-auth-label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 6px; color: inherit; }',
      '.isp-auth-input-wrap { position: relative; display: flex; align-items: center; }',
      '.isp-auth-input {',
      '  width: 100%; padding: 11px 13px; border-radius: 11px;',
      '  border: 1.5px solid #cbd5e1; background: #f8fafc; color: #0f172a;',
      '  font-size: 14.5px; font-family: inherit; outline: none;',
      '  transition: border-color .15s, box-shadow .15s, background .15s;',
      '}',
      '.isp-auth-input.has-toggle { padding-right: 44px; }',
      '.isp-auth-input:focus {',
      '  border-color: #0b6e63; background: #ffffff;',
      '  box-shadow: 0 0 0 3px rgba(11, 110, 99, 0.16);',
      '}',
      'html.dark .isp-auth-input { border-color: #334155; background: #0f172a; color: #f8fafc; }',
      'html.dark .isp-auth-input:focus {',
      '  border-color: #2dd4bf; background: #0f172a;',
      '  box-shadow: 0 0 0 3px rgba(45, 212, 191, 0.2);',
      '}',
      '.isp-auth-eye {',
      '  position: absolute; right: 6px; width: 34px; height: 34px;',
      '  border: none; background: transparent; color: #64748b;',
      '  border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center;',
      '}',
      '.isp-auth-eye:hover { background: rgba(100,116,139,0.12); color: #0f172a; }',
      'html.dark .isp-auth-eye { color: #94a3b8; }',
      'html.dark .isp-auth-eye:hover { color: #f8fafc; background: rgba(148,163,184,0.14); }',
      '.isp-auth-row {',
      '  display: flex; align-items: center; justify-content: space-between;',
      '  margin: 4px 0 14px; font-size: 13px; color: #475569;',
      '}',
      'html.dark .isp-auth-row { color: #94a3b8; }',
      '.isp-auth-check { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; }',
      '.isp-auth-check input { width: 15px; height: 15px; accent-color: #0b6e63; cursor: pointer; }',
      '.isp-auth-err {',
      '  min-height: 20px; margin-bottom: 12px; padding: 0 2px;',
      '  font-size: 12.8px; font-weight: 600; color: #dc2626;',
      '}',
      'html.dark .isp-auth-err { color: #f87171; }',
      '.isp-auth-btn {',
      '  width: 100%; padding: 12px 16px; border: none; border-radius: 11px;',
      '  background: linear-gradient(135deg, #0b6e63 0%, #0f766e 100%);',
      '  color: #ffffff; font-size: 15px; font-weight: 700; font-family: inherit;',
      '  cursor: pointer; transition: transform .1s, box-shadow .15s, opacity .15s;',
      '  box-shadow: 0 8px 20px rgba(11, 110, 99, 0.25);',
      '}',
      '.isp-auth-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 12px 24px rgba(11, 110, 99, 0.32); }',
      '.isp-auth-btn:active:not(:disabled) { transform: translateY(0); }',
      '.isp-auth-btn:disabled { opacity: 0.6; cursor: not-allowed; }',
      '.isp-auth-foot {',
      '  margin-top: 18px; padding-top: 14px; border-top: 1px solid #e2e8f0;',
      '  text-align: center; font-size: 11.8px; color: #64748b;',
      '  display: flex; align-items: center; justify-content: center; gap: 6px;',
      '}',
      'html.dark .isp-auth-foot { border-top-color: #1f2937; color: #64748b; }',
      '@keyframes ispAuthShake {',
      '  0%, 100% { transform: translateX(0); }',
      '  20%, 60% { transform: translateX(-6px); }',
      '  40%, 80% { transform: translateX(6px); }',
      '}',
      '.isp-auth-shake { animation: ispAuthShake 0.32s ease; }',
      '#ispAuthChangeModal {',
      '  position: fixed; inset: 0; z-index: 2147483646;',
      '  display: flex; align-items: center; justify-content: center;',
      '  padding: 18px; overflow-y: auto;',
      '  background: rgba(15, 23, 42, 0.56); backdrop-filter: blur(5px);',
      '  font-family: "Hind Siliguri", "Inter", system-ui, -apple-system, sans-serif;',
      '  color: #0f172a;',
      '}',
      'html.dark #ispAuthChangeModal { background: rgba(2, 6, 23, 0.72); color: #f1f5f9; }',
      '#ispAuthChangeModal * { box-sizing: border-box; }',
      '.isp-cp-card {',
      '  width: 100%; max-width: 460px; max-height: calc(100vh - 36px); overflow-y: auto;',
      '  background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px;',
      '  padding: 22px 22px 20px; box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);',
      '}',
      'html.dark .isp-cp-card { background: #111827; border-color: #1f2937; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6); }',
      '.isp-cp-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px; }',
      '.isp-cp-head-left { display: flex; align-items: center; gap: 11px; min-width: 0; }',
      '.isp-cp-icon {',
      '  width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0;',
      '  background: linear-gradient(135deg, #0b6e63 0%, #14b8a6 100%);',
      '  color: #fff; display: flex; align-items: center; justify-content: center;',
      '}',
      '.isp-cp-title { margin: 0; font-size: 17.5px; font-weight: 700; line-height: 1.25; }',
      '.isp-cp-sub { margin: 2px 0 0; font-size: 12.5px; color: #64748b; }',
      'html.dark .isp-cp-sub { color: #94a3b8; }',
      '.isp-cp-close {',
      '  width: 32px; height: 32px; border-radius: 9px; border: 1px solid #cbd5e1;',
      '  background: #f8fafc; color: #475569; font-size: 15px; font-weight: 700;',
      '  cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center;',
      '}',
      '.isp-cp-close:hover { border-color: #dc2626; color: #dc2626; }',
      'html.dark .isp-cp-close { border-color: #334155; background: #1e293b; color: #cbd5e1; }',
      '.isp-cp-badge {',
      '  display: inline-flex; align-items: center; gap: 6px;',
      '  padding: 5px 10px; border-radius: 999px; margin-bottom: 14px;',
      '  font-size: 12px; font-weight: 600;',
      '  background: #f1f5f9; color: #334155; border: 1px solid #e2e8f0;',
      '}',
      '.isp-cp-badge.is-custom { background: rgba(11,110,99,0.1); color: #0b6e63; border-color: rgba(11,110,99,0.28); }',
      'html.dark .isp-cp-badge { background: #1e293b; color: #cbd5e1; border-color: #334155; }',
      'html.dark .isp-cp-badge.is-custom { background: rgba(20,184,166,0.16); color: #2dd4bf; border-color: rgba(45,212,191,0.3); }',
      '.isp-cp-msg { min-height: 20px; margin-bottom: 10px; font-size: 12.8px; font-weight: 600; }',
      '.isp-cp-msg.is-err { color: #dc2626; }',
      'html.dark .isp-cp-msg.is-err { color: #f87171; }',
      '.isp-cp-msg.is-ok { color: #15803d; background: rgba(22,163,74,0.1); border: 1px solid rgba(22,163,74,0.28); padding: 8px 11px; border-radius: 10px; }',
      'html.dark .isp-cp-msg.is-ok { color: #4ade80; background: rgba(34,197,94,0.14); border-color: rgba(74,222,128,0.3); }',
      '.isp-cp-actions { display: flex; gap: 9px; align-items: center; margin-top: 4px; }',
      '.isp-cp-actions .isp-auth-btn { flex: 1; }',
      '.isp-cp-btn-sec {',
      '  padding: 11px 14px; border-radius: 11px; border: 1px solid #cbd5e1;',
      '  background: #f8fafc; color: #334155; font-size: 13.5px; font-weight: 600;',
      '  font-family: inherit; cursor: pointer; white-space: nowrap;',
      '}',
      '.isp-cp-btn-sec:hover:not(:disabled) { border-color: #dc2626; color: #dc2626; }',
      '.isp-cp-btn-sec:disabled { opacity: 0.55; cursor: not-allowed; }',
      'html.dark .isp-cp-btn-sec { border-color: #334155; background: #1e293b; color: #e2e8f0; }',
      '.isp-cp-hint { margin: 10px 0 0; font-size: 12px; color: #64748b; }',
      '.isp-cp-sync {',
      '  margin-top: 14px; padding: 12px; border-radius: 12px;',
      '  background: #f8fafc; border: 1px solid #cbd5e1;',
      '}',
      'html.dark .isp-cp-sync { background: #0f172a; border-color: #334155; }',
      '.isp-cp-sync-title { font-size: 12.8px; font-weight: 700; margin: 0 0 4px; color: #0f172a; }',
      'html.dark .isp-cp-sync-title { color: #f1f5f9; }',
      '.isp-cp-sync-desc { font-size: 12px; color: #475569; margin: 0 0 8px; line-height: 1.45; }',
      'html.dark .isp-cp-sync-desc { color: #94a3b8; }',
      '.isp-cp-code-row { display: flex; gap: 7px; align-items: stretch; }',
      '.isp-cp-code {',
      '  flex: 1; min-width: 0; padding: 8px 10px; border-radius: 8px;',
      '  border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a;',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px;',
      '}',
      'html.dark .isp-cp-code { border-color: #334155; background: #1e293b; color: #e2e8f0; }',
      '.isp-cp-copy {',
      '  padding: 0 12px; border-radius: 8px; border: 1px solid #0b6e63;',
      '  background: #0b6e63; color: #fff; font-size: 12px; font-weight: 600;',
      '  font-family: inherit; cursor: pointer; white-space: nowrap;',
      '}',
      '.isp-cp-copy:hover { background: #0f766e; }'
    ].join('\n');

    var style = document.createElement('style');
    style.id = 'ispAuthStyles';
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  var lockTimer = null;

  function renderGate() {
    if (document.getElementById('ispAuthGate')) return;
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', renderGate, { once: true });
      return;
    }

    var lang = getLang();
    var gate = document.createElement('div');
    gate.id = 'ispAuthGate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.innerHTML =
      '<div class="isp-auth-card" id="ispAuthCard">' +
      '  <div class="isp-auth-topbar">' +
      '    <button type="button" class="isp-auth-chip" id="ispAuthLangBtn">EN</button>' +
      '    <button type="button" class="isp-auth-chip" id="ispAuthThemeBtn" aria-label="Toggle theme">🌙</button>' +
      '  </div>' +
      '  <div class="isp-auth-brand">' +
      '    <div class="isp-auth-logo" aria-hidden="true">' +
      '      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
      '        <rect x="3" y="11" width="18" height="11" rx="2"/>' +
      '        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>' +
      '      </svg>' +
      '    </div>' +
      '    <h1 class="isp-auth-title" id="ispAuthTitle"></h1>' +
      '    <div class="isp-auth-sub" id="ispAuthSub"></div>' +
      '    <p class="isp-auth-desc" id="ispAuthDesc"></p>' +
      '  </div>' +
      '  <form id="ispAuthForm" novalidate>' +
      '    <div class="isp-auth-field">' +
      '      <label class="isp-auth-label" for="ispAuthUser" id="ispAuthUserLbl"></label>' +
      '      <div class="isp-auth-input-wrap">' +
      '        <input type="text" id="ispAuthUser" class="isp-auth-input" autocomplete="username" autocapitalize="none" spellcheck="false" required>' +
      '      </div>' +
      '    </div>' +
      '    <div class="isp-auth-field">' +
      '      <label class="isp-auth-label" for="ispAuthPass" id="ispAuthPassLbl"></label>' +
      '      <div class="isp-auth-input-wrap">' +
      '        <input type="password" id="ispAuthPass" class="isp-auth-input has-toggle" autocomplete="current-password" required>' +
      '        <button type="button" class="isp-auth-eye" id="ispAuthEyeBtn" aria-label="Show password">' +
      '          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" id="ispAuthEyeIcon">' +
      '            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>' +
      '            <circle cx="12" cy="12" r="3"/>' +
      '          </svg>' +
      '        </button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="isp-auth-row">' +
      '      <label class="isp-auth-check">' +
      '        <input type="checkbox" id="ispAuthRemember">' +
      '        <span id="ispAuthRememberLbl"></span>' +
      '      </label>' +
      '    </div>' +
      '    <div class="isp-auth-err" id="ispAuthErr" aria-live="polite"></div>' +
      '    <button type="submit" class="isp-auth-btn" id="ispAuthSubmit"></button>' +
      '  </form>' +
      '  <div class="isp-auth-foot">' +
      '    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' +
      '    </svg>' +
      '    <span id="ispAuthFoot"></span>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(gate);

    var card = document.getElementById('ispAuthCard');
    var form = document.getElementById('ispAuthForm');
    var userInput = document.getElementById('ispAuthUser');
    var passInput = document.getElementById('ispAuthPass');
    var rememberInput = document.getElementById('ispAuthRemember');
    var errEl = document.getElementById('ispAuthErr');
    var submitBtn = document.getElementById('ispAuthSubmit');
    var eyeBtn = document.getElementById('ispAuthEyeBtn');
    var eyeIcon = document.getElementById('ispAuthEyeIcon');
    var langBtn = document.getElementById('ispAuthLangBtn');
    var themeBtn = document.getElementById('ispAuthThemeBtn');

    function applyText() {
      var L = I18N[lang];
      document.getElementById('ispAuthTitle').textContent = L.title;
      document.getElementById('ispAuthSub').textContent = L.subtitle;
      document.getElementById('ispAuthDesc').textContent = L.desc;
      document.getElementById('ispAuthUserLbl').textContent = L.userLabel;
      userInput.placeholder = L.userPlaceholder;
      document.getElementById('ispAuthPassLbl').textContent = L.passLabel;
      passInput.placeholder = L.passPlaceholder;
      document.getElementById('ispAuthRememberLbl').textContent = L.remember;
      submitBtn.textContent = L.submit;
      document.getElementById('ispAuthFoot').textContent = L.note;
      langBtn.textContent = lang === 'bn' ? 'EN' : 'বাংলা';
      eyeBtn.setAttribute('aria-label', passInput.type === 'password' ? L.showPass : L.hidePass);
      themeBtn.textContent = document.documentElement.classList.contains('dark') ? '☀️' : '🌙';
    }

    function stopLockTimer() {
      if (lockTimer) {
        clearInterval(lockTimer);
        lockTimer = null;
      }
    }

    function updateLockoutUI() {
      var st = getAttempts();
      var remainMs = st.lockUntil - Date.now();
      if (remainMs > 0) {
        var secs = Math.ceil(remainMs / 1000);
        submitBtn.disabled = true;
        errEl.textContent = I18N[lang].errLocked + secs + I18N[lang].secUnit;
        if (!lockTimer) {
          lockTimer = setInterval(function () {
            var left = getAttempts().lockUntil - Date.now();
            if (left <= 0) {
              stopLockTimer();
              submitBtn.disabled = false;
              errEl.textContent = '';
            } else {
              errEl.textContent = I18N[lang].errLocked + Math.ceil(left / 1000) + I18N[lang].secUnit;
            }
          }, 500);
        }
        return true;
      }
      stopLockTimer();
      submitBtn.disabled = false;
      return false;
    }

    var lastErr = null;
    function renderLastErr() {
      if (!lastErr) return;
      if (lastErr.type === 'empty') errEl.textContent = I18N[lang].errEmpty;
      else if (lastErr.type === 'invalid') errEl.textContent = I18N[lang].errInvalid + lastErr.left;
    }

    function shake() {
      card.classList.remove('isp-auth-shake');
      void card.offsetWidth;
      card.classList.add('isp-auth-shake');
    }

    langBtn.addEventListener('click', function () {
      lang = lang === 'bn' ? 'en' : 'bn';
      setLang(lang);
      applyText();
      if (!updateLockoutUI()) renderLastErr();
    });

    themeBtn.addEventListener('click', function () {
      var dark = document.documentElement.classList.toggle('dark');
      try {
        window.localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
      } catch (e) {}
      applyText();
    });

    eyeBtn.addEventListener('click', function () {
      var isHidden = passInput.type === 'password';
      passInput.type = isHidden ? 'text' : 'password';
      eyeIcon.innerHTML = isHidden
        ? '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>'
        : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
      applyText();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (updateLockoutUI()) {
        shake();
        return;
      }
      var u = userInput.value.trim();
      var p = passInput.value;
      if (!u || !p) {
        lastErr = { type: 'empty' };
        renderLastErr();
        shake();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = I18N[lang].verifying;
      lastErr = null;
      errEl.textContent = '';

      computeHash(u, p)
        .then(function (digest) {
          if (safeEqual(digest, getActiveCredHash())) {
            clearAttempts();
            stopLockTimer();
            saveSession(u, !!rememberInput.checked);
            document.documentElement.classList.remove('isp-auth-locked');
            gate.remove();
            window.dispatchEvent(new CustomEvent('isp-auth-unlocked', { detail: { user: u } }));
          } else {
            var st = getAttempts();
            var nextCount = st.count + 1;
            if (nextCount >= MAX_ATTEMPTS) {
              setAttempts(nextCount, Date.now() + LOCKOUT_MS);
              passInput.value = '';
              submitBtn.textContent = I18N[lang].submit;
              lastErr = null;
              updateLockoutUI();
            } else {
              setAttempts(nextCount, 0);
              passInput.value = '';
              submitBtn.disabled = false;
              submitBtn.textContent = I18N[lang].submit;
              lastErr = { type: 'invalid', left: MAX_ATTEMPTS - nextCount };
              renderLastErr();
            }
            shake();
            passInput.focus();
          }
        })
        .catch(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = I18N[lang].submit;
          lastErr = { type: 'invalid', left: Math.max(0, MAX_ATTEMPTS - getAttempts().count) };
          renderLastErr();
        });
    });

    applyText();
    updateLockoutUI();
    setTimeout(function () {
      userInput.focus();
    }, 30);
  }

  var cpEscHandler = null;

  function closeChangePasswordModal() {
    var existing = document.getElementById('ispAuthChangeModal');
    if (existing) existing.remove();
    if (cpEscHandler) {
      document.removeEventListener('keydown', cpEscHandler);
      cpEscHandler = null;
    }
  }

  function makeEyeSvg(hidden) {
    return hidden
      ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
      : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>';
  }

  function openChangePasswordModal() {
    var sess = getSession();
    if (!sess) {
      enforceLock();
      return;
    }
    injectStyles();
    closeChangePasswordModal();

    var lang = getLang();
    var L = I18N[lang];
    var isCustom = !!getOverride();

    var overlay = document.createElement('div');
    overlay.id = 'ispAuthChangeModal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'ispCpTitle');
    overlay.innerHTML =
      '<div class="isp-cp-card" id="ispCpCard">' +
      '  <div class="isp-cp-head">' +
      '    <div class="isp-cp-head-left">' +
      '      <div class="isp-cp-icon" aria-hidden="true">' +
      '        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
      '          <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>' +
      '        </svg>' +
      '      </div>' +
      '      <div>' +
      '        <h2 class="isp-cp-title" id="ispCpTitle"></h2>' +
      '        <p class="isp-cp-sub" id="ispCpSub"></p>' +
      '      </div>' +
      '    </div>' +
      '    <button type="button" class="isp-cp-close" id="ispCpClose" aria-label="Close">✕</button>' +
      '  </div>' +
      '  <div class="isp-cp-badge' + (isCustom ? ' is-custom' : '') + '" id="ispCpBadge"></div>' +
      '  <form id="ispCpForm" novalidate>' +
      '    <div class="isp-auth-field">' +
      '      <label class="isp-auth-label" for="ispCpCurUser" id="ispCpCurUserLbl"></label>' +
      '      <input type="text" id="ispCpCurUser" class="isp-auth-input" autocomplete="username" autocapitalize="none" spellcheck="false" required>' +
      '    </div>' +
      '    <div class="isp-auth-field">' +
      '      <label class="isp-auth-label" for="ispCpCurPass" id="ispCpCurPassLbl"></label>' +
      '      <div class="isp-auth-input-wrap">' +
      '        <input type="password" id="ispCpCurPass" class="isp-auth-input has-toggle" autocomplete="current-password" required>' +
      '        <button type="button" class="isp-auth-eye" data-cp-eye="ispCpCurPass" aria-label="Toggle password">' +
      '          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + makeEyeSvg(true) + '</svg>' +
      '        </button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="isp-auth-field">' +
      '      <label class="isp-auth-label" for="ispCpNewUser" id="ispCpNewUserLbl"></label>' +
      '      <input type="text" id="ispCpNewUser" class="isp-auth-input" autocomplete="off" autocapitalize="none" spellcheck="false">' +
      '    </div>' +
      '    <div class="isp-auth-field">' +
      '      <label class="isp-auth-label" for="ispCpNewPass" id="ispCpNewPassLbl"></label>' +
      '      <div class="isp-auth-input-wrap">' +
      '        <input type="password" id="ispCpNewPass" class="isp-auth-input has-toggle" autocomplete="new-password" minlength="6" required>' +
      '        <button type="button" class="isp-auth-eye" data-cp-eye="ispCpNewPass" aria-label="Toggle password">' +
      '          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + makeEyeSvg(true) + '</svg>' +
      '        </button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="isp-auth-field">' +
      '      <label class="isp-auth-label" for="ispCpConfirmPass" id="ispCpConfirmPassLbl"></label>' +
      '      <div class="isp-auth-input-wrap">' +
      '        <input type="password" id="ispCpConfirmPass" class="isp-auth-input has-toggle" autocomplete="new-password" minlength="6" required>' +
      '        <button type="button" class="isp-auth-eye" data-cp-eye="ispCpConfirmPass" aria-label="Toggle password">' +
      '          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + makeEyeSvg(true) + '</svg>' +
      '        </button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="isp-cp-msg" id="ispCpMsg" aria-live="polite"></div>' +
      '    <div class="isp-cp-actions">' +
      '      <button type="submit" class="isp-auth-btn" id="ispCpSaveBtn"></button>' +
      '      <button type="button" class="isp-cp-btn-sec" id="ispCpResetBtn"' + (isCustom ? '' : ' style="display:none"') + '></button>' +
      '    </div>' +
      '    <p class="isp-cp-hint" id="ispCpHint"></p>' +
      '  </form>' +
      '  <div class="isp-cp-sync" id="ispCpSync" style="display:none">' +
      '    <div class="isp-cp-sync-title" id="ispCpSyncTitle"></div>' +
      '    <p class="isp-cp-sync-desc" id="ispCpSyncDesc"></p>' +
      '    <div class="isp-cp-code-row">' +
      '      <input type="text" class="isp-cp-code" id="ispCpCode" readonly>' +
      '      <button type="button" class="isp-cp-copy" id="ispCpCopyBtn"></button>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(overlay);

    var curUserEl = document.getElementById('ispCpCurUser');
    var curPassEl = document.getElementById('ispCpCurPass');
    var newUserEl = document.getElementById('ispCpNewUser');
    var newPassEl = document.getElementById('ispCpNewPass');
    var confirmPassEl = document.getElementById('ispCpConfirmPass');
    var msgEl = document.getElementById('ispCpMsg');
    var badgeEl = document.getElementById('ispCpBadge');
    var saveBtn = document.getElementById('ispCpSaveBtn');
    var resetBtn = document.getElementById('ispCpResetBtn');
    var syncBox = document.getElementById('ispCpSync');
    var codeEl = document.getElementById('ispCpCode');
    var copyBtn = document.getElementById('ispCpCopyBtn');
    var closeBtn = document.getElementById('ispCpClose');
    var form = document.getElementById('ispCpForm');

    curUserEl.value = sess.user || '';

    function refreshBadge() {
      var custom = !!getOverride();
      badgeEl.className = 'isp-cp-badge' + (custom ? ' is-custom' : '');
      badgeEl.textContent = custom ? L.cpBadgeCustom : L.cpBadgeDefault;
      resetBtn.style.display = custom ? '' : 'none';
    }

    function setMsg(text, kind) {
      msgEl.className = 'isp-cp-msg' + (kind === 'ok' ? ' is-ok' : kind === 'err' ? ' is-err' : '');
      msgEl.textContent = text || '';
    }

    document.getElementById('ispCpTitle').textContent = L.cpTitle;
    document.getElementById('ispCpSub').textContent = L.cpSub;
    document.getElementById('ispCpCurUserLbl').textContent = L.cpCurUser;
    document.getElementById('ispCpCurPassLbl').textContent = L.cpCurPass;
    curPassEl.placeholder = L.cpCurPassPh;
    document.getElementById('ispCpNewUserLbl').textContent = L.cpNewUser;
    newUserEl.placeholder = L.cpNewUserPh;
    document.getElementById('ispCpNewPassLbl').textContent = L.cpNewPass;
    newPassEl.placeholder = L.cpNewPassPh;
    document.getElementById('ispCpConfirmPassLbl').textContent = L.cpConfirmPass;
    confirmPassEl.placeholder = L.cpConfirmPassPh;
    saveBtn.textContent = L.cpSave;
    resetBtn.textContent = L.cpReset;
    closeBtn.setAttribute('aria-label', L.cpClose);
    document.getElementById('ispCpHint').textContent = L.cpHintBrowser;
    document.getElementById('ispCpSyncTitle').textContent = L.cpSyncTitle;
    document.getElementById('ispCpSyncDesc').textContent = L.cpSyncDesc;
    copyBtn.textContent = L.cpCopy;
    refreshBadge();

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeChangePasswordModal();
    });
    closeBtn.addEventListener('click', closeChangePasswordModal);
    cpEscHandler = function (e) {
      if (e.key === 'Escape') closeChangePasswordModal();
    };
    document.addEventListener('keydown', cpEscHandler);

    overlay.querySelectorAll('[data-cp-eye]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var inp = document.getElementById(btn.getAttribute('data-cp-eye'));
        if (!inp) return;
        var isHidden = inp.type === 'password';
        inp.type = isHidden ? 'text' : 'password';
        var svg = btn.querySelector('svg');
        if (svg) svg.innerHTML = makeEyeSvg(!isHidden);
      });
    });

    copyBtn.addEventListener('click', function () {
      var text = codeEl.value;
      var done = function () {
        copyBtn.textContent = L.cpCopied;
        setTimeout(function () {
          copyBtn.textContent = L.cpCopy;
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          codeEl.select();
          try { document.execCommand('copy'); } catch (e) {}
          done();
        });
      } else {
        codeEl.select();
        try { document.execCommand('copy'); } catch (e) {}
        done();
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var cu = curUserEl.value.trim();
      var cp = curPassEl.value;
      var nu = newUserEl.value.trim() || cu;
      var np = newPassEl.value;
      var cf = confirmPassEl.value;

      if (!cu || !cp || !np) {
        setMsg(L.cpErrFields, 'err');
        return;
      }
      if (np.length < MIN_PASS_LEN) {
        setMsg(L.cpErrShort, 'err');
        newPassEl.focus();
        return;
      }
      if (np !== cf) {
        setMsg(L.cpErrMismatch, 'err');
        confirmPassEl.focus();
        return;
      }

      saveBtn.disabled = true;
      saveBtn.textContent = L.cpSaving;
      setMsg('', '');

      computeHash(cu, cp)
        .then(function (curDigest) {
          if (!safeEqual(curDigest, getActiveCredHash())) {
            saveBtn.disabled = false;
            saveBtn.textContent = L.cpSave;
            setMsg(L.cpErrCurrent, 'err');
            curPassEl.value = '';
            curPassEl.focus();
            return null;
          }
          return computeHash(nu, np);
        })
        .then(function (newDigest) {
          if (!newDigest) return;
          var wasRemember = isRememberedSession();
          saveOverride(newDigest, nu);
          saveSession(nu, wasRemember);
          curUserEl.value = nu;
          curPassEl.value = '';
          newUserEl.value = '';
          newPassEl.value = '';
          confirmPassEl.value = '';
          saveBtn.disabled = false;
          saveBtn.textContent = L.cpSave;
          refreshBadge();
          setMsg(L.cpOkSaved, 'ok');
          codeEl.value = "var EXPECTED_CRED_HASH = '" + newDigest + "';";
          syncBox.style.display = 'block';
          window.dispatchEvent(new CustomEvent('isp-auth-updated', { detail: { user: nu, custom: true } }));
        })
        .catch(function () {
          saveBtn.disabled = false;
          saveBtn.textContent = L.cpSave;
          setMsg(L.cpErrCurrent, 'err');
        });
    });

    resetBtn.addEventListener('click', function () {
      var cu = curUserEl.value.trim();
      var cp = curPassEl.value;
      if (!cu || !cp) {
        setMsg(L.cpErrResetNeedCur, 'err');
        curPassEl.focus();
        return;
      }
      resetBtn.disabled = true;
      computeHash(cu, cp)
        .then(function (curDigest) {
          if (!safeEqual(curDigest, getActiveCredHash())) {
            resetBtn.disabled = false;
            setMsg(L.cpErrCurrent, 'err');
            curPassEl.value = '';
            curPassEl.focus();
            return;
          }
          var wasRemember = isRememberedSession();
          clearOverride();
          saveSession(cu, wasRemember);
          curPassEl.value = '';
          newPassEl.value = '';
          confirmPassEl.value = '';
          syncBox.style.display = 'none';
          resetBtn.disabled = false;
          refreshBadge();
          setMsg(L.cpOkReset, 'ok');
          window.dispatchEvent(new CustomEvent('isp-auth-updated', { detail: { user: cu, custom: false } }));
        })
        .catch(function () {
          resetBtn.disabled = false;
          setMsg(L.cpErrCurrent, 'err');
        });
    });

    setTimeout(function () {
      curPassEl.focus();
    }, 30);
  }

  function enforceLock() {
    initTheme();
    injectStyles();
    if (!getSession()) {
      closeChangePasswordModal();
      document.documentElement.classList.add('isp-auth-locked');
      renderGate();
    } else {
      document.documentElement.classList.remove('isp-auth-locked');
    }
  }

  function logout() {
    closeChangePasswordModal();
    clearSession();
    document.documentElement.classList.add('isp-auth-locked');
    renderGate();
  }

  window.ISPAuth = {
    isAuthenticated: function () {
      return !!getSession();
    },
    getUser: function () {
      var s = getSession();
      return s ? s.user : null;
    },
    isCustomPassword: function () {
      return !!getOverride();
    },
    openChangePasswordModal: openChangePasswordModal,
    closeChangePasswordModal: closeChangePasswordModal,
    logout: logout,
    lock: logout,
    computeHash: computeHash
  };

  window.addEventListener('storage', function (e) {
    if ((e.key === SESSION_KEY || e.key === OVERRIDE_KEY) && !getSession()) {
      closeChangePasswordModal();
      document.documentElement.classList.add('isp-auth-locked');
      renderGate();
    }
  });

  enforceLock();
})();
