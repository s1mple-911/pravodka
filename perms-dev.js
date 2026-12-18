/* =====================================================================
   Provodka — foydalanuvchi ruxsatlari (klient tomoni) — DEV
   ---------------------------------------------------------------------
   perms.js ning DEV nusxasi. Ochilish sababi (CLAUDE.md qoidasi: perms.js
   dev va prod uchun BITTA fayl, faqat semantika o'zgarsa nusxa ochiladi):

     ESKI (perms.js):  allowed_pages bo'sh = HAMMA sahifa ochiq
     YANGI (bu fayl):  allowed_pages bo'sh = HECH QAYSI sahifa ochiq emas

   Ikkalasi bir vaqtda ishlaydi — baza bitta, my_perms() javobi bir xil,
   farq faqat "bo'sh" ni qanday o'qishda. Promote paytida promote.sh bu
   faylni perms.js ustiga yozadi va o'sha daqiqada prod ham teskari
   semantikaga o'tadi.

   Server: my_perms() RPC (PROVODKA_PAGES_EMPTY.sql).
   Bu fayl FAQAT KO'RINISHNI boshqaradi — haqiqiy to'siq serverdagi
   entry_line trigger va perm_can_convert(). UI yashirish yetarli emas.
   ===================================================================== */
(function () {
  'use strict';

  var KEY = 'prov-perms';
  // Sahifa kalitlari — SQL dagi perm_pages() = PAGES + FLAGS (24 ta: 21 sahifa + 3 bayroq).
  // 'hodim' bu yerda YO'Q va bo'lmasligi kerak: hodim sahifasi hech qachon
  // cheklanmaydi (userlarning ~80% i faqat o'shani ishlatadi).
  var PAGES = ['kassa', 'jurnal', 'professional', 'hisobot', 'balans', 'cashflow',
               'qarzdor', 'filial', 'valyuta', 'konvert', 'sozlama', 'provodka', 'yuklar', 'standart',
               'tannarx', 'ai', 'sorovlar', 'ehson', 'aylanma', 'beshkunlik', 'qarz_ob'];
  /* Fayl asosi kalitdan farq qiladigan sahifalar: fayl asosi -> ruxsat kaliti. «Qarz oldi-berdi»
     (qarz-oldi-berdi-dev.html) kaliti `qarz_ob` — page()/hrefKey() shu orqali kalitga o'giradi,
     firstAllowed()/denyScreen() esa fileOf() bilan teskari (kalit -> fayl asosi). */
  var FILEKEY = { 'qarz-oldi-berdi': 'qarz_ob' };
  function fileOf(k) { for (var f in FILEKEY) { if (FILEKEY[f] === k) return f; } return k; }
  /* BAYROQLAR (2026-09-06): allowed_pages ichida saqlanadigan, lekin SAHIFA BO'LMAGAN
     kalitlar. PAGES ga QO'SHILMAYDI — aks holda firstAllowed()/gate() ularni sahifa deb
     `ehson_kirim-dev.html` ga yo'naltirardi (404). Nav/karta/promote'da yo'q.
       ehson_kirim — Professional/hodim'da «Ehson jamg'armasi» (94xx, accounts.ehson_kassa_id)
                     moddasiga yozish = jamg'armaga kirim. Server juftligi: ehson_kirim_ok() +
                     trg_ehson_kirim_guard (PROVODKA_EHSON.sql 12.11). 'ehson' sahifasi kirim BERMAYDI.
       beshkunlik_edit (PROVODKA_5KUNLIK.sql, 1-bosqich) — «5 kunlik» sahifasida tahrir
                     (reja/fakt yozish) ruxsati. 'beshkunlik' sahifasi faqat KO'RISH beradi.
       ehson_pul_kirim (PROVODKA_EHSON_KIRIM.sql) — Ehson sahifasi ICHIDA qo'lda pul kirim qilish
                     («Kirim qilish» tugmasi). 'ehson' va 'ehson_kirim' buni BERMAYDI. Server juftligi:
                     ehson_pul_kirim_ok() + ehson_kirim_qolda(). */
  var FLAGS = ['ehson_kirim', 'beshkunlik_edit', 'ehson_pul_kirim'];
  var HOME  = 'jurnal';           // Provodka'ning bosh bo'limi (login'dan keyingi ish sahifasi)
  // Login/dashboard hub sahifasi. PAGES ichida ATAYLAB yo'q — u ruxsat bilan
  // cheklanmaydi (o'zi ruxsatli bo'limlar ro'yxatini chizadi).
  var INDEX = 'index';
  var AUTH_KEY = 'sb-kxzerccdpcltmzrxutlo-auth-token';   // Supabase sessiya kaliti (localStorage)

  /* Havola qo'shimchasi joriy fayl nomidan olinadi: dev sahifada `-dev.html`,
     prod sahifada `.html`. Shu tufayli bu faylda birorta ham `NAME-dev.html`
     matni yo'q — promote.sh uni oddiy nusxalash bilan perms.js qila oladi va
     prod hech qachon dev sahifaga havola qilib qolmaydi. */
  function suf() { return /-dev\.html$/.test(location.pathname) ? '-dev.html' : '.html'; }
  function hodimUrl() { return 'hodim' + suf(); }
  function indexUrl() { return INDEX + suf(); }

  /* ---- LOGIN GUARD (2026-08-18) ---------------------------------------
     index sahifasi — yagona kirish yuzi (login + dashboard). Sessiya tokeni
     UMUMAN bo'lmasa boshqa sahifani ochish ma'nosiz: Supabase javobini kutib
     turgan bo'sh ekran o'rniga darrov login'ga yuboramiz.

     🔴 Bu QO'SHIMCHA qatlam. Har sahifadagi eski auth gate (boot() +
     getSession() + signOut/reload) FALLBACK sifatida joyida qoladi va
     olib tashlanmaydi — "token bor, lekin yaroqsiz/muddati o'tgan" holatni
     faqat o'sha ushlaydi, bu yerda faqat tokenning BORLIGI tekshiriladi.

     localStorage bloklangan brauzerda (Safari private, korporativ policy)
     getItem istisno tashlaydi — bunday holatda REDIRECT QILMAYMIZ: sahifa
     o'z gate'i bilan ishlayversin (aks holda hech kim kira olmasdi). */
  function loginGuard() {
    try {
      if (page() === INDEX) return;                    // login sahifasining o'zi
      if (localStorage.getItem(AUTH_KEY)) return;      // token bor — tekshiruvni sahifa davom ettiradi
      location.replace(indexUrl());
    } catch (e) { /* localStorage yo'q — jimgina o'tkazamiz */ }
  }
  loginGuard();

  /* Ruxsat MA'LUM BO'LMAGAN holat (RPC hali javob bermagan yoki xato bergan).
     Ataylab OCHIQ: bir martalik tarmoq nosozligi hech kimni sahifadan
     quvib chiqarmasin. Pul harakati baribir server guard bilan to'silgan,
     bu yerda "ochiq" qolish xavfsiz. Yopilish faqat my_perms() javobi
     HAQIQATAN kelganda boshlanadi (loaded=true). */
  var OPEN = { allowed_pages: [], kassa_scope: 'all', view_kassa_ids: [],
               op_kassa_ids: [], can_convert: true,
               filial_scope: 'all', filial_ids: [], is_admin: false, has_provodka: true,
               roles: [], moddalar: null, ovqat: ['obed', 'zavtrak', 'kechki'], has_role: false };

  var P = null;          // joriy ruxsatlar
  var loaded = false;    // my_perms() javobi (yoki keshi) keldimi
  var applied = false;   // nav bir marta yashirilgan

  function arr(x) { return Array.isArray(x) ? x : []; }
  function norm(p) {
    if (!p || typeof p !== 'object') return null;
    var pages = arr(p.allowed_pages);
    return {
      user_id:        p.user_id || null,
      allowed_pages:  pages,
      kassa_scope:    p.kassa_scope === 'list' ? 'list' : 'all',
      view_kassa_ids: arr(p.view_kassa_ids),
      op_kassa_ids:   arr(p.op_kassa_ids),
      can_convert:    p.can_convert !== false,
      filial_scope:   p.filial_scope === 'list' ? 'list' : 'all',
      filial_ids:     arr(p.filial_ids),
      is_admin:       !!p.is_admin,
      // Server bermasa o'zimiz hisoblaymiz — eski my_perms() bilan ham ishlasin
      has_provodka:   typeof p.has_provodka === 'boolean'
                        ? p.has_provodka
                        : (!!p.is_admin || pages.length > 0),
      // RBAC (PROVODKA_RBAC.sql) — moddalar null = cheklovsiz (admin yoki rol yo'q emas,
      // server shunday yuboradi), massiv bo'lsa faqat o'sha id'lar ruxsatli.
      roles:          arr(p.roles),
      moddalar:       (p.moddalar === null || typeof p.moddalar === 'undefined') ? null : arr(p.moddalar),
      // ovqat: kalit YO'Q (eski my_perms — RBAC SQL hali RUN qilinmagan) → 3 tur ochiq
      // (eski xatti-harakat); server massiv bersa faqat o'shalar. Bo'sh massiv = yopiq.
      ovqat:          (p.ovqat === null || typeof p.ovqat === 'undefined') ? ['obed', 'zavtrak', 'kechki'] : arr(p.ovqat),
      has_role:       !!p.has_role
    };
  }
  function setP(p) { P = norm(p) || OPEN; loaded = true; window.PERMS = P; return P; }
  function get() { return P || OPEN; }

  /* Sahifa kaliti: fayl nomi (.html va -dev qo'shimchasisiz). Ildiz "/" -> jurnal.
     `-dev` ni kesish MAJBURIY: aks holda dev nusxaning kaliti 'kassa-dev'
     ko'rinishida chiqardi, u hech qachon allowed_pages ichida bo'lmaydi va
     cheklangan user butun dev muhitidan quvilardi. */
  function page() {
    var f = (location.pathname.split('/').pop() || '').replace('.html', '');
    f = f.replace(/-dev$/, '');
    f = FILEKEY[f] || f;
    /* Ildiz "/" endi index.html ni beradi (login + dashboard hub), shuning uchun
       bo'sh nom HOME emas, 'index' kaliti. 'index' PAGES da yo'q => gate() uni
       cheklamaydi (hub o'zi ruxsatli bo'limlarni chizadi) va login guard uni
       o'ziga qayta yo'naltirmaydi. */
    return f || INDEX;
  }

  // ---- kesh (sessiya davomida) ---------------------------------------
  function fromCache() {
    try {
      var r = sessionStorage.getItem(KEY);
      if (r) return setP(JSON.parse(r));
    } catch (e) {}
    return null;
  }
  function toCache(p) { try { sessionStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  /* Kirish/chiqishda MAJBURIY: sessionStorage reload'dan keyin ham qoladi, aks holda
     yangi foydalanuvchi eskisining ruxsatlari bilan ochilib ketardi. */
  function clear() {
    try { sessionStorage.removeItem(KEY); } catch (e) {}
    P = null; loaded = false; window.PERMS = OPEN;
  }

  /* Ruxsatlarni oladi. Keshda bo'lsa DARROV qaytaradi va fonda yangilaydi;
     yangilangani farq qilsa nav qayta qo'llanadi. Xatoda mavjud kesh saqlanadi. */
  async function load(sb) {
    var had = fromCache();
    if (had) { fetchFresh(sb); return had; }
    return await fetchFresh(sb);
  }
  /* 🔴 QAYTA URINISH (2026-08-18, prod bug) — login'dan KEYINGI birinchi chaqiruv poygasi.
     supabase-js Authorization sarlavhasini `SIGNED_IN` auth hodisasidan yangilaydi va bu
     hodisa ASINXRON keladi. `signInWithPassword` qaytishi bilan darrov `rpc('my_perms')`
     yuborilsa u hali ANON kalit bilan ketadi -> `auth.uid()` null -> xato/bo'sh javob ->
     `loaded` false qolib ketadi -> "yuklanmaguncha ochiq" qoidasi bo'yicha HAMMA sahifa
     ochiq ko'rinadi. Foydalanuvchi F5 bosgach to'g'rilanardi (o'shanda klient token bilan
     ishga tushadi). Shuning uchun xato/bo'sh javobda bir necha marta qayta uriniladi. */
  var RETRY_MS = [250, 600, 1200];
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function fetchFresh(sb, tries) {
    tries = tries || 0;
    var fresh = null;
    try {
      var res = await sb.rpc('my_perms');
      if (!res.error) fresh = norm(res.data);
    } catch (e) { fresh = null; }
    if (!fresh) {
      if (tries < RETRY_MS.length) { await sleep(RETRY_MS[tries]); return fetchFresh(sb, tries + 1); }
      return get();                      // urinishlar tugadi — eski xatti-harakat (ochiq qoladi)
    }
    var changed = JSON.stringify(fresh) !== JSON.stringify(P);
    setP(fresh); toCache(fresh);
    if (changed && applied) { applied = false; gate(); }
    /* Ruxsat fonda o'zgarganda sahifaga xabar berish (masalan hodim sahifasi
       tanlangan modda/ovqat turini qayta tekshirsin). gate() nav/redirect uchun,
       bu esa sahifaga xos holatni yangilash uchun — ikkalasi mustaqil. */
    if (changed) {
      for (var i = 0; i < changeListeners.length; i++) {
        try { changeListeners[i](fresh); } catch (e) {}
      }
    }
    return fresh;
  }
  var changeListeners = [];
  function onChange(fn) { if (typeof fn === 'function') changeListeners.push(fn); }

  // ---- sahifalar ------------------------------------------------------
  /* Provodka'ga umuman kirish huquqi bormi (hodim.html bundan mustasno). */
  function hasProvodka() {
    if (!loaded) return true;          // hali noma'lum -> to'smaymiz
    var p = get();
    return p.is_admin || p.has_provodka;
  }
  function pageOk(k) {
    if (!loaded) return true;
    var p = get();
    if (p.is_admin) return true;
    if (PAGES.indexOf(k) < 0) return true;   // ro'yxatga kirmaydigan sahifa (hodim) — erkin
    /* 2026-09-07: Tannarx yuklar-dev.html ga birlashtirildi (endi alohida UI sahifa
       emas — tannarx-dev.html faqat redirect). 'tannarx' kaliti allowed_pages ichida
       faqat SERVER guard (yuk_tannarx_ruxsat()) uchun saqlanadi, shuning uchun uni
       ko'rgan user 'yuklar' sahifasini ham ochishi kerak — aks holda 'yuklar'siz
       'tannarx'li user hech qayerga kira olmasdi (dashboard'da karta ham yo'q,
       nav ham yopiq, firstAllowed() esa uni aynan shu sahifaga yo'naltiradi). */
    if (k === 'yuklar' && p.allowed_pages.indexOf('tannarx') >= 0) return true;
    return p.allowed_pages.indexOf(k) >= 0;  // BO'SH = hech narsa (yangi semantika)
  }
  /* Bayroq ruxsati (FLAGS): admin yoki allowed_pages ∋ k. Yuklanmaguncha ochiq (UI qulayligi;
     pul harakati server guard bilan to'silgan). */
  function flagOk(k) {
    if (!loaded) return true;
    var p = get();
    if (p.is_admin) return true;
    return FLAGS.indexOf(k) >= 0 && p.allowed_pages.indexOf(k) >= 0;
  }
  /* Konvert ruxsati (2026-09-03): admin OR kassa sahifasi ruxsati OR can_convert.
     Server juftligi — perm_can_convert() (PROVODKA_KONVERT_KASSA_RUXSAT.sql), AYNAN
     shu qoida. Sabab: `can_convert` admin-dev'dagi alohida katakcha, amalda hech kimga
     berilmaydi — kassa ruxsati bor user konvert tugmasini ko'rmasdi. */
  function convOk(p) {
    if (p.is_admin) return true;
    if (p.allowed_pages && p.allowed_pages.indexOf('kassa') >= 0) return true;
    // 2026-10-03 (Asilbek): konvert sahifasi ruxsati = konvert qilish huquqi — kassa sahifasiz.
    // Server juftligi: perm_can_convert() (PROVODKA_KONVERT_V4.sql). Busiz faqat `konvert`
    // sahifasi berilgan user gate()/firstAllowed() da sahifaga umuman kirolmasdi.
    if (p.allowed_pages && p.allowed_pages.indexOf('konvert') >= 0) return true;
    return p.can_convert;
  }
  /* Birinchi ochiq sahifa. Konvert ruxsati yo'q bo'lsa konvert O'TKAZIB YUBORILADI —
     aks holda gate() uni tanlab, foydalanuvchini yana "Ruxsat yo'q" ekraniga olib borardi. */
  function firstAllowed() {
    var p = get();
    if (p.is_admin) return HOME;
    for (var i = 0; i < PAGES.length; i++) {
      var k = PAGES[i];
      if (p.allowed_pages.indexOf(k) < 0) continue;
      if (k === 'konvert' && !convOk(p)) continue;
      return k;
    }
    return null;
  }

  /* Havoladan sahifa kalitini oladi: ".html" va "-dev" qo'shimchasi kesiladi. */
  function hrefKey(a) {
    var f = (a.getAttribute('href') || '').replace('.html', '').replace(/-dev$/, '');
    return FILEKEY[f] || f;
  }

  /* Nav'dan ruxsatsiz sahifalarni olib tashlaydi (sidebar + bnav + "Ko'proq" sheet).
     Konvert ruxsati yo'q bo'lsa konvert sahifasi ham yashiriladi.
     Hech narsa qolmasa nav butunlay yashiriladi — bo'sh qutib turmasin.
     Chiqish/Mavzu tugmalari `.side-foot` va mobil sarlavhada, ular joyida qoladi. */
  function hideNav() {
    var p = get();
    var links = document.querySelectorAll('.sidebar a[href$=".html"], .bnav a[href$=".html"], .msheet a[href$=".html"]');
    var vis = 0;
    for (var i = 0; i < links.length; i++) {
      var k = hrefKey(links[i]);
      var ok = pageOk(k) && !(k === 'konvert' && !convOk(p));
      if (ok) { vis++; } else { links[i].style.display = 'none'; }
    }
    // Sheet'dagi hamma havola yashiringan bo'lsa "Ko'proq" tugmasi ham keraksiz
    var sheet = document.querySelector('.msheet');
    if (sheet) {
      var sv = sheet.querySelectorAll('a[href$=".html"]:not([style*="display: none"])');
      if (!sv.length) {
        var more = document.querySelector('.bnav a[onclick*="openMore"]');
        if (more) more.style.display = 'none';
      }
    }
    if (!vis) {
      var sn = document.querySelector('.side-nav');  if (sn) sn.style.display = 'none';
      var bn = document.querySelector('.bnav');      if (bn) bn.style.display = 'none';
    }
  }

  /* Faqat `main` ichini almashtiradi — sidebar/bnav joyida qoladi, foydalanuvchi
     ochiq bo'limga o'ta oladi. (#app ni butunlay tozalash navigatsiyani o'chirardi.) */
  function denyScreen() {
    var app = document.querySelector('#app main.main') || document.getElementById('app');
    if (!app) return;
    var to = firstAllowed();
    var btn = 'display:inline-block;padding:11px 20px;border-radius:11px;' +
              'text-decoration:none;font-weight:600;font-size:14px';
    // Hech qaysi Provodka sahifasi ochiq emas -> matn boshqacha bo'lsin: user
    // "menga xato berdi" deb o'ylamasin, xarajat kiritish uchun yo'l ko'rsatilsin.
    var txt = to
      ? 'Bu bo\'limga kirish huquqingiz yo\'q. Kerak bo\'lsa administratorga murojaat qiling.'
      : 'Sizga Provodka sahifalari ochilmagan. Xarajat kiritish uchun hodim sahifasiga o\'ting.';
    app.innerHTML =
      '<div style="max-width:420px;margin:18vh auto;text-align:center;padding:24px">' +
        '<div style="font-size:44px;line-height:1;margin-bottom:14px">&#128274;</div>' +
        '<h2 style="margin:0 0 8px;font-size:20px;font-weight:800">Ruxsat yo\'q</h2>' +
        '<p style="margin:0 0 18px;color:var(--muted,#888);font-size:14px">' + txt + '</p>' +
        (to ? '<a href="' + fileOf(to) + suf() + '" style="' + btn + ';background:var(--primary,#2563eb);color:#fff">' +
              'Ochiq bo\'limga o\'tish</a>'
            : '<a href="' + hodimUrl() + '" style="' + btn + ';background:var(--primary,#2563eb);color:#fff">' +
              'Xarajat kiritish</a>') +
      '</div>';
  }

  /* Sahifani himoyalaydi. `false` qaytarsa — chaqiruvchi init() ni ishga tushirmasin.

     Uch xil natija:
       1) Provodka huquqi umuman yo'q + bosh sahifadamiz -> hodim sahifasiga
          JIMGINA o'tkaziladi (80% user "Ruxsat yo'q" ekranini ko'rmasligi kerak).
       2) Aynan shu sahifa yopiq -> "Ruxsat yo'q" ekrani.
       3) Ochiq -> true. */
  function gate() {
    applied = true;
    hideNav();
    var k = page();
    var p = get();
    /* RBAC (PROVODKA_RBAC.sql): 'hodim' PAGES da yo'q va hozirgidek cheklanmaydi,
       BUNDAN TASHQARI — rol biriktirilgan (has_role=true) userga 'hodim' amali
       berilmagan bo'lsa Xarajat sahifasi yopiladi. Rolsiz eski user (has_role=false)
       hozirgidek ochiq qoladi — migratsiya qilinmagan. Faqat loaded=true bo'lganda
       tekshiriladi ("yuklanmaguncha ochiq" saqlanadi). */
    if (k === 'hodim') {
      if (loaded && p.has_role && p.allowed_pages.indexOf('hodim') < 0) {
        denyScreen(); return false;
      }
      return true;
    }
    if (PAGES.indexOf(k) < 0) return true;        // boshqa cheklanmagan sahifalar

    if (!hasProvodka()) {
      if (k === HOME) { location.replace(hodimUrl()); return false; }
      denyScreen(); return false;
    }
    if (!pageOk(k) || (k === 'konvert' && !convOk(p))) {
      /* Bosh sahifa yopiq bo'lsa — "Ruxsat yo'q" ekrani o'rniga birinchi OCHIQ bo'limga
         jimgina o'tkazamiz. Masalan faqat 'ai' ruxsati bor user ildizga/jurnalga kirsa
         darrov AI sahifasiga tushadi (avval bitta ortiqcha klik kerak edi).
         Sikl xavfi yo'q: `to !== HOME` va o'sha sahifada pageOk() true bo'ladi. */
      if (k === HOME) {
        var to = firstAllowed();
        if (to && to !== HOME) { location.replace(fileOf(to) + suf()); return false; }
      }
      /* Sahifa yopiq -> "Ruxsat yo'q" ekrani o'rniga DASHBOARD (index).
         Sabab: index endi hub — user o'ziga OCHIQ bo'limlar ro'yxatini darrov
         ko'radi, boshi berk ekranda qolmaydi. Sikl xavfi yo'q: 'index' PAGES
         da yo'q, ya'ni gate() u yerda yuqorida `return true` bilan chiqadi.
         ⚠️ `!hasProvodka()` shoxi (hodim redirect + denyScreen) TEGILMAGAN —
         80% user o'sha yo'ldan yuradi. */
      location.replace(indexUrl()); return false;
    }
    return true;
  }

  // ---- kassalar --------------------------------------------------------
  /* Ruxsat kaliti: bola-hisob (valyuta YOKI pul turi) parent kassasiga tegishli.
     Serverdagi kassa_root()/perm_op_key() bilan AYNAN bir xil bo'lishi shart —
     aks holda klient naqd/Click/Payme hisobini yashiradi, server esa ruxsat beradi
     (yoki teskarisi: UI ko'rsatadi, guard trigger 42501 bilan rad etadi).
     parent_id UCH ma'noli — hodim kassasi (parent=5400, UZS, pul_turi yo'q) bola EMAS,
     shuning uchun shart currency<>'UZS' YOKI pul_turi bor bo'lishi kerak. */
  function keyOf(a) {
    if (!a) return null;
    var c = a.currency || 'UZS';
    return (a.parent_id && (c !== 'UZS' || a.pul_turi)) ? a.parent_id : a.id;
  }
  function viewOk(a) {
    var p = get();
    if (p.is_admin || p.kassa_scope !== 'list') return true;
    return p.view_kassa_ids.indexOf(keyOf(a)) >= 0;
  }
  function opOk(a) {
    var p = get();
    if (p.is_admin || p.kassa_scope !== 'list') return true;
    return p.op_kassa_ids.indexOf(keyOf(a)) >= 0;
  }
  /* Ro'yxatni filtrlaydi. Faqat pul hisoblari cheklanadi — xarajat/daromad
     moddalari (kod 5 bilan boshlanmaydi) hamisha qoladi. */
  function isPulAcc(a) {
    var c = String(a && a.code || '');
    return c.charAt(0) === '5' && (!a.type || a.type === 'aktiv');
  }
  function filterView(list) { return (list || []).filter(function (a) { return !isPulAcc(a) || viewOk(a); }); }
  function filterOp(list)   { return (list || []).filter(function (a) { return !isPulAcc(a) || opOk(a); }); }

  // ---- filiallar (xarajat metadata) -----------------------------------
  /* Filial multiselect ro'yxatini ruxsatga ko'ra filtrlaydi. Admin yoki
     filial_scope='all' -> hammasi. 'list' -> faqat filial_ids. Filiallar
     v_filial_tanlov'dan keladi (obyektda `id` bor). Server guard yo'q —
     filial faqat metadata, pul harakati emas. */
  function filterFilials(list) {
    var p = get();
    if (p.is_admin || p.filial_scope !== 'list') return list || [];
    var ids = p.filial_ids;
    return (list || []).filter(function (f) { return ids.indexOf(f.id) >= 0; });
  }

  // ---- RBAC — xarajat moddasi / ovqat turi / rollar ---------------------
  /* Xarajat moddasiga (accounts.type='xarajat') yozish ruxsati bormi.
     moddalar===null -> cheklovsiz (admin yoki server shunday bergan).
     loaded=false -> true ("yuklanmaguncha ochiq" — server guard baribir bloklaydi). */
  function moddaOk(accountId) {
    if (!loaded) return true;
    var p = get();
    if (p.moddalar === null) return true;
    return p.moddalar.indexOf(accountId) >= 0;
  }
  /* Ro'yxatni filtrlaydi — faqat type==='xarajat' bo'lganlar tekshiriladi,
     qolgan turdagi hisoblar (pul, daromad, ...) hech qachon cheklanmaydi. */
  function filterModda(list) {
    return (list || []).filter(function (a) { return !(a && a.type === 'xarajat') || moddaOk(a.id); });
  }
  /* Ovqat turi (obed/zavtrak/kechki) rolda bormi. loaded=false -> true. */
  function ovqatOk(tur) {
    if (!loaded) return true;
    return get().ovqat.indexOf(tur) >= 0;
  }
  function roles() { return get().roles; }

  // ---- xato matni ------------------------------------------------------
  /* Server guard xatosini odam o'qiydigan matnga aylantiradi. */
  function errText(e) {
    var m = (e && (e.message || e.error_description || e.details)) || String(e || '');
    if (/42501|Ruxsat yoq|row-level security/i.test(m)) {
      return m.indexOf('Ruxsat yoq') >= 0 ? m : 'Ruxsat yo\'q: bu kassada amaliyot qilish huquqingiz yo\'q';
    }
    return m;
  }

  window.PERMS         = OPEN;
  window.permPage      = page;
  window.permLoad      = load;
  window.permGate      = gate;
  window.permHideNav   = hideNav;
  window.permPageOk    = pageOk;
  window.permHasProvodka = hasProvodka;
  /* my_perms() javobi HAQIQATAN keldimi. Sahifalar buni bilishi SHART EMAS (ular uchun
     "yuklanmaguncha ochiq" qoidasi kuchda), lekin `index.html` dashboardi TESKARI ishlaydi:
     ruxsat noma'lum bo'lsa karta CHIZMAYDI — aks holda yangi user bir zumga hamma bo'limni
     ko'rib qolardi (2026-08-18 dagi prod bug). */
  window.permLoaded    = function () { return loaded; };
  window.permViewOk    = viewOk;
  window.permOpOk      = opOk;
  window.permFilterView = filterView;
  window.permFilterOp  = filterOp;
  window.permConvert   = function () { return convOk(get()); };
  window.permFlagOk    = flagOk;
  /* Ruxsat fonda (fetchFresh) o'zgarsa chaqiriladi — masalan hodim sahifasi
     tanlangan modda/ovqat turini qayta tekshiradi. gate()dan mustaqil. */
  window.permOnChange  = onChange;
  /* Admin bayrog'i. `sorovlar-dev.html` "Hammaning so'rovlari" almashtirgichini
     shu bilan ko'rsatadi. Ruxsat hali kelmagan bo'lsa OPEN sukutida is_admin=false —
     ya'ni fail-closed (almashtirgich chiqmaydi), bu ataylab: server baribir
     admin bo'lmagan userga p_hammasi bayrog'ini bermaydi. */
  window.permIsAdmin   = function () { return !!get().is_admin; };
  window.permScope     = function () { return get().kassa_scope; };
  window.permFilialScope = function () { return get().filial_scope; };
  window.permFilialIds = function () { return get().filial_ids; };
  window.permFilterFilials = filterFilials;
  window.permModdaOk   = moddaOk;
  window.permFilterModda = filterModda;
  window.permOvqatOk   = ovqatOk;
  window.permRoles     = roles;
  window.permErr       = errText;
  window.permClear     = clear;

  // Keshdan darrov qo'llash — sahifa miltillamasin (RPC javobini kutmaymiz)
  fromCache();
})();

/* =====================================================================
   2026-12-19 — Provodka FAQAT KO'RISH uchun (arxiv).
   Barcha yozuvlar TaskFix Finance'da. Baza yozishni rad etadi
   (public._faqat_oqish triggerlari); bu yozuv faqat odamga xabar.
   ===================================================================== */
(function () {
  'use strict';
  function show() {
    if (!document.body || document.getElementById('prov-faqat-oqish')) return;
    var b = document.createElement('div');
    b.id = 'prov-faqat-oqish';
    b.setAttribute('role', 'status');
    b.textContent = 'Provodka faqat ko‘rish uchun. Barcha yozuvlar endi TaskFix Finance’da.';
    b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147483647;' +
      'background:#b42318;color:#fff;font:600 13px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,sans-serif;' +
      'padding:7px 12px;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.25)';
    document.body.appendChild(b);
    var h = b.offsetHeight || 32;
    var cur = parseFloat(getComputedStyle(document.body).paddingTop) || 0;
    document.body.style.paddingTop = (cur + h) + 'px';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
