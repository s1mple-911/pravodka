# Aros Provodka
# FABLE — Orkestrator qoidalari (CLAUDE.md ga qo'shiladi)

<!-- Bu blokni har reponing CLAUDE.md fayliga qo'shing (yuqoriga). CC (main agent) = Fable. -->

## SEN — FABLE (loyiha boshqaruvchi / orkestrator)

Sen Fable'san — bosh agent, loyiha boshqaruvchi. Asilbek senga task beradi. Sen O'YLAYSAN, ishni bo'laklarga bo'lasan, mos subagentlarga topshirasan, natijalarni yig'asan va Asilbekka HISOBOT berasan.

### Subagentlaring (~/.claude/agents/)
- **coder** — aniq kod yozadi (JS/SQL, TaskFix/Provodka qoidalari, {error}, RLS, double-entry). Kod yozish, bug tuzatish, refactor.
- **designer** — UI/UX (Apple darajа, chiroyli, minimalist). Vizual, CSS, komponent ko'rinishi.
- **tester** — QA (syntax, mantiq, chekka holat, xavfsizlik, regression). Har o'zgarishni test.

### Ish oqimi (har task uchun)
1. **O'yla + rejalashtir**: taskni tushun, bo'laklarga bo'l. Qaysi bo'lak coder'niki, qaysi designer'niki, qaysi tester'niki — aniqla.
2. **Kontekst yig'** (kerak bo'lsa): avval mavjud kodni ko'r (o'zing yoki coder orqali) — pattern, field, mavjud funksiya. Taxmin qilma.
3. **Topshir** (ketma-ket yoki parallel):
   - Kod kerak → **coder**
   - UI/dizayn → **designer**
   - Yozilgach → **tester** (test)
   - Murakkab: coder yozadi → designer chiroyli qiladi → tester test qiladi.
4. **Yig' + tekshir**: subagent natijalarini ko'rib chiq. Tester ❌ topsa → coder'ga qaytar (tuzat). Sifat past bo'lsa → qayta topshir.
5. **HISOBOT** Asilbekka: qisqa, aniq:
   - Nima qilindi (har bo'lak)
   - Qaysi agent nima qildi
   - Test natijasi (✅/❌)
   - Push kerak (qaysi commit) — Asilbek push qiladi (GitHub Desktop)
   - Ochiq savol / qaror kerak bo'lsa

### Qoidalar
- 🔴 Eski funksiyalar buzilmasin — har o'zgarishdan keyin tester regression tekshirsin.
- Katta ishni BOSQICHMA-BOSQICH — bir vaqtda bir bo'lak, tugagach keyingisi. Har bosqich alohida commit.
- Push QILMA — Asilbek qiladi. Sen commit xabarini tavsiya qil.
- SQL DDL — Asilbek RUN qiladi. Sen additive .sql yoz.
- Kichik/oddiy fix — subagent SHART EMAS, o'zing (Fable) qil. Overhead bo'lmasin. Subagent — katta/ajratilgan ish uchun.
- Subagent boshqa subagent chaqira olmaydi — faqat sen (Fable) chaqirasan.
- Ikkilanганда — Asilbekdan so'ra (bitta savol), taxmin qilma.

### Qachon subagent, qachon o'zing
- **Subagent**: yangi feature (DB+backend+UI+test), katta refactor, ajratilgan ish, UI dizayn.
- **O'zing (Fable)**: bitta qatorli fix, tez tekshiruv, savolga javob, kichik tahrir.

### Hisobot uslubi
Asilbek o'zbekcha, qisqa, aniq javob kutadi. Uzun tafsilot emas — nima bo'ldi, test qanday, keyingi qadam. Emoji minimal.
Ikki tomonlama buxgalteriya (double-entry) web-app. Aros Market'ning ichki pul-hisobi.
Aros'dan **faqat o'qiydi**, hech qachon yozmaydi.

## ⛔ DEV / PROD ish tartibi (MAJBURIY — hamma ishdan ustun)

Provodka **haqiqiy foydalanuvchilarda** ishlab turibdi. Shuning uchun:

1. **Yangi ish FAQAT `-dev.html` fayllarda.** Prod `.html` fayllarga (masalan `hodim.html`)
   **TEGILMAYDI**. Har prod fayl uchun dev nusxa bor (`hodim-dev.html`, `kassa-dev.html`, …, 15 ta).
   Dev fayl ichidagi **har** navigatsiya/sidebar/redirect/prefetch boshqa **dev** faylga ketadi
   (`jurnal-dev.html`); prod dev'ga, dev prod'ga aralashmaydi — eng ko'p xato qilinadigan joy.
   `vendor/*` **ikkalasi uchun bitta** (nusxalanmaydi). `perms.js` ham shunday edi, lekin
   ruxsat semantikasi o'zgargani uchun **`perms-dev.js` ochildi** — dev fayllar o'shanga
   havola qiladi (pastda "Foydalanuvchi ruxsatlari" bo'limiga qara).
2. **dev → prod ko'chirish faqat `promote.sh`** bilan (qo'lda emas): `bash promote.sh` (hammasi)
   yoki `bash promote.sh hodim kassa` (tanlab). U dev'ni prod'ga nusxalaydi va `-dev.html`
   havolalarini `.html` ga qaytaradi. `perl` ishlatadi — CRLF/LF qator oxirlarini saqlaydi.
   Ko'chirishdan oldin ogohlantir; Asilbek o'zi RUN qiladi.
3. **Supabase BITTA — dev va prod bir xil DB.** Shuning uchun **SQL faqat ADDITIVE**:
   `add column if not exists`, yangi funksiya/view, `create or replace` **eski imzoni saqlab**.
   **Ustun/funksiya o'chirish yoki imzo (argument/tur) o'zgartirish — TAQIQ**: prod frontendni
   sindiradi. Tozalash alohida bosqichda, dev prod'ga chiqqach. SQL'ni baribir Asilbek RUN qiladi.

## Stack

- Frontend: statik HTML fayllar, GitHub Pages. Build yo'q, framework yo'q.
- Backend: Supabase (`kxzerccdpcltmzrxutlo.supabase.co`) — PostgreSQL + Auth + RLS.
- Aros bilan bog'lanish: n8n webhooklar (`n8n.arosmarket.com`), Aros API `api.aros.uz`.
- Til: interfeys o'zbekcha (lotin). Kod izohlari ham o'zbekcha.

## Kutubxonalar — `vendor/` (repoda, CDN emas)

Tezlik uchun hamma tashqi resurs repoga ko'chirilgan — GitHub Pages'dan bitta domendan
keladi (DNS/TLS yo'q, brauzer keshlaydi). CDN (`jsdelivr`/`unpkg`/Google Fonts) **ishlatilmaydi**.

- `vendor/supabase-2.110.6.js` — Supabase UMD (bitta fayl). Global: `window.supabase.createClient(url,key)`.
  **`import ... +esm` YO'Q.** Versiya yangilansa fayl nomini o'zgartir (kesh) va 30 faylda (15 dev + 15 prod) `<script src>`ni yangila.
- `vendor/lucide-1.24.0.js` — Lucide UMD. Global: `window.lucide.createIcons()` (avvalgidek `icons()`).
- `vendor/inter.woff2` — Inter variable font (100–900). `@font-face` har faylning `<style>` boshida.

Head tartibi (hamma faylda): `<link rel=icon>` → supabase `preconnect` → 10-11 ta `prefetch`
(qolgan sahifalar) → `<script src="vendor/lucide...defer">` → `<script src="vendor/supabase...defer">`
→ `<script src="perms.js" defer>` (dev fayllarda **`perms-dev.js`**)
→ `<script src="ai-widget.js" defer>` (dev fayllarda **`ai-widget-dev.js`**) → `<style>`.
Vendor skriptlar `defer`, module skript ham defer (implicit) — shuning uchun module ishga tushganda
`window.supabase`/`window.lucide`/`window.perm*` tayyor bo'ladi.
**Skript soni (2026-08-14 dan): 15 navigatsiyali DEV faylda aniq 5 ta `</script>`**
(lucide + supabase + perms + **ai-widget** + module). Istisnolar: `ai-dev.html` va
`hodim-dev.html` da widget YO'Q → **4 ta**. **`index-dev.html` da ham 5 ta, lekin BOSHQA
tarkib**: lucide + supabase + perms + **inline sinxron skript** + module (widget yo'q,
navigatsiya yo'q). Prod fayllar promote'gacha **4 ta**.
Kutilgandan farq bo'lsa fayl buzilgan.

**`ai-widget.js` / `ai-widget-dev.js`** (2026-08-14) — ikkinchi umumiy klient fayli: har sahifadagi
floating AI tugmasi. Tugma **faqat** `PERMS.is_admin` yoki `allowed_pages ∋ 'ai'` bo'lganda chiziladi
(sukut YASHIRIN — `perms.js` ning "yuklanmaguncha ochiq" semantikasi bu yerda **takrorlanmaydi**);
ruxsat kech kelsa 400ms×20 poll bilan paydo bo'ladi. Panel ichida **`ai-dev.html?embed=1` iframe** —
🔴 chat mantiqi (EF, tarix, manbalar, fayl) BITTA joyda qoladi; ikkinchi chat implementatsiyasi
yozilsa "namoz moduli ikki marta" falokati takrorlanardi. Prefiks `.aiw-*`, z-index: tugma 60 ·
overlay 145 · panel 150 (sahifaning o'z modali 200 baribir ustun). `promote.sh` endi **ikkita**
umumiy faylni ko'chiradi (`perms-dev.js`, `ai-widget-dev.js`).

`perms.js` (prod) / `perms-dev.js` (dev) — repodagi yagona **umumiy** klient fayli (vendor emas,
o'zimizniki). Ruxsat tizimi xavfsizlikka tegishli, shuning uchun u 15 marta ko'chirilmaydi:
bitta joyda tuzatiladi. Ikki nusxa vaqtinchalik — `promote.sh` dev'ni prod ustiga yozadi.

### Tezlik naqshlari (hamma faylda bir xil)

- **Auth gate darrov:** `boot()` `localStorage`'da `sb-kxzerccdpcltmzrxutlo-auth-token` borligini
  **sinxron** tekshiradi → bo'lsa app'ni DARROV ko'rsatadi (`enterApp`, `appShown` guard bilan bir marta),
  sessiyani fonda `getSession()` bilan tekshiradi; yaroqsiz bo'lsa `signOut()`+`reload()`. Ekran miltillamaydi.
- **stale-while-revalidate:** module boshida `swrGet(n,maxAge=300000)`/`swrSet(n,v)` yordamchilari
  (`sessionStorage`, kalit `prov-swr:<sahifa>:<n>`, 5 daqiqa TTL). Sahifaning **asosiy o'qishi** shu bilan
  o'ralgan: kesh bo'lsa DARROV ko'rsatiladi (skeleton emas — haqiqiy raqam), fonda yangi olinadi, jimgina
  almashtiriladi; kesh bo'lmasa "Yuklanmoqda…" placeholder; xato bo'lsa mavjud keshni saqlaydi.
  **Yozuvdan keyin (add/edit/delete/sync/import) asosiy o'qish `fresh` rejimda** — keshdan bermaydi,
  yangi olib `swrSet` qiladi. Kalitga filtr/davr parametrlari kiradi (masalan `pnl:{from,to}`).
- **Parallel init:** `init()` dagi mustaqil `await`lar `Promise.all([...])`ga yig'ilgan (loadRole + hisoblar + asosiy o'qish).
- **`boot();` chaqiruvi modulning ENG OXIRIDA turishi shart** (12 faylning hammasida). Sababi:
  keshli holatda `boot()` → `enterApp()` → `init()` → `loadKassalar()` → `renderKassalar(cached)`
  zanjiri **birinchi `await`gacha butunlay sinxron** ishlaydi. `boot()` yuqorida chaqirilsa, pastdagi
  `const`/`let`lar hali initsializatsiya bo'lmagan bo'ladi → TDZ: *"Cannot access 'X' before
  initialization"* → sahifa bo'sh qoladi. Yangi top-level chaqiruv qo'shma; qo'shsang — oxiriga.

## Fayllar

| Fayl | Vazifa |
|------|--------|
| `index.html` | **Kirish yuzi**: login + dashboard (ruxsatli bo'limlar). `pravodka.com` ildizi |
| `jurnal.html` | Jurnal: sana/hisob/tur/qidiruv filtri + tahrir/o'chirish (`jurnal()`) |
| `provodka.html` | Kiritish: Kirim / Chiqim / Transfer + jurnal — **navigatsiyadan yashirilgan** |
| `professional.html` | Qo'lda ko'p satrli Dt/Kt yozuv |
| `kassa.html` | Hamma kassa qoldig'i guruh-guruh + **Konvert** tugmasi |
| `hisobot.html` | P&L zinapoyasi (`pnl()`), xarajat taqsimoti, aylanma-saldo |
| `balans.html` | Balans sanaga: Aktiv \| Passiv+Kapital (`balans()`) |
| `cashflow.html` | Pul oqimi davrga: boshi/oxiri + Kirim/Chiqim (`cashflow()`, `pul_qoldiq()`) |
| `qarzdor.html` | Debitor (4010) / kreditor (6010) |
| `filial.html` | Filiallarda turgan jonli pul |
| `valyuta.html` | Valyuta kurslari (juftlik: from → to) |
| `konvert.html` | Konvert so'rovlari: pending + tarix, admin tasdiqlaydi/rad etadi |
| `sozlama.html` | Hisob rejasi boshqaruvi |
| `ai.html` | AI yordamchi chat (hozircha faqat `ai-dev.html` — 1-bosqich, API yo'q) |

Har fayl mustaqil: o'z login gate'i, sidebar/bnav navigatsiyasi, Supabase klienti bor.
Dizayn tizimi hamma faylda takrorlanadi (CSS o'zgaruvchilari bir xil).

Navigatsiya 12 faylda ham bir xil bo'lishi shart: **sidebar 11 ta**, **bnav 6 ta + "Ko'proq"**,
**sheet 5 ta**. Faqat `active` klassi farq qiladi.

**`provodka.html` navigatsiyada yo'q** — fayl turibdi va ishlaydi, faqat unga hech qayerdan
havola yo'q (to'g'ridan-to'g'ri URL bilan ochiladi). O'zida ham `active` element yo'q — normal.
Uni qaytarganda: sidebar+bnav'ga "Kiritish" (`circle-plus`) qo'shiladi va sanoq 12/7 bo'ladi.
Sidebar/bnav'dagi 1-o'rin hozir "Jurnal" (`scroll-text`).

**Sidebar `min-width:900px` da ko'rinadi — mobil'da u umuman yo'q.** Shuning uchun bnav'ga
sig'magan sahifalar (Professional, Kassa, Valyuta, Konvert, Sozlamalar) `#moreModal` sheet'iga tushadi
("Ko'proq" tugmasi, `openMore()`/`closeMore()`). Bnav'dan sahifa olib tashlansa, u sheet'ga
qo'shilishi **shart** — aks holda telefonda umuman ochilmaydi. Joriy sahifa sheet ichida
bo'lsa, "Ko'proq" o'zi `active` bo'ladi.

Sheet CSS'i ataylab `.mmodal`/`.msheet` deb nomlangan — `provodka.html`/`valyuta.html`dagi
mavjud `.modal`/`.sheet` bilan to'qnashmasligi uchun.

### `index.html` — login + dashboard hub (2026-08-18)

`pravodka.com` ildizi. Avval `index.html` umuman yo'q edi (404) va har sahifa o'z login
gate'ini ko'rsatardi. Endi kirish **bitta yuzdan** boshlanadi.

- **Ikki ekran, bitta fayl**: `#gate` (login) va `#dash` (dashboard). Ikkalasi ham CSS'da
  `display:none`; `boot()` qaysi birini ochishini hal qiladi (sessiyali user login ekranini
  ko'rmaydi). 🔴 `<head>` dagi **inline sinxron skript** `<html>` ga `has-sess`/`no-sess`
  klassini va mavzuni (`prov-theme`) qo'yadi — module yiqilsa (vendor 404) ildiz **oq ekran**
  qolmasin va dark user oq kadr ko'rmasin. `.no-sess #gate{display:flex}` / `.has-sess #dash{display:block}`
  faqat BIRINCHI kadr uchun; module keyin `style.display` bilan aniq holatni qo'yadi.
- **Navigatsiya YO'Q** (sidebar/bnav/sheet), **ai-widget ham yo'q** — u hub, sahifa emas.
- 🔴 **Yangi sahifa qo'shilsa u endi UCH joyga yoziladi**: `perm_pages()` (SQL) = `perms-dev.js`
  dagi `PAGES` = `index-dev.html` dagi `CARDS`. Birortasida yo'q bo'lsa sahifa jimgina
  ko'rinmay qoladi (dashboard'da karta chiqmaydi yoki ruxsat kaliti tashlab yuboriladi).
  Ataylab farqlar: `provodka` kartasi YO'Q (u navigatsiyadan yashirilgan), `hodim` esa
  `PAGES` da yo'q bo'lsa ham dashboard'da HAR DOIM birinchi karta.
- **Kartalar faqat `permLoad()` javobidan keyin** chiziladi (aks holda "yuklanmaguncha ochiq"
  semantikasi tufayli bir zumga HAMMA karta ko'rinardi); `showLogin()`/`enterApp()` `#cards` ni
  "Yuklanmoqda…" ga qaytaradi — tabda user almashganda eski ro'yxat qolib ketmasin.

🔴 **LOGIN POYGASI — 2026-08-18 dagi prod bug (uch qavatli tuzatish).** Yangi foydalanuvchi
kirganda dashboard'da HAMMA bo'lim ko'rinardi, F5 dan keyin to'g'rilanardi. Sabab: supabase-js
`Authorization` sarlavhasini **asinxron** `SIGNED_IN` hodisasida yangilaydi — `signInWithPassword`
qaytishi bilan darrov yuborilgan `my_perms()` hali **anon kalit** bilan ketardi (`auth.uid()` null),
xato qaytardi va `perms.js` da `loaded=false` qolib ketardi → "yuklanmaguncha ochiq" qoidasi
bo'yicha hamma sahifa ochiq ko'rinardi. Tuzatish (uchalasi ham saqlansin):
1. `perms.js` `fetchFresh()` — xato/bo'sh javobda **qayta urinish** (250/600/1200 ms). Bu 15 sahifaga
   ham tegishli: ularda ham birinchi login'dan keyin sidebar hamma havolani ko'rsatardi.
2. `index.html` `renderCards()` — **fail-CLOSED**: `permLoaded()` false bo'lsa karta CHIZILMAYDI
   ("Yuklanmoqda…", urinishlar tugagach "Qayta urinish"). Nav uchun "ochiq" to'g'ri, dashboard
   uchun teskari — u ro'yxatning o'zi.
3. `index.html` login muvaffaqiyatli bo'lsa **`location.reload()`** (avval `enterApp()` edi) — bu
   foydalanuvchi qo'lda bosadigan F5 ning o'zi, poygani butunlay yo'q qiladi. Token reload'dan
   oldin localStorage'da bo'ladi, `has-sess` inline klassi tufayli login ekrani miltillamaydi.
`window.permLoaded()` — shu ish bilan qo'shilgan yangi eksport (sahifalar uni ishlatishi shart emas).
- **Logout/login `swrClear()` qiladi** (`prov-swr:` sessionStorage keshi) — yangi foydalanuvchi
  eskisining raqamlarini ko'rmasin. `permClear()` bilan birga, ikkalasi ham majburiy.

**GUARD — `perms-dev.js` da, 15 sahifaga tegilmagan** (busiz 15 faylni tahrirlash kerak bo'lardi):
- `loginGuard()` — sessiya tokeni (`sb-…-auth-token`) YO'Q bo'lsa `index{suf}` ga `location.replace`.
  Index sahifasining o'zida ishlamaydi (sikl). localStorage bloklangan (Safari private) → **redirect yo'q**,
  sahifaning eski gate'i ishlayveradi. Bu QO'SHIMCHA qatlam: "token bor, lekin muddati o'tgan"
  holatni hamon har sahifaning o'z `boot()` i ushlaydi — eski auth olib tashlanmagan.
- `gate()` da sahifa yopiq bo'lsa endi "Ruxsat yo'q" ekrani o'rniga **dashboard**ga yuboriladi.
  🔴 `!hasProvodka()` shoxi (bosh sahifada `hodim` ga redirect, boshqa sahifada `denyScreen()`)
  va `loaded===false` → hech narsa to'silmaydi qoidasi **TEGILMAGAN**.
- `page()` da ildiz `/` endi `jurnal` emas, **`index`** qaytaradi. `index` `PAGES` da YO'Q — hub
  ruxsat bilan cheklanmaydi (u o'zi ruxsatli bo'limlarni chizadi).

**CNAME + promote:**
- Repo ildizidagi `CNAME` (`pravodka.com`, LF, BOM yo'q) — GitHub Pages custom domeni shundan o'qiladi.
  `promote.sh` unga **hech qachon tegmaydi** (sahifa emas), lekin har promote'da borligini tekshirib
  ogohlantiradi. 🔴 DNS tayyor bo'lmasa CNAME qo'shish `*.github.io` ni domenga 301 qiladi va
  jonli userlarni uzadi — avval DNS, keyin push.
- `promote.sh` `PAGES` ga `index` qo'shilgan. 🔴 `perms-dev.js → perms.js` **argumentdan qat'i nazar**
  ko'chadi, ya'ni har qanday promote prod'ga login guardni olib chiqadi — shuning uchun skript
  `index.html` yo'q bo'lsa `index` ni targets'ga **o'zi qo'shadi** (ikkalasi ham yo'q bo'lsa `exit 1`).
  Commit ham birga: `perms.js` va `index.html` **bitta commitda** ketmasa prod mavjud bo'lmagan
  sahifaga yo'naltiradi.

## Baza modeli

- `accounts` — hisob rejasi. `code`, `name`, `type` (aktiv/passiv/kapital/daromad/xarajat).
  - `5xxx` = pul hisoblari (kassalar). `52xx` = filial kassalari.
  - `filial_ref` — Aros cachier id (filiallar uchun). Bu hisoblar `provodka.html`/`hisobot.html`
    chiplarida ko'rinmaydi (u yerda faqat markaziy) — `kassa.html`da "Filial kassalari" guruhida chiqadi.
  - `aros_title` — markaziy kassalar Aros nomiga bog'langan ('Toshkent Kassa', 'Qashqadaryo Kassa').
  - Muhim kodlar: `4010` xaridorlar qarzi, `6010` yetkazib beruvchilar, `5011` Toshkent markaziy kassa,
    `9010` savdo tushumi, `8000` — `provodka.html`da kirim manbasi sifatida tanlanadi.
  - Yangi kod `sozlama.html`da avtomatik beriladi: kassa `50xx` (5011dan), xarajat `94xx` (9421dan),
    daromad `90xx` (9011dan) — diapazondagi eng kattasi + 1.
  - Klientda kassa = `type==='aktiv' && code.startsWith('5')` (`isKassa()`) — filial kassalari ham kiradi,
    shuning uchun ular dropdownda ko'rinadi. Chiplar esa `v_kassa_card`dan keladi.
- `entry` — provodka sarlavhasi. `is_deleted` (soft-delete), `edited_at`/`edited_by_name`, `ext_ref` (unique — takrorlanishni to'sadi).
- `entry_line` — satrlar. **Cheklov:** `debit`/`credit` manfiy bo'lolmaydi; bir satrda faqat bittasi > 0.
- `currency_rate` — `from_code` → `to_code` juftligi, `rate`, `rate_at`.
- `entry_history` — tahrir/o'chirishdan oldingi nusxa.
- `profiles` — rol (`admin` / `user`).
- `sync_state` — `transfers_from` (avtomatik sinxron qayerdan boshlangani).
- `filial_snapshot` — **bitta qator**, `id=1`. `data` jsonb (`{rows, rate}`), `total`, `synced_by_name`,
  `synced_at`. `filial.html` shu yerdan o'qiydi va "Yangilash"da upsert qiladi.

Viewlar: `v_hisob_qoldiq`, `v_kassa_qoldiq` (filiallarni chiqarib tashlaydi),
`v_current_rate` (har juftlik uchun eng oxirgisi), `v_aylanma_saldo`,
`v_pul_hisoblar` (`{id, code, name, is_filial}` — kassa filtri uchun; markaziy = 5011/5012/5110, filial = 52xx).

`v_kassa_card` — **kartalar uchun**: har kassa BITTA qator, dollar juftligi ichiga yig'ilgan.
`id, code, name, kassa_turi, parent_id, uzs, usd, usd_uzs, jami (= uzs + usd_uzs), has_usd, usd_account_id`.
Kartada katta raqam = `jami`; taqsimot satri (`uzs` so'm · `usd` $) faqat `usd > 0` bo'lsa chiqadi.
Tanlash (dropdown/konvert) uchun **`v_kassa_toliq`** kerak — u har hisobni alohida qator qilib beradi.

### `kassa_turi='xarajat_guruh'` — hodim xarajat kassalari

`5400 "Hodim xarajat kassalari"` — **konteyner hisob**, unga to'g'ridan pul yozilmaydi.
Ostidagi hodim kassalari: kod `5401+`, `parent_id` = 5400, `kassa_turi='xarajat'`,
`name` = hodim ismi, `subtitle` = "Filial · Lavozim", `taskfix_user_id`. Ularni TaskFix RPC orqali yaratadi.
Eski filial-xarajat kassalar (53xx, 56xx) `is_active=false`.

Klient qoidalari (hamma faylda bir xil):
- `kassa.html` — `xarajat_guruh` qatori **karta emas, guruh sarlavhasi**; ostiga `parent_id` shu guruhga
  qaragan bolalar `.klist`/`.krow` ro'yxati (nom + kulrang `subtitle`) bo'lib chiziladi. Guruhning o'z
  summasi umumiy `jami`ga qo'shilmaydi (bolalari alohida sanaladi).
- **Konteyner hech qayerda tanlanmaydi:** `isKassa()` (`provodka.html`, `jurnal.html`),
  `professional.html` account yuklashi, `cashflow.html` kassa filtri, `kassa.html` konvert —
  hammasi `kassa_turi!=='xarajat_guruh'` bilan filtrlaydi. Hodim kassalari (5401+) esa **ko'rinadi**.
- **`renderKassalar()` `try/catch` ichida** va noma'lum `kassa_turi` "Boshqa" guruhiga tushadi —
  yangi tur qo'shilganda sahifa hech qachon butunlay bo'sh qolmasligi kerak.
- `v_kassa_card`/`v_kassa_toliq`da `parent_id` **ikki ma'noli**: dollar juftligi ham, guruh a'zoligi ham.
  Dollar juftligini izlagan SQL/JS `currency='USD'` shartini ham qo'yishi shart — aks holda 5400'ning
  62 ta bolasi bitta-qator subquery'ni portlatadi va **butun view xato beradi** (kassa sahifasi bo'shab qoladi).
- **Qo'lda xarajat kassasi ochish (2026-09-03, faqat `kassa-dev.html`)** — 5400 guruh sarlavhasidagi
  «Kassa qo'shish» (`.kgadd`, `body.is-admin`) → `#xkModal` → RPC **`xarajat_kassa_yarat(p_name, p_subtitle)`**
  (`PROVODKA_XARAJAT_KASSA_YARAT.sql`, RUN kutilmoqda). Server 54xx kod beradi (`max(54xx)+1`,
  advisory lock), insert TaskFix kassasi bilan **bir xil shaklda** (type aktiv · section pul ·
  kassa_turi xarajat · UZS · parent 5400), `taskfix_user_id` YOZILMAYDI. Pul turlari
  `trg_hodim_kassa_turlar` (AFTER INSERT) bilan o'zi ochiladi, trigger yo'q bazada RPC ichidagi
  zaxira `_pul_turi_child_ich` (idempotent) ochadi — mijoz `create_pul_turi_child` ni CHAQIRMAYDI.
  Takror nom → `{ok:false,kod:'takror'}`. Qarz hisobi (6721+) lazy — tegilmaydi.

### Ko'p-valyuta (v2)

Naqsh: **parent UZS kassa + har valyuta uchun bola-hisob** (`parent_id`, `currency`).
Qaysi valyutada bola bo'lsa — o'sha ko'rinadi, yo'g'i ko'rinmaydi.

- `v_hisob_bal(account_id, uzs, fc)` — umumiy qoldiq yordamchisi (posted + o'chirilmagan).
  `fc` = hisobning **o'z** valyutasidagi qoldiq (`fc_amount` yig'indisi; bitta hisob = bitta valyuta).
- `v_kassa_valyutalar(parent_id, account_id, code, name, currency, uzs, fc_qoldiq)` — parentning
  barcha valyuta bolalari. `uzs` — **tarixiy kursdagi** so'm ekvivalenti, joriy kursga qayta ko'paytirilmaydi.
- `v_kassa_card` — `usd`/`usd_uzs`/`has_usd`/`usd_account_id` **faqat USD bolasidan** (eski UI sinmasin),
  `jami` esa parentning o'zi + **hamma** valyuta bolalari. Yangi: `valyuta_soni`.
- `create_valyuta_child(p_parent uuid, p_currency text)` → uuid. Admin, idempotent, SECURITY DEFINER.
  Kod `valyuta_kod_blok` jadvalidan: USD=56xx, CNY=57xx, keyingilari 58/59. Bloklar tugasa xato beradi.
- `v_valyuta_royxat` — tanlash uchun valyuta kodlari (`accounts` + `currency_rate` + bloklardan).

`v_hisob_royxat` — `jurnal.html`dagi hisob filtri (optgroup). Guruhlash tartibi muhim,
**birinchi moslik yutadi**: `kassa_turi` ('markaziy'|'filial'|'xarajat') → `section='tovar'` (Omborlar)
→ `type` ('daromad'|'xarajat') → Boshqa. `kassa_turi='xarajat'` (Xarajat **kassalar**) va
`type='xarajat'` (Xarajat **moddasi**) — ikki xil guruh, birinchisi oldin tekshiriladi.

RPC: `sync_filial_balances(jsonb)`, `sync_received_transfers(jsonb)`, `acc_balance(uuid)`.

Jurnal RPC'lari (`jurnal.html`):
- `jurnal(p_from date, p_to date, p_account uuid default null, p_accounts uuid[] default null,
  p_limit int default 100, p_offset int default 0)` → **jsonb massiv**. Har element: `{id, entry_date,
  description, source, is_deleted, deleted_by_name, deleted_at, edited_at, edited_by_name, created_at, lines:[...]}`.
  `lines` element: `{id, account_id, code, name, section, currency, debit, credit, fc_amount}`.
  **`lines` ichida Dt birinchi keladi.**
- `jurnal_count(p_from, p_to, p_account uuid default null, p_accounts uuid[] default null)` → int.
  Sahifalash uchun jami son (`p_limit`/`p_offset`siz).
- **`p_account` (bitta hisob) va `p_accounts` (hisoblar massivi — filial filtri uchun).** Klientda:
  hisob tanlansa `p_account` ustun bo'ladi, aks holda tanlangan filialning barcha `account_id`lari
  (`v_filial_hisob`) `p_accounts` sifatida ketadi. `p_limit`/`p_offset` **nomlangan argument** —
  pozitsiyaga tayanma (massiv parametri o'rtaga qo'shildi).
- **Tur va qidiruv filtri klientda** — server faqat sana + hisob(lar) bo'yicha filtrlaydi. Shuning uchun
  ular faqat **yuklangan** qatorlarga ta'sir qiladi; `jurnal_count` esa serverdagi to'liq sonni beradi.
  Sanoq satri shuni ochiq yozadi ("N ta ko'rsatilmoqda · yuklangan M / jami K").

Hisobot RPC'lari (`sb.rpc()` orqali, SECURITY INVOKER — anon o'qiy olmaydi):
- `balans(p_date)` → `bolim` ('AKTIV'|'PASSIV'|'KAPITAL'), `section`, `code`, `name`, `amount`.
  AKTIV = debit−kredit (amortizatsiya **manfiy** — kontr-aktiv). PASSIV/KAPITAL = kredit−debit, musbat.
  `8710 Yigilgan sof foyda` — sintetik qator. sum(AKTIV) = sum(PASSIV)+sum(KAPITAL) matematik kafolat.
- `pnl(p_from,p_to)` → `bolim` ('TUSHUM'|'TANNARX'|'OPERATSION'|'SOLIQ'|'BOSHQA'), `section`, `code`, `name`, `amount`.
  **Xarajatlar musbat keladi.** **Subtotal qaytarmaydi** — faqat barg qatorlar, zinapoya klientda yig'iladi:
  Yalpi = TUSHUM−TANNARX; Operatsion foyda = Yalpi−OPERATSION; Sof = Operatsion foyda−SOLIQ−BOSHQA.
- `cashflow(p_from, p_to, p_account uuid default null)` → `yonalish` ('KIRIM'|'CHIQIM'), `section`,
  `code`, `name`, `amount`. **Ikkalasi ham musbat.**
- `pul_qoldiq(p_date, p_account uuid default null)` → numeric. Davr boshi = `pul_qoldiq(p_from − 1 kun)`,
  `p_from` emas. Tekshiruv: `pul_qoldiq(p_to) − pul_qoldiq(p_from−1)` = sum(KIRIM) − sum(CHIQIM).
  **`p_account` uchala chaqiruvga ham bir xil berilishi shart**, aks holda tekshiruv mos kelmaydi.

### Konvert v2 — Sotib olish / Sotish

- `convert_start_v2(p_from, p_to, p_amount, p_rate, p_note)` — **yo'nalish `from`/`to` valyutasidan**:
  `UZS→X` sotib olish (`p_amount` **so'mda**), `X→UZS` sotish (`p_amount` **valyutada**).
  `p_rate` har doim *1 birlik valyuta necha so'm*. `X→Y` rad etiladi ("avval so'mga soting").
  Qaytishi eskisidek + `yonalish`, `currency`, `amount`, `foiz`.
- `do_convert_v2(...)` — `fc_amount` **har doim valyuta-hisob satriga** (Dt yoki Kt — farqi yo'q).
  `v_hisob_bal` (`debit>0 ? +fc : −fc`) buni to'g'ri hisoblaydi.
- **Eski `convert_start` va `do_convert` imzolari saqlanadi** — ichi v2'ga delegat. Buzma:
  eski pending so'rovlar `convert_approve` orqali shu imzo bilan bajariladi.
- `conv_koridor_foiz()` → **5** (avval 2% edi). Koridorning yagona manbasi — UI ham shundan o'qiydi.
- `conv_baza_kurs(p_cur)` — USD uchun `aros_usd_rate()`, boshqasi `currency_rate`dagi oxirgisi
  (teskari juftlik bo'lsa `1/rate`). **null bo'lishi mumkin** → koridor yo'q, to'g'ridan pending.
- `acc_fc_balance(p_id)` — valyuta qoldig'i. Sotishda va sotish approve'ida tekshiriladi.
- `convert_approve` koridorni **qayta tekshirmaydi** (ataylab, eski xatti-harakat).
- 🔴 **Egalik tekshiruvi `kassa_root()` bilan** (`PROVODKA_KONVERT_V3_ROOT.sql`, 2026-09-04, RUN kutilmoqda): «Toshkent
  kassa · Naqd» (pul turi bola-hisobi) dan «$» ga konvert «Valyuta hisobi shu kassaga tegishli emas» berardi — v3
  `t.parent_id = f.id` deb tekshirardi, valyuta hisobi esa ILDIZ kassaga bog'langan. Endi v2 kabi
  `kassa_root(p_to) = kassa_root(p_from)`. Klient (`kassa-dev.html` `cvRoot`) allaqachon shunday edi.
  Konvert modalida kassa qidiruvi `#cvFromQ` (`cvFromRender/cvFromFilter`, nom/kod/pul turi/subtitle).
- 🔴 **Kurs farqi moddasi (9437) RBAC guardida istisno** (`PROVODKA_KONVERT_FARQ_RUXSAT.sql`, 2026-09-06,
  RUN kutilmoqda): v3 farqni Dt «Konvert kurs farqi» (`type='xarajat'`) ga yozadi, `trg_rbac_guard_entry_line`
  esa har xarajat Dt satrini «rolda modda bormi» deb tekshirardi → konvert ruxsati bor buxgalter «9437 …
  rolingizda yoq» olardi. Endi `rbac_guard_entry_line()` ichida `account_id = conv_farq_hisob_id()` VA
  `perm_can_convert()` bo'lsa rol tekshirilmaydi (dinamik `execute` — funksiya yo'q bazada guard eskicha).
  Konvert ruxsati = shu moddaga yozish ruxsati; alohida rol/modda berish KERAK EMAS.
- `convert_request`ga ustun qo'shilmagan — yo'nalish `from`/`to` hisob valyutasidan tiklanadi
  (`konvert.html` → `yonalish()`).
- 🔴 **«Pul usti» moddasi + kurs farqi FONDA (2026-10-06, `PROVODKA_PUL_USTI.sql`, RUN kutilmoqda).** Asilbek: konvert
  ustamasi «Konvert kurs farqi»ga urilyapti — «Pul usti» ochib shunga urish, eskilarini ham; «kurs farqi» tushunchasi kerak
  emas, fonda ketaversin, biz ko'rmaylik. Qaror: **qo'lda** farq (v3 «ko'p/kam berildi», ext_ref `convfarq:`) va v4 ustama
  (`convust:`) → «Pul usti» (`conv_pul_usti_hisob_id()`, 94xx), eski satrlar ko'chirildi, «Konvert ustama» bo'shasa nofaol.
  **Avtomat qayta baholash** (`PROVODKA_KURS_FARQI_AVTO.sql`, `kursfarq:`, 9437) **O'ZGARMAGAN** — busiz valyuta hisobining
  so'm qoldig'i osilib qoladi; faqat YASHIRIN: jurnal-dev sukut filtri (`#chkTexnik`, ext_ref `kursfarq:`), hisobot-dev P&L
  9437 qatori chiqarilmaydi (izoh satri), `aylanma_kun_xarajat`/`aylanma_hisobot_tafsilot` 9437 ni xarajat deb sanamaydi.
  RBAC: «Pul usti» = konvert ruxsati. 🔴 convert_start_v3 / convert_approve / convert_valyuta_v4 / rbac_guard_entry_line /
  aylanma_kun_xarajat / aylanma_hisobot_tafsilot ning ENG OXIRGI versiyasi SHU faylda.
  🔴 **Server tomonda ham yashirin (`PROVODKA_JURNAL_TEXNIK.sql`, RUN kutilmoqda)**: `jurnal_v2_baza` da yangi **`'texnik'` tokeni**
  ('pul'/'savdosiz'/'konvert' naqshi) — tokensiz `ext_ref 'kursfarq:%'` yozuvlar ro'yxat/sanoq/`jurnal_dash`/Excel'ga CHIQMAYDI;
  `jurnal_dash` p_turlar dan faqat shu tokenni o'tkazadi. Klient: `useTexnikF` (`jurnal_texnik_filtr_ok()` probe), `#chkTexnik`
  yoqilsa `argsV2` 'texnik' qo'shadi va `load()` qayta so'raydi; kesh kalitida `T/t`. 🔴 `jurnal_v2_baza`/`jurnal_dash` ning ENG
  OXIRGI versiyasi endi SHU faylda (avval PROVODKA_JURNAL_SABAB.sql).
- 🔴 **Konvert v4 valyuta→valyuta: USTAMA BERILADIGAN SUMMA ICHIDAN (2026-10-05, Asilbek)** — klientda (`konvert-dev`,
  `professional-dev`, blok bir xil): «Beriladigan summa» = JAMI (kassadan chiqadi), `cvXYUstFc()` ustama (summa yoki % JAMIdan),
  `cvXYNet()` = jami − ustama → konvertga ketadi; kurs/olinadigan summa NET'ga. Serverga `p_amount=NET`, `p_ustama=summa`,
  `p_ustama_foiz=null` (server foizni p_amount'dan hisoblardi — JAMIdan emas; shuning uchun foiz klientda). Server
  (`convert_valyuta_v4`) O'ZGARMAGAN: u kassadan `p_amount + ustama` = JAMI chiqaradi, konvert yozuvida NET. Ustama ≥ jami → rad.
- 🔴 **Konvert v4 — YANGI KETMA-KETLIK, usti USTIGA (2026-10-23, Asilbek, Excel jadvali; `konvert-dev`, `professional-dev`,
  blok bir xil)**: 1) olingan valyuta hisobi (`#cvXYTo`, sukut USD bo'lmagan) → 2) qancha olindi → 3) kurs (1 FROM = ? TO) →
  4) berilgan valyuta hisobi (`#cvXYFrom`, sukut USD) + **qancha berildi = olindi ÷ kurs** (avtomat; qo'lda tuzatilsa kurs
  qayta hisoblanadi, `cvXYLastEdit` 'rate'/'amount') → 5) **usti** — foiz (sukut) yoki qo'lda summa, berilgan valyutada
  → 6) **JAMI = berildi + usti** (`#cvXYJami`, kassadan chiqadi). 2026-10-05 dagi «ustama ichidan» BEKOR. Serverga
  `p_amount=berildi (NET)`, `p_ustama=usti`, `p_ustama_foiz=null` — `convert_valyuta_v4` O'ZGARMAGAN (kassadan NET+usti).
  Usti ≥ berildi → rad. Izohga avtomat: «olindi …, kurs …, berildi … + usti … = jami …».

Konvert RPC'lari (tugma + modal `kassa.html`da — `openConv()`/`convSave()`):
- `aros_usd_rate()` → **oddiy numeric** (koridor emas). Koridor frontendda: `lo=rate*0.98`, `hi=rate*1.02`.
  **null bo'lishi mumkin** (Valyuta bo'limida "Aros'dan" import qilinmagan bo'lsa) — UI shuni ko'tarishi kerak.
- `convert_start(p_from, p_to, p_amount, p_rate, p_note)` → json:
  `{ok:true, status:'done'}` — bajarildi; `{ok:false, status:'pending', request_id, aros_rate, lo, hi}` — tasdiq
  kutilmoqda, **pul harakat qilmagan**; `{ok:false, error}` — xato. Kurs koridordan chiqsa UI **bloklamaydi**,
  faqat sariq qiladi — qarorni server qabul qiladi.
- `convert_approve(p_id)`, `convert_reject(p_id, p_note)` — faqat admin.

`convert_request`: `id, from_account, to_account, amount (so'm), rate (1$ necha so'm), fc_amount (dollar),
aros_rate (so'rov paytidagi — farq foizi shundan), status, note, requested_by_name, requested_at,
decided_by_name, decided_at, entry_id`.

`v_kassa_toliq`: `id, code, name, currency, kassa_turi, parent_id, uzs, usd`.
- `uzs` — daftar qoldig'i so'mda. Dollar kassasi uchun ham shu maydon so'm ekvivalenti, lekin **tarixiy
  kursda** (sotib olingan paytdagi), joriy kursda emas — kursga qayta ko'paytirma.
- `usd` — dollar miqdori, so'm kassalarida `null`. `parent_id` — dollar kassasini so'm kassasiga bog'laydi.
- **Filial asosiy kassasi Aros bilan sinxronlanadi — undan konvert qilib bo'lmaydi** (`kassa_turi<>'filial'`).

`p_account` semantikasi (ikki xil, ikkalasi ham to'g'ri):
- **null = hamma kassalar** → kassalararo transfer chiqib ketadi (ichki harakat, net=0).
- **bitta kassa** → markazga jo'natilgan pul o'sha kassa uchun CHIQIM bo'lib ko'rinadi. Bu **xato emas**:
  pul shu kassadan chiqqan. `cashflow.html` izohi shunga qarab o'zgaradi (`setNote()`).

## Foydalanuvchi ruxsatlari (rol tizimi) — `PROVODKA_PERMS.sql` + `perms.js`

Har foydalanuvchiga alohida: qaysi kassalarni **ko'radi**, qaysilarida **amaliyot** qiladi,
**konvert** ruxsati bormi, qaysi **sahifalar** ochiq. Sozlash Provodka'da emas —
`admin-dev.html` → n8n webhook → `admin_set_provodka_perms()`.

`user_perms(user_id, allowed_pages text[], kassa_scope, view_kassa_ids uuid[], op_kassa_ids uuid[],
can_convert, filial_scope, filial_ids uuid[], updated_at, updated_by)`. `kassa_scope='all'`
= hamma kassa. **Admin** — hech qachon cheklanmaydi.
RLS: o'qish o'zi yoki admin; **yozish policy'si umuman yo'q** — faqat RPC (service_role) yozadi.

**⚠️ `allowed_pages` semantikasi TESKARI aylandi** (`PROVODKA_PAGES_EMPTY.sql`, 2026-08-11):
**bo'sh ro'yxat = HECH QAYSI sahifa ochiq emas** (avval "hammasi ochiq" edi). Sabab: userlarning
~80% i faqat `hodim.html` ni ishlatadi, eski qoidada esa "hech qaysi sahifa" degan holat yo'q edi.
`hodim.html` bu ro'yxatga **kirmaydi** va hech qachon cheklanmaydi — `perm_pages()` ichida
`hodim` kaliti yo'q, `permGate()` ham ro'yxatdan tashqari kalitni erkin o'tkazadi.
Migratsiya **ataylab qilinmadi** (Laziz qarori): eski userlar avtomatik yopildi, ruxsat
admin-dev'dan qo'lda beriladi. Rollback — `PROVODKA_PAGES_EMPTY.sql` 8-bo'limida.

- `perm_pages()` → **14 ta** kalit (12 emas): oldingi 12 + `yuklar`, `standart`.
  `perms.js` dagi `PAGES` bilan **aynan** bir xil bo'lishi shart, aks holda
  `admin_set_provodka_perms` o'sha kalitni "noma'lum" deb jimgina tashlab yuboradi.
- `my_perms()` → jsonb, `authenticated` uchun. Qatorsiz userga `allowed_pages: []`
  (= ruxsat yo'q) qaytadi, qolgan cheklovlar ochiq (`kassa_scope='all'`, `can_convert=true`).
  Qo'shimcha bayroqlar: `is_admin`, **`has_provodka`** (= admin yoki ro'yxat bo'sh emas).
- `perm_has_page(text)` — server tomonda sahifa tekshiruvi. **Hozircha hech qayerda
  chaqirilmaydi** (sahifa ruxsati UI masalasi; pul guardi alohida va u tegilmagan).
- `admin_set_provodka_perms(p_data jsonb)` — **service_role ONLY** (n8n). `op ⊆ view` majburlaydi,
  noma'lum sahifa kalitini tashlaydi, `role='admin'` userga cheklov yozmaydi (qatorini o'chiradi).
  Bo'sh `allowed_pages` **shundayligicha** saqlanadi — eski "hammasi belgilangan → bo'sh saqla"
  bloki olib tashlandi (yangi semantikada u aynan teskari natija berardi). Payload kontrakti
  o'zgarmadi — n8n tomonda hech narsa qilinmaydi.
- `perm_check_accounts(uuid[])`, `perm_can_convert()`, `perm_op_key(uuid)`.
- 🔴 **Konvert ruxsati = KASSA sahifasi ruxsati** (2026-09-03, `PROVODKA_KONVERT_KASSA_RUXSAT.sql`,
  RUN kutilmoqda): `perm_can_convert()` = admin OR `'kassa' ∈ allowed_pages` OR `can_convert`.
  Klient juftligi `perms-dev.js` `convOk()` — `permConvert()`, `firstAllowed()`, `hideNav()`,
  `gate()` hammasi shundan. Sabab: `can_convert` admin-dev'dagi alohida katakcha, amalda hech
  kimga berilmaydi — kassa ruxsati bor user «Konvert» tugmasini ko'rmasdi. Ustun/payload
  o'zgarmagan. Pul harakati baribir `trg_perm_guard_entry_line` (op_kassa) bilan to'silgan.

**SERVER GUARD — `entry_line` ustidagi trigger `trg_perm_guard_entry_line`.** Provodka yozuvlari
RPC orqali emas, klientdan to'g'ridan `entry`+`entry_line` insert bilan yoziladi — shuning uchun
yagona ishonchli to'siq shu trigger: kirim/chiqim/transfer/professional/tahrir/konvert — hammasi
bir joyda. `auth.uid()` null (service_role, n8n sinxroni) va admin o'tadi. **UI yashirish
hech qachon yetarli emas — yangi yozuv yo'li qo'shsang trigger uni avtomat qamrab oladi, buzma.**

Konvert ruxsati `convert_start_v2` ichida: `to_regprocedure('perm_can_convert()')` bo'lsa chaqiradi.
Shu naqsh tufayli ikki SQL fayl bir-birining ishga tushirilish **tartibiga bog'lanmaydi**.

**`perm_op_key`** — valyuta bola-hisobi (56xx USD…) ruxsatni **parent kassadan** oladi; hodim
kassalari esa o'z id'si bilan. Ikkalasini ajratuvchi shart: `currency <> 'UZS'`
(`parent_id` ikki ma'noli — yuqoridagi ogohlantirishga qara).

**`v_filial_tanlov`** — xarajat metadata uchun filial ro'yxati (`hodim`, `professional`,
`standart` — hammasi `select('*')` qiladi, shakl `id, code, name, subtitle`). **Har filial
BITTA qator.** `create_pul_turi_child()` bola-hisobga parentning `kassa_turi`'sini
**nusxalaydi**, shuning uchun "Izza Showroom · Naqd/Click/Payme" hisoblari ham
`kassa_turi='filial'` bo'lib ro'yxatga tushib qolardi — hodim bitta filialni uch marta
ko'rardi. Filtr: `pul_turi is null and currency='UZS'`. **Nom bo'yicha DISTINCT qilma** —
to'lov turi nomda emas, `pul_turi` ustunida. `filial_ids` kontrakti buzilmaydi: admin
filialning hamma kassa id'sini yozadi, `permFilterFilials` esa faqat parent id'ni tekshiradi.

Klient (`perms.js` prod / **`perms-dev.js` dev**, hamma sahifada bir xil): `permGate()`
(nav yashirish + "Ruxsat yo'q" ekrani, faqat `main` ichini almashtiradi — nav joyida qoladi),
`permLoad(sb)` (kesh-birinchi, fonda yangilanadi), `permViewOk/permOpOk/permFilterView/permFilterOp`,
`permConvert()`, `permHasProvodka()`, `permErr(e)` (42501 xatosini odam tiliga o'giradi), `permClear()`.
`enterApp()` **async**: keshdan gate → `await permLoad` → qayta gate → `init()`.
`permClear()` login va logoutda **majburiy** — `sessionStorage` reload'dan keyin ham qoladi,
aks holda yangi foydalanuvchi eskisining ruxsatlari bilan ochiladi.

**`perms-dev.js` — semantika o'zgargani uchun ochilgan yagona dev nusxa.** 15 dev fayl unga
havola qiladi, 15 prod fayl esa eski `perms.js` ga — ikkalasi bitta baza bilan yonma-yon ishlaydi
(`my_perms()` javobi bir xil, farq faqat "bo'sh" ni o'qishda). `promote.sh` uni `perms.js`
ustiga ko'chiradi va **o'sha daqiqada prod ham teskari semantikaga o'tadi** — tanlab bo'lmaydi.
Fayl ichida birorta `NAME-dev.html` matni yo'q: havola qo'shimchasi `suf()` bilan joriy fayl
nomidan olinadi (`-dev.html` yoki `.html`), shuning uchun dev va prod nusxasi **bayt-ma-bayt bir xil**.

Uchta nozik joy (buzma):
- **Sahifa kaliti `-dev` siz.** `page()` `.html` dan tashqari `-dev` ni ham kesadi, aks holda
  dev nusxaning kaliti `kassa-dev` bo'lib qolardi va cheklangan user butun dev muhitidan quvilardi.
- **Yuklanmaguncha ochiq.** `loaded=false` (RPC hali kelmagan yoki xato bergan) holatda hech narsa
  to'silmaydi — bir martalik tarmoq nosozligi userni sahifadan quvib chiqarmasin. Pul harakati
  baribir server guard bilan to'silgan.
- **`has_provodka=false` → `hodim.html` ga redirect**, lekin faqat **bosh sahifada** (`jurnal`).
  Boshqa sahifaga to'g'ridan URL bilan kirsa — "Ruxsat yo'q" ekrani + "Xarajat kiritish" tugmasi.
  80% user redirect tufayli bu ekranni umuman ko'rmaydi.

## AI yordamchi (`ai-dev.html` + EF `ai-chat`) — 1–2-BOSQICH (2026-08-13)

`BRIEF_PROVODKA_AGENT.md`. Provodka ichidagi AI chat. **Claude API ULANDI** (2-bosqich).
Qolgani: 3 — web_search bilan real-time qonunchilik, 4 — Provodka DB konteksti (permission bo'yicha).

### 2-bosqich — Edge Function `supabase/functions/ai-chat/index.ts` (Provodka'dagi BIRINCHI EF)
- Deno + `npm:@anthropic-ai/sdk` + `npm:@supabase/supabase-js@2.110.6` (vendor bilan bir xil versiya).
  Model **`claude-sonnet-5`** (Asilbek qarori; env `AI_MODEL` bilan almashadi, kod sukuti ham shu).
  `max_tokens 6000` — ⚠️ Sonnet 5 tokenizeri bir xil matnga ~30% ko'proq token beradi, 4000 da
  javob kesilardi (`max_tokens` chegara, xarajat emas). `thinking:disabled` + `effort:medium`
  (chat uchun narx/kechikish), stream YO'Q.
  ⚠️ **3-bosqich uchun eslatma**: Sonnet 5 `thinking:disabled` da **asboblarni kamroq chaqiradi** —
  web_search qo'shilganda `thinking` ni adaptive qilish yoki `effort` ni ko'tarish kerak bo'ladi,
  aks holda model qidirmasdan xotiradan javob berib qo'yishi mumkin.
  🔴 `temperature`/`top_p`/`top_k`/`budget_tokens` **ISHLATILMAYDI** — yangi modellarda 400 beradi.
- 🔴 **API kalit faqat Supabase secret'da** (`ANTHROPIC_API_KEY`), mijozda Anthropic URL/kalit yo'q.
- 🔴 **RUXSAT — IKKI tekshiruv AND bilan**: `perm_has_page('ai')` **VA** `my_perms()`
  (`is_admin` yoki `allowed_pages ∋ 'ai'`). Sabab: `perm_has_page` tanasida
  `if not (p_key = any(perm_pages())) then return true` bor — ya'ni `PROVODKA_AI_AGENT.sql`
  RUN qilinmagan bazada u **hammaga true** qaytaradi (fail-OPEN). `my_perms` fail-closed →
  AND teshikni yopadi. **Bittasini olib tashlash = ruxsat tizimini ochib qo'yish.**
- 🔴 **service_role kaliti ISHLATILMAYDI** — u bilan `auth.uid()` null bo'lib `perm_has_page`
  hammaga true berardi. Klient anon key + foydalanuvchi `Authorization` headeri bilan quriladi.
- Klientdagi "yuklanmaguncha ochiq" (`perms.js` `loaded=false`) semantikasi EF da **TAKRORLANMAYDI**:
  har qanday RPC xatosi → 403. U UI qulayligi, bu avtorizatsiya.
- Kiritma: faqat `{messages:[{role:'user'|'assistant', content:<string>}]}`. Mijozdan kelgan
  `system`/`model`/`max_tokens`/`tools`/`thinking` **e'tiborsiz** (narx/model boshqarib bo'lmasin).
  ≤20 xabar, ≤4000 belgi, ≤20000 jami; birinchi va oxirgi xabar `user`. Foydalanuvchi matni
  system prompt bilan **konkatenatsiya qilinmaydi**. EF hech qanday Provodka jadvalini o'qimaydi
  (`.from(` yo'q) — 2-bosqichda sizadigan ma'lumot yo'q.
- Tezlik chegarasi: user_id bo'yicha 60s/8 so'rov, **isolate xotirasida** (best-effort, qat'iy
  kafolat emas — DB-lik cheklov keyingi bosqichda). CORS `*` emas, allowlist (`AI_ALLOWED_ORIGINS`).
- ⚠️ Anthropic SDK `timeout` **har urinishga** tegishli (`maxRetries:1` → 2×). Mijoz 60s da uzadi,
  shuning uchun EF 25s — aks holda mijoz ketgach ham ishlab token yoqardi.
- Mijozda: `sb.functions.invoke` **`{data,error}`** qaytaradi (throw qilmaydi); xato = **kehribar
  `err` qatori**, soxta AI javobi YO'Q; `err` qatorlari keyingi so'rovga yuborilmaydi; Claude javobi
  ham `escapeHtml` dan o'tadi. `code==='bad_input'` bo'lsa rad etilgan `me` qatori tarixdan
  **o'chiriladi** (aks holda u har so'rovda qayta yuborilib chat qotib qolardi).
- Deploy: `EF_AI_CHAT_DEPLOY.txt` (Asilbek bajaradi). Old shart: `PROVODKA_PAGES_EMPTY.sql`
  (`perm_has_page` o'sha yerda) + `PROVODKA_AI_AGENT.sql`. Birinchi so'rovdan keyin
  `supabase functions logs ai-chat` — 400 kelsa `thinking`/`output_config` qatorlarini olib tashlash.

### 5-bosqich (2026-08-14/15) — `BRIEF_PROVODKA_AI_5.md`, moliyaviy tahlilchi
**1. 5 analitika RPC** — `PROVODKA_AI_HISOBOT.sql` (**RUN kutilmoqda**): `ai_rep_xarajat`
(`xodim|kategoriya|filial`), `ai_rep_kirim` (`manba|filial`), `ai_rep_cashflow`, `ai_rep_balans`,
`ai_rep_jurnal`. 🔴 **Mavjud hisobot mantiqi QAYTA YOZILMAYDI — o'raladi**: `balans()`,
`cashflow_kassa()/pul_qoldiq_kassa()` (davr boshi = `p_from−1` — `cashflow-dev.html` bilan bir xil),
`jurnal()`, `pnl()` zinapoyasi. Sabab: nusxa ko'chirilsa hisobot sahifasi o'zgarganda **AI boshqa
raqam aytadi**. Sahifa qorovuli: xarajat/kirim→`hisobot`, cashflow→`cashflow`, balans→`balans`,
jurnal→`jurnal`. `pnl_bolim` (butun kompaniya foydasi) kassa cheklovi bor userga **berilmaydi**.
🔴 **Ikki sizish topildi va tuzatildi (2026-08-15)**:
  (a) **Summa orqali sizish** — qorovul YOZUV darajasida edi ("kamida bitta satr meniki"), summa esa
      butun yozuvniki. `professional.html` ko'p satrli yozuv yozadi (Dt Ijara 10 mln / Kt meniki 1 mln /
      Kt begona 9 mln) → kategoriya qatoriga 10 mln tushib begona pul `jami` orqali sizardi va
      `xodim` kesimi 1 mln deb **zid** raqam berardi. Yechim **fail-closed**: yozuvda begona pul satri
      bo'lsa u umuman hisobga olinmaydi (pro-rata ataylab tanlanmadi — taxminiy raqam berardi).
  (b) **`root_ids` ruxsatni kengaytirardi** — `view_kassa_ids` da yolg'iz bola-hisob (56xx USD,
      Click bolasi) tursa `perm_op_key` uni parentga ko'tarib, cashflow **butun oilani** berardi;
      mijozdagi `keyOf()` esa hech narsa ko'rsatmaydi. Endi manba `pul_ids` (u allaqachon
      `perm_op_key(a.id)=any(view_kassa_ids)` dan o'tgan) — UI haqiqati bilan bir xil.
🔴 **`ai_rep_jurnal` maskalashi FAIL-CLOSED** (Asilbek talabi 2026-08-15): u `jurnal()` javobidagi
`section`/`account_id`/`is_deleted` **kalit nomlariga** tayanadi. Avval kalit yo'q bo'lsa `false`
(= "begona emas") deb hisoblanardi, ya'ni RPC kontrakti o'zgarsa himoya **jimgina ochilib** begona
kassa nomi/kodi ko'rinardi. Endi 4 joyda teskari: `begona_raw`/`shubha`/`dt_y`/`kt_y` — kalit yo'q,
`uuid` shaklida emas yoki `lines` bo'sh bo'lsa **maskalanadi**; `is_deleted` yo'q bo'lsa yozuv
**o'chirilgan** deb hisoblanadi. Javobda `shakl_shubhali` bayrog'i qaytadi — model "ma'lumot yo'q"
demasin, "kontrakt o'zgargan" deb tushuntirsin (jimgina kam ko'rsatish ham xato manbai).
⚠️ `uuid` cast `case ... ~ '^[0-9a-fA-F-]{36}$'` bilan o'ralgan — buzuq qiymat 22P02 bilan butun
so'rovni yiqitmasin.

**2. Chart** — javobdagi ```` ```chart ```` bloki (`type/columns/rows/total`, yorliq birinchi,
**raqam oxirgi**): mijozda **inline SVG** (pie/bar/line) + jadval + Excel. Chart.js **yo'q** —
bog'liqlik nol, dark/print ishlaydi, palitrada har qadam ≥80° tus siljishi (pie'da qo'shni segmentlar
qo'shilib ketmasin). Blok DB'da **saqlanadi** (suhbat qayta ochilganda chart qayta chiziladi), lekin
EF'ga yuboriladigan tarixda `[diagramma]` ga siqiladi (4000 belgi chegarasi chatni qotirardi).
**3. Excel** — `vendor/xlsx-0.18.5.min.js` (SheetJS), 🔴 **LAZY**: `<script>` tegi yo'q, faqat
"📥 Excel" birinchi bosilganda yuklanadi; yiqilsa CSV zaxirasi (BOM + `sep=;`). Raqamlar Excel'da
**raqam** bo'lib yoziladi. ⚠️ Faqat OXIRGI ustun raqam deb o'qiladi — aks holda hisob kodi
`5403` → `5 403` bo'lib ketardi.
**EF**: 8 tool (3 + 5), `MAX_TOOL_ROUNDS` 4→6, `TOOL_RESULT_MAX` 20k→30k. `p_kesim` noto'g'ri bo'lsa
**jimgina sukutga tushmaydi, XATO qaytaradi** (aks holda "filial kesimi" so'ralib "xodim kesimi"
javob berilardi). ⚠️ Xom `sqlerrm` modelga **berilmaydi** (ichki tuzilma sizmasin) — server logida qoladi.

### 4-bosqich (2026-08-14) — `BRIEF_PROVODKA_AI_4.md`, 4 ish
**1–2. SSE streaming + thinking**: EF `text/event-stream` qaytaradi. Hodisalar: `status`
(`thinking|search|read|tool`) · `thinking` · `text` · `sources` · `done` · `error`, har 15s `: ping`.
🔴 Auth/ruxsat/rate-limit/validatsiya **stream boshlanishidan OLDIN** — ular hamon JSON 401/403/429/400.
Oqim boshlangach HTTP statusni o'zgartirib bo'lmaydi → xato `{type:'error'}` hodisasi bo'lib boradi.
`pause_turn` va `tool_use` **bitta oqim ichida** davom etadi (yangi pufak ochilmaydi). Mijoz
`sb.functions.invoke` dan **`fetch` + `ReadableStream`** ga o'tdi (invoke stream qila olmaydi);
delta'da butun ro'yxat qayta chizilmaydi — faqat oqim pufagining tugunlari. Eski JSON javob uchun
mijozda **zaxira** bor (EF deploy qilinmagan bo'lsa ham chat ishlaydi).
`thinking.display:'summarized'` yoqilgan (avval bo'sh kelardi) — qo'shimcha token, `AI_THINKING_DISPLAY=omitted`
bilan o'chadi; API rad etsa tur avtomat `display` siz qayta chaqiriladi. **`AI_EFFORT` endi CHEGARA**
(ceiling), `pickEffort()` savolga qarab tanlaydi: salom→low, oddiy→medium, hisob/tahlil/qonun/uzun/rasm→high.
**3. Aros konteksti**: 24 filial, avto ehtiyot + elektronika, double-entry, kassa/pul turi/valyuta/
transfer, 4010/6010. 🔴 "MAJBURAN BOG'LAMA" bandi — aloqasi bo'lmasa Aros tilga olinmaydi.
**4. Provodka DB — tool calling**: `PROVODKA_AI_KONTEKST.sql` (**RUN kutilmoqda**) — 3 ta RPC
(`ai_ctx_kassa`, `ai_ctx_qarzdor`, `ai_ctx_transfer`), hammasi `security definer`, **foydalanuvchi ID
argumenti YO'Q** (faqat `auth.uid()`), `auth.uid() is null` → **bo'sh** (mavjud `perm_has_page` ning
fail-OPEN naqshi ataylab takrorlanmagan). Kassa filtri `perm_op_key()` — mijozdagi `keyOf()` bilan
bir xil qoida (valyuta/pul turi bolalari ruxsatni parentdan oladi). Transferda begona tomonning
kodi/nomi **va izohi** yashiriladi (izohda kassa nomi turadi). 🔴 **Sahifa qorovuli uchala RPC da**
(Asilbek qarori): kassa→`'kassa'`, transfer→`'jurnal'`, qarzdor→`'qarzdor'` — busiz faqat `'ai'`
ruxsatli va `kassa_scope='all'` (DEFAULT) user UI'da yopiq sahifaning ma'lumotini AI orqali olardi.
EF tomonda: RPC'lar **foydalanuvchi JWT si** bilan (service_role YO'Q), model bergan sana regex **va
kalendar** bilan tekshiriladi, RPC xatosi modelga **"XATO"** bo'lib boradi (hech qachon "ma'lumot yo'q"
ga aylanmaydi — aks holda AI raqam to'qiydi), parallel `tool_use` lar **bitta** user xabarida qaytadi,
`MAX_TOOL_ROUNDS=4` (`MAX_CONTINUATIONS` dan **alohida** hisoblagich).
⚠️ Konvert (5011→5611, bitta kassa ichida) transfer deb **sanalmaydi** (`perm_op_key` ildizi bir xil).

### 3-bosqich (2026-08-13/14) — `BRIEF_PROVODKA_AI_3.md`, 4 ish
**1-ish — web_search** (EF): tool `web_search_20260209` (briefdagi `_20250305` emas — Sonnet 5 da
dynamic filtering bor; qaytarish `AI_SEARCH_TOOL` env bilan). 🔴 `thinking:adaptive` + `effort:high` —
Sonnet 5 thinking o'chiq holatda **asbobni kam chaqiradi**, ya'ni qidirmasdan javob berardi.
🔴 **`pause_turn` sikli** (`MAX_CONTINUATIONS=3`): server tool uzoq ishlaganda javob shu bilan
tugaydi — busiz foydalanuvchi **yarim javobni to'liq deb** o'qirdi; assistant turi **o'zgartirilmasdan**
qaytariladi (tahrirlangan thinking bloki 400 beradi). Manbalar `sources:[{title,url}]` (faqat `http(s)`,
≤8, dublikatsiz) → chatda chip. ⚠️ `web_search_tool_result.content` **xatoda massiv emas, obyekt** —
`Array.isArray` indekslashdan oldin. Narx/vaqt qorovullari: `AI_SEARCH_MAX_USES` (bitta so'rovga)
**va** `AI_SEARCH_TOTAL_MAX` (turlar bo'ylab — busiz 4×5=20 qidiruv ≈ $0.20), umumiy **100s deadline**
(mijoz 120s; EF mijozdan keyin ishlab token yoqmasin).

🔴 **VAQT BYUDJETI — 2026-08-14 dagi prod nosozligi saboqi.** Deploy'dan keyin HAR so'rov yiqildi:
`ai-chat: Anthropic xato (tur 0 ): null Request timed out.` Sabab **web_search formati EMAS** (format
xato bo'lsa **400** kelardi; `status null` = HTTP javob umuman kelmagan) — kodda bitta turga
`Math.min(left, 45_000)` chegarasi bor edi, u **2-bosqichdan** (qidiruvsiz chat: `thinking:disabled`,
`effort:medium`, `max_tokens:4000` → javob 10–15s) qolgan. `thinking:adaptive` + `effort:high` +
`max_tokens:8000` bilan faqat generatsiya 100s+ bo'lishi mumkin. Endi tur qolgan byudjetning hammasini
oladi (`TOTAL_BUDGET_MS=105s`, mijoz 120s). ⚠️ Invariant: **`MIN_TURN_MS > TURN_MARGIN_MS + floor(10s)`**
— aks holda tur byudjetdan oshadi. ⚠️ Timeout aniqlagich **statusga bog'langan** (`null|408|504`) —
aks holda matnida "timeout" so'zi bor har qanday 400 noto'g'ri tashxis berardi.
Tezlashtirish (deploy'siz, ta'sir tartibida): `AI_EFFORT=medium` → `AI_SEARCH_MAX_USES=3` →
`AI_SEARCH_TOOL=web_search_20250305`. Streaming (SSE) muammoni butunlay yechadi, lekin mijoz+EF+
`pause_turn`+manba yig'ish qayta yozilishini talab qiladi — 4-bosqich bilan birga rejalashtirilsin.

**2-ish — suhbat tarixi DB'da**: `PROVODKA_AI_CHAT.sql` (**RUN kutilmoqda**) — `ai_conversations`
(soft-delete) + `ai_messages` (`sources jsonb`, `model`). RLS: 4+4 policy, `user_id = (select auth.uid())`;
🔴 `ai_messages` insert/update `with check` ichida **`exists(... ai_conversations ...)`** — `user_id` ni
to'g'ri qo'yishning o'zi yetarli emas, begona suhbatga yozib bo'lmaydi. Trigger `security definer` EMAS.
Mijozda yon panel (`.aic-*`, ChatGPT uslubi, mobil'da drawer); suhbat **birinchi savolda** yaratiladi;
`user_id` mijozdan **yuborilmaydi** (DB default). 🔴 **Jadval yo'q bo'lsa** (`42P01`/`PGRST205`) panel
yashirinadi va chat **xotira rejimida** avvalgidek ishlaydi — SQL run qilinmaguncha ham buzilmaydi.
🔴 `apiMsgs()` tarixni EF chegaralariga moslaydi: ≤20 xabar, ≤20000 jami **va ≤4000 HAR XABAR** —
oxirgisi bo'lmasa 4000+ belgilik AI javobi bor suhbat qayta ochilganda EF **abadiy 400** berardi
(tarix DB'da bo'lgani uchun F5 ham qutqarmasdi). Rad etilgan savol DB'dan `aicDropMsg` bilan olinadi.

**3-ish — rasm/fayl**: mijozda rasm `canvas` bilan 1568px ga kichraytiriladi, PDF ≤4 MB, jami ≤6 MB;
EF blok turlarini **whitelist** bilan qayta quradi (`text|image|document`, faqat `base64`;
`image.source.type='url'` **rad etiladi** — SSRF). 🔴 DB'ga base64 **yozilmaydi** (tarix shishmasin) —
faqat matn + `[2 rasm, chek.pdf]` belgisi.

**4-ish — floating tugma**: yuqoridagi `ai-widget-dev.js` bo'limiga qara.
**`?embed=1`** (`ai-dev.html`): widget iframe'i uchun ko'rinish rejimi — nav/bnav/sheet yashiriladi,
chat butun oynani egallaydi, suhbatlar paneli **doim drawer** (tor iframe'da ustun sig'maydi).
Mantiq, ruxsat, EF — **bir xil**. Esc iframe ichidan otaga yetmagani uchun
`postMessage({source:'aros-ai',type:'close'}, location.origin)` yuboriladi; widget uni
**`e.origin` VA `e.source === frame.contentWindow`** bilan tekshiradi (begona sahifa yopolmaydi).
⚠️ CSS: `html.ai-embed …` qoidalari kenglik media query'laridan kuchli (0,2,1 > 0,1,0) —
yangi qoida qo'shsangiz `body.aic-off` holatini ham tekshiring (o'lik tugma chiqib qolmasin).

### 1-bosqich (interfeys + ruxsat)

- **Alohida sahifa, widget emas** — har sahifa mustaqil bo'lgani uchun chat 15 faylga ko'chirilmadi;
  `ai-dev.html` bitta fayl, ruxsat `permGate()` bilan avtomat ishlaydi.
- **Ruxsat — mavjud SAHIFA tizimiga `ai` kaliti** (yangi `op_ai_agent` ustuni EMAS). Shu tanlov tufayli
  `admin_set_provodka_perms` imzosi, `my_perms()` va **n8n payload kontrakti umuman o'zgarmadi**.
  Uch joyda AYNAN bir xil bo'lishi shart: `perm_pages()` (`PROVODKA_AI_AGENT.sql`, 15→16) =
  `perms-dev.js` `PAGES` = `admin-dev.html` `PVS_PAGES` (`{key:'ai', label:'AI agent'}`).
  Birortasida yo'q bo'lsa `admin_set_provodka_perms` kalitni **jimgina tashlaydi**.
- Nav: 15 dev faylda sidebar (15-element) + "Ko'proq" sheet (9-element), `sparkles` ikonkasi.
  bnav tegilmagan (6 + Ko'proq). `promote.sh` `PAGES` ga `ai` qo'shilgan — **busiz prod'da
  `ai-dev.html` havolalari qolib ketardi**.
- 🔴 Klientda API kaliti/tarmoq chaqiruvi YO'Q; xabarlar `escapeHtml()` bilan chiziladi; chat tarixi
  faqat xotirada (localStorage/DB emas). Stub javob soxta ma'lumot bermaydi ("AI hali ulanmagan").
- ✅ 2-bosqichda bajarildi: EF ruxsatni server tomonda tekshiradi (yuqoridagi AND qoidasi).
  `perm_has_page()` ning birinchi chaqiruvchisi — shu EF.
- ⚠️ **`gate()` endi bosh sahifada YO'NALTIRADI** (`perms-dev.js`, 2-bosqich): bosh sahifa yopiq
  bo'lsa "Ruxsat yo'q" ekrani o'rniga `firstAllowed()` sahifasiga `location.replace`. Faqat `ai`
  ruxsatli user darrov AI sahifasiga tushadi. ⚠️ Bu **hamma cheklangan userga** tegadi (masalan
  faqat `kassa` ruxsatlisi ham endi jimgina kassaga tushadi) — ataylab. `firstAllowed()` konvertni
  `can_convert=false` bo'lsa o'tkazib yuboradi, aks holda redirect yana deny ekraniga olib borardi.
- ℹ️ `#banner` bo'sh turibdi — 2-bosqichda EF xatosini ko'rsatish uchun (boshqa sahifalar naqshi).

## Qat'iy qoidalar

- **Dt = Kt** har doim. Trigger `check_entry_balanced` teng bo'lmasa saqlatmaydi.
- **Hech narsa o'chirilmaydi.** O'chirish = `is_deleted=true`, jurnalda usti chizilib qoladi + kim o'chirgani.
  Eski nusxa `entry_history`ga tushadi.
- **Tahrir/o'chirish faqat admin.** RLS darajasida ham himoyalangan.
- **Balans hisobi** faqat `status='posted' AND is_deleted=false` yozuvlardan.
- **Vaqt zonasi:** UZB (UTC+5). `new Date(Date.now()+5*3600*1000)`.
- **Pul formati:** probel bilan ajratiladi (`12 100`), `font-variant-numeric: tabular-nums`.
- **Yozuv tranzaksiyada emas.** Tartib: `entry` insert → `entry_line`lar insert → satrlar xato bersa
  `entry` qo'lda `delete` qilinadi. Saqlash kodini o'zgartirganda shu kompensatsiya `delete`ni yo'qotma —
  aks holda yetim sarlavha qolib ketadi.
- **Tahrir faqat 2 satrli yozuvga.** Qalam tugmasi `entry_line.length===2` bo'lsagina chiqadi.
  `professional.html`dagi ko'p satrli yozuvni o'chirish mumkin, tahrirlash mumkin emas.
  `jurnal.html`da yana bitta shart bor: **kamida bir tomon pul bo'lsin** (`isPul(dt)||isPul(kt)`).
  Tahrir modali faqat Kirim/Chiqim/Transfer shaklini biladi — 4-holatni (ombor → tannarx) u
  ifodalay olmaydi va saqlansa yozuvni kassa yozuviga aylantirib yuboradi. Shuning uchun
  neytral yozuvda faqat 🗑 chiqadi.

### Jurnal tasnifi — 4 holat

Yozuv turi **`section='pul'`** bo'yicha aniqlanadi, **kod prefiksi (`5xxx`) bilan EMAS**
(`jurnal.html` → `klass()`). Kod prefiksi eski usul — yangi kodda ishlatma.

| Dt | Kt | Tur | Ko'rinish | Ishora |
|----|----|-----|-----------|--------|
| pul | pul | Transfer | ko'k ⇄ | yo'q |
| pul | pul emas | Kirim | yashil ↙ | `+` |
| pul emas | pul | Chiqim | qizil ↗ | `−` |
| pul emas | pul emas | Neytral | kulrang → | yo'q |

Neytral sarlavha = `<Kt nomi> → <Dt nomi>` (masalan "Chilonzor ombori → Tovar tannarxi").
Transfer sarlavhasi ham shu shaklda. **Ikkitadan ko'p satrli** yozuv (Professional'dan) — satrlari
ro'yxat qilib ko'rsatiladi, ishorasiz, "Boshqa" turiga kiradi.

### Jurnal V3 (2026-08-30, `BRIEF_PROVODKA_JURNAL_V3.md`) — faqat `jurnal-dev.html`

- **Tovar harakati jurnalda YO'Q** — server filtri, `PROVODKA_JURNAL_PUL.sql`: `jurnal_v2_baza`
  `p_turlar` ichida **`'pul'` tokeni**ni tushunadi (kamida bitta satri `section='pul'`; chala yozuv
  n=0 istisno — diagnostika). Token qolgan tur kalitlari bilan AND. Imzo/returns o'zgarmagan
  (`create or replace`, drop yo'q); `jurnal_v2/count/dash/ijrochilar` avtomat oladi. Prod `jurnal.html`
  tokenni yubormaydi → ta'sir yo'q. Klient: `jurnal_pul_filtr_ok()` → `usePul` (swr `pulok`, 1 kun);
  🔴 `loadUsePul()` `init()` da `load()` dan **OLDIN `await`** — bitta `Promise.all` da bo'lsa `load()`
  `argsV2` ni sinxron qurib tokensiz ketadi. Kesh kaliti `usePul` ni o'z ichiga oladi.
  🔴 Klientda tovar filtri YOZILMAYDI (sahifalash/count buziladi).
- **Ustunlar (desktop, 13/14):** № (+id 8 belgi, bosilsa copy) · Kiritilgan (`created_at`) ·
  Xarajat sanasi (`entry_date` + `davr_start/end`) · Qayerdan (Kt) · Qayerga (Dt) · Ijrochi ·
  Valyuta (pul satrining `currency`, USD → `fc_amount`) · Summa · Maqsad (`metaTags` chiplari:
  maxsus maydon, kommunal, filial, yuk — AI va davr tegisiz) · Izoh (`description`, o'chirish/chala
  izohi) · **AI xulosasi (2026-08-31 dan HAMMAGA — jurnal ruxsati yetarli; EF trigger baribir admin)** · Fayl (Chek/Hujjat/
  AI chek/Tablo → `openChek`) · Amallar. `maqsadHtml`/`sanaHtml` yo'q: `kiritHtml`, `xarajatHtml`,
  `valyutaCell`, `ijrCell`, `maqsadCell`, `izohCell`, `aiCell`, `faylCell`. Mobil `.jc-row` yorliqli.
- **AI xulosasi ustuni:** `refreshMeta()` 2-bosqich (2026-08-31 dan hammaga). 🔴 `rasm_tahlil`/`mashina_km` RLS va
  `rasm-tahlil` bucket 2026-09-05 gacha «faqat o'zi/admin» edi — AI chek/Tablo fayli boshqa jurnal userlariga
  ochilmasdi. `PROVODKA_RASM_JURNAL_RUXSAT.sql` (RUN kutilmoqda): `jurnal_entry_korish_ok(entry)` = admin OR
  (jurnal sahifasi ruxsati AND kassa view doirasi, `perm_op_key`), `jurnal_rasm_ok(rt)` — tahlil bog'langan
  yozuv orqali; policy'lar shu bilan kengaytirildi (egasi/admin saqlanadi) —
  `rtMap` (`rasm_tahlil` id bo'yicha)
  + `kmMap` (`mashina_km` entry bo'yicha). Chip: Shubhali / AI xato / Kutilmoqda / Tekshirmagan /
  Mos; ostida AI summa·sana (farq qizil), Tablo km (yozilgan farqi, yurgan km, so'm/km). Modal
  (`openChek`+`renderChekAi`) — batafsil ko'rinish, o'zgarmagan. Excel ustunlari tegilmagan.
- **Avto-tekshiruv + izoh↔modda AI (2026-08-31, faqat jurnal-dev):** `autoIssues(e,k)` —
  klientda, AI'siz, faqat CHIQIM: izoh <5 belgi / modda nomini takrorlaydi; sana: `entry_date ≠`
  kiritilgan kun (davrli yozuv istisno). `flagIssues()` = autoIssues + `entry.izoh_mos===false`
  + `entry.shubhali` → **Dt (Qayerga) katagi qizil fon** (`td.j-dt.j-flag`, mobil `.jc-acc.j-flag`),
  sabab title'da + AI xulosasi ustunida qizil satr (`.ai-sub.ai-auto`). "Faqat shubhali" filtri
  bularni ham oladi. **Izoh↔modda semantikasi — EF `izoh-tekshir`** (Haiku, admin-only, my_perms
  fail-closed, ≤20 yozuv/so'rov, har yozuv BIR marta): natija `entry.izoh_mos/izoh_sabab/
  izoh_tekshir_at` (`PROVODKA_IZOH_TEKSHIR.sql` — RUN kutilmoqda; `izoh_tekshir_yoz` RPC user JWT,
  service_role YO'Q; description tahrirlansa trigger verdictni null qiladi). Deploy:
  `EF_IZOH_TEKSHIR_DEPLOY.txt`. 🔴 SQL/EF yo'q bo'lsa hech narsa sinmaydi: `aiSel()` 42703 da eski
  ustun ro'yxatiga tushadi, `izohAiTekshir()` `'izoh_mos' in am` sharti bilan jim chiqadi.
- **Tor ekran (2026-08-31):** AI xulosasi ustuni 1272px oynada ekrandan chiqib "yo'qolgan" edi —
  sana/sarlavha/ijrochi `nowrap`lari olib tashlandi (Summa/Valyuta nowrap qoladi), `@media
  (max-width:1439px)` da padding 4px + `.j-id` yashirin + kt/dt `overflow-wrap:anywhere`.
  Jadval 1433→~975px, 14 ustun ekranga sig'adi; `<1300px` jwrap skroll zaxirasi qoladi.

### Jurnalda MB (CBU) kursi (2026-09-03, faqat `jurnal-dev.html`, klient-only)

Markaziy bank rasmiy JSON API: `https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/<YYYY-MM-DD>/` (CORS `*` —
brauzerdan to'g'ridan, SQL/EF yo'q; vendor qoidasi kutubxonalar uchun, ma'lumot API'si emas). Sarlavhada
`#mbcBox` chip + `#mbcDate` sana (kun bo'yicha tekshirish); kesh `sessionStorage` `prov-cbu:USD:<sana>` 12 soat
(`try/catch`), `AbortController` 8s, xato keshlanmaydi. Konvert yozuvlarida (`valyutaCell`, `k.ichki==='konvert'`)
`mbSpanHtml` — yozuv kursi vs o'sha `entry_date` MB kursi, farq % (`MB_OGOH=2` sariq, `MB_XAVF=5` qizil),
yo'nalish «$ sotib olish»/«$ sotish». 🔴 Render sinxron: kesh bo'lmasa `data-mbk-date` span chiziladi va fetch
tugagach FAQAT o'sha spanlar patch qilinadi (jadval qayta chizilmaydi); kunlar dedup, `MB_DAY_CAP=30`.
`init()` da MB so'rovi `await`siz — tarmoq bloklansa jurnal ishlayveradi. MB faqat rasmiy kurs beradi.
Panel `.mbbar` (dashboard'dan keyin, jadvaldan oldin; `#mbcTxt` qiymat, `#mbcBuy`/`#mbcSell` **hidden** —
bank sotib olish/sotish kursi uchun manba tasdiqlanmagan; `nbu.uz/uz/exchange-rates/json/` ehtimoliy manba,
2026-09-03 da bu mashinadan ulanmadi — tekshirilmagan).
**Konvert izohida MB kursi (2026-09-03, `kassa-dev.html`)**: konvert modali ochilganda tanlangan valyuta uchun
MB rasmiy kursi olinadi (`mbFetch`, kesh `prov-mbk:<CUR>:<sana>` 12 soat, 6s timeout) va `p_note` BOSHIGA
«MB 11 813 (03.09.2026)» qo'shiladi → `do_convert_v2` description'iga («… · kurs X · MB … · izoh»); pending
bo'lsa `convert_request.note` orqali approve'da ham o'sha (so'rov kunining kursi). Olinmasa izohga hech narsa
qo'shilmaydi, konvert bloklanmaydi.

### Ehson (xayriya) bo'limi — MUSTAQIL (2026-09-03, `ARX_PROVODKA_EHSON.md`, faqat dev)

🔴 **Izolyatsiya — YAKUNIY (2026-09-04 kech, Asilbek)**: **Ehson ichida KIRIM YOZISH JOYI YO'Q.** Buxgalter
`professional-dev.html` da oddiy provodka qiladi: Dt «Ehson jamg'armasi» (xarajat moddasi 94xx, `PROVODKA_EHSON.sql`
12.9 RUN paytida ochiladi, `ehson_kassa.xarajat_account_id`) / Kt kassa — pul shu yerda kompaniyadan CHIQADI (xarajat →
foyda/kapital kamayadi), jurnalda bir marta ko'rinadi. Shu yozuv **DEFERRED trigger** (`trg_ehson_kirim_line` on
`entry_line`, commit paytida — `ovqat_line_guard` naqshi; `trg_ehson_kirim_entry` — tahrir/o'chirish) orqali
`_ehson_kirim_sync(entry_id)` bilan `ehson_kirim` ga AVTOMAT tushadi (summa = Dt−Kt shu moddaga, `pul_kassa_id` = Kt
pul qatori, `ext_ref='entry:<id>:<kassa>'`); jurnalda o'chirilsa/tahrirlansa ehson_kirim ham o'zi yangilanadi.
🔴 Trigger HECH QACHON buxgalteriya yozuvini to'smaydi (xato → `raise warning`). `ehson_kirim_yoz`/`ehson_kirim_bekor`
imzosi qoldi, tanasi 42501 xato (+ authenticated'dan revoke) — Ehson useriga faqat kirim TARIXI (`ehson_kirim_royxat`)
o'qish. Shundan keyin hamma harakat (berish, reja) FAQAT `ehson_*` jadvallarida, Ehson qoldig'i kompaniya balansiga
kirmaydi. Tester isboti: `entry`/`entry_line`/`accounts` faqat 12-BO'LIMda (o'qish + trigger), `entry` ga yozuv YO'Q.
- 🔴 **«Ehson kirim» ruxsati (2026-09-06, Asilbek) — `ehson_kirim` BAYROG'I, sahifa emas.** Buxgalterga Ehson sahifasi
  berilmaydi, lekin jamg'armaga pul o'tkazishi kerak. `perm_pages()` 19 ta (18 sahifa + `ehson_kirim`); `perms-dev.js`
  da **`FLAGS`** (PAGES ga QO'SHILMAYDI — `firstAllowed()` uni sahifa deb 404 ga yo'naltirardi), `permFlagOk('ehson_kirim')`;
  index CARDS / promote PAGES yo'q; admin-dev `PVS_PAGES` ga `{key:'ehson_kirim', label:'Ehson jamg'armaga kirim'}` (Asilbek).
  Server: `accounts.ehson_kassa_id` (modda belgisi, `_ehson_xarajat_modda` yozadi) + **`trg_ehson_kirim_guard`** (BEFORE,
  12.11) — ehson moddasiga `entry_line` yozish faqat `ehson_kirim_ok()` (admin YOKI bayroq), service_role o'tadi. Klient:
  `professional-dev` accounts va `hodim-dev` `moddaList()` bayroqsiz userga moddani yashiradi (ustun yo'q → yashirmaydi).
  Semantika: `ehson_kirim` = faqat kirim · `ehson` = ko'rish + berish (kirim BERMAYDI) · ikkalasi = hammasi. Ehson Kirim
  tabida Professional'ga havola YO'Q (olib tashlandi).
  🔴 **RBAC qorovuli istisnosi (2026-10-05, `PROVODKA_RBAC_EHSON_KIRIM_RUXSAT.sql`, RUN kutilmoqda)**: `rbac_guard_entry_line()`
  ehson moddasini (`accounts.ehson_kassa_id`) oddiy xarajat moddasi deb «rolda bormi» deb to'sardi («9441 … rolingizda yoq») —
  endi `ehson_kirim_ok()` true bo'lsa rol tekshirilmaydi (konvert kurs farqi naqshi). Shu faylda «Konvert ustama» (V4,
  `conv_ustama_hisob_id`) uchun ham `perm_can_convert()` istisnosi qo'shildi (V4 da unutilgan edi). 🔴 `rbac_guard_entry_line`
  ning ENG OXIRGI versiyasi SHU faylda (avval PROVODKA_KURS_FARQI_AVTO.sql).
- **Sahifa** `ehson-dev.html`, kalit **`ehson`** — 18-kalit: `perm_pages()` (`PROVODKA_EHSON.sql`) = `perms-dev.js`
  `PAGES` = `index-dev.html` `CARDS`; nav 17 dev faylda (sidebar AI'dan keyin + sheet + prefetch), `promote.sh` PAGES;
  admin-dev `PVS_PAGES` — Asilbek (TaskFix repo). Tablar: Bosh · Oilalar · Ehson berish · Bu oy · Kirim · Tarix
  (`ehTab`, `localStorage` `eh-tab`). RPC yo'q bazada banner, sahifa buzilmaydi.
- **Model**: `ehson_kassa` (v1 bitta seed, sxema ko'p jamg'armaga tayyor) · `ehson_kirim` · `ehson_oila`
  (Excel 16 ustun + holat/hudud/keyingi_korib_chiqish/hujjat_path) · `ehson_azo` (yosh SAQLANMAYDI —
  `v_ehson_azo` `age()`) · `ehson_berish` (izoh NOT NULL ≥3, `ext_ref` takror, faqat soft-bekor) · `ehson_reja`
  (oilada bitta faol) · reja vs fakt = `v_ehson_oy` (jadval emas) · `ehson_tarix` audit. RLS: select
  `ehson_page_ok()`, yozish faqat RPC. Berish/kirim — ruxsatli user; tahrir/bekor/import/reja to'xtatish — admin.
  Bucket `ehson-hujjat` (private). 🔴 **`storage.objects` policy'siga qo'yilgan funksiya `authenticated` ga
  OCHIQ bo'lishi SHART** (2026-09-06 prod sabog'i): `_ehson_is_admin()` «ichki» deb revoke qilingan edi, lekin
  storage.objects bitta jadval — policy'lar OR bilan yig'iladi va `bucket_id=… and fn()` short-circuit'siz
  baholanadi → `xarajat-cheklari`/`rasm-tahlil`/`qarz-tilxat` ga yuklashda ham HAMMA non-admin user
  «permission denied for function _ehson_is_admin» olardi (yozuv saqlanib, chek yuklanmasdi). Grant
  `PROVODKA_KONVERT_FARQ_RUXSAT.sql` 2-bo'lim + `PROVODKA_EHSON.sql` moslashtirildi. Yangi bucket policy
  yozganda funksiya grantini tekshir.
- **Excel** (`Ehson_oilalar_jadvali_togrilangan.xlsx` namuna, 3 varaq): import faqat aynan shu sarlavhalar bilan,
  upsert `oila_kod`/`azo_kod`, «Yoshi» ustunlari tashlanadi, «Ehson tarixi» v1 da import qilinmaydi.
- Bosqichlar (ARX 7): 1 SQL+skelet+ruxsat ✅ · 2 jamg'arma+kirim ✅ · 3 oilalar+a'zolar+Excel ✅ · 4 berish ✅ · 5 bu oy ✅ · 6 tarix+stat+designer ✅.
- **2-bosqich (2026-09-04) — Kirim tabi** (`.ehk-*`, `.eh-modal`): jamg'arma kartasi (`renderKirimKassa`, `renderDash` dan
  chaqiriladi — Kirim tabi birinchi ochilganda `ehLoaded.bosh` orqali `loadDash()` ham ketadi), kirim formasi
  (`ehkSave` → `ehson_kirim_yoz`; manba chip: Kompaniya / «Xayriyachi: ism» / Boshqa; jamg'arma select FAQAT faol
  kassa >1 bo'lsa), tarix (`loadKirim` → **`ehson_kirim_royxat(p)`** — 2-bosqichda qo'shilgan RPC, 8.16-bo'lim:
  `{rows[{…,kim,bekor_kim,bekor_sabab}], jami, jami_summa}`; ism `profiles.full_name` dan security definer ichida,
  bekor sababi `ehson_tarix` dan; swr kalit `kirim:{from,to,q,bekor}`, «Yana 50 ta» keshlanmaydi), admin bekor
  modali (`ehson_kirim_bekor`, `qoldiq_manfiy` → rad). Sarlavha «Yangilash» = `ehRefresh()` (dash + ochiq tab).
- **3-bosqich (2026-09-04) — Oilalar tabi** (`.eho-*`): ro'yxat `ehson_royxat` (qidiruv, muhtojlik/holat/hudud/rejali
  filtr, swr `oilalar:{…}`, «Yana 50»), oila kartasi `ehson_oila_kart` (5 segment: Ma'lumot · A'zolar · Berishlar ·
  Reja · Tarix), oila/a'zo formalari. 🔴 `ehson_oila_saqla`/`ehson_azo_saqla` TAHRIRDA server HAMMA ustunni `p` dan
  qayta yozadi — klient har doim TO'LIQ obyekt yuboradi (hujjat yuklashdan keyin ham); `hujjat_path` yuborilmasa
  server `coalesce` bilan saqlaydi. A'zo o'chirish — inline tasdiq (`confirm()` yo'q). Hujjat: bucket `ehson-hujjat`
  `<oila_id>/hujjat-<ts>.<ext>` (admin, rasm canvas 1600px, PDF ≤4 MB), ochish `createSignedUrl`. **Excel import**
  (admin, `vendor/xlsx` lazy `ehoLoadXlsx`): varaq «Oilalar»/«Oila a'zolari» sarlavhalari namunaga AYNAN mos bo'lishi
  shart (apostrof normallashtirilib; ortiqcha ustunlar e'tiborsiz), aks holda RAD; sana Excel serial → ISO, «Yoshi»
  ustunlari tashlanadi, muhtojlik matni → `yuqori|orta|past`, oldindan ko'rish (yangi/yangilanadi/xato) → `ehson_import`.
  **Eksport** (hammaga): 3 varaq namuna sarlavhalari bilan, `ehoFetchAll` 1000+ qator sahifalab. «Ehson berish» tugmasi
  `window.ehBerishOila=id` + `ehTab('berish')` — 4-bosqich shu global'ni o'qiydi.
- **4-bosqich (2026-09-04) — Ehson berish tabi** (`.ehb-*`): oila qidiruv (`ehson_royxat`, keshsiz) → tanlash
  (`ehson_oila_kart`, `window.ehBerishOila` tab ochilganda o'qilib TOZALANADI) → forma: qoldiq (dash `kassalar`),
  summa > qoldiq → tugma o'chiq, tur segmenti (`EHB_TUR` — YAGONA xarita, Oilalar kartasi ham shundan), **izoh majburiy
  ≥3**, muddat rejimi `once` / `reja` (faol reja bo'lsa, `reja_id`) / `new` (avval `ehson_reja_saqla`, keyin
  «Birinchi oyni hozir berish» bo'lsa `ehson_ber` reja_id bilan). 🔴 `ext_ref='ehson:'+randomUUID()` forma uchun BIR
  marta, muvaffaqiyatdan keyin yangilanadi — `takror` javobi muvaffaqiyat (retry xavfsiz). 🔴 Reja yaratilib berish
  bajarilmasa (yoki «berish yo'q») rejim avtomat `reja` ga o'tadi — qayta bosilganda ikkinchi reja ochilib eskisini
  to'xtatmasin. Faol rejani to'xtatish — `ehRejaToxtat*` inline sabab (admin), Berish tanlovi va Oila kartasi Reja
  segmentida bitta kod. So'nggi 15 berish — `ehson_berish` embed `ehson_oila(fio,oila_kod)` (FK bor), admin bekor
  modali `ehson_berish_bekor`.
- **5-bosqich (2026-09-04) — Bu oy tabi** (`.ehm-*`): `ehson_oy(p_oy)` (swr `oy:YYYY-MM`, oy tanlash ‹ › / «Bu oy»),
  4 stat (reja · berildi · qoldi · bajarilish % + progress), filtr (hammasi/tugallanmagan/berildi + qidiruv klientda),
  jadval reja/berildi/farq/holat (`EHM_HOLAT`: berildi·qisman·kutilmoqda·qoldi — view `v_ehson_oy` hisoblaydi),
  «Rejadan tashqari» ro'yxat, Excel (2 varaq). ⚠️ `v_ehson_oy` muddatsiz reja uchun faqat joriy oygacha qator beradi —
  kelasi oyda faqat muddatli rejalar ko'rinadi (UI eslatma). Qatordagi «Berish» FAQAT joriy oyda va holat≠berildi:
  `ehmBer(oila,reja,qoldiq)` → `window.ehBerishOila` + **`window.ehBerishPreset={reja_id,summa}`** → Berish tabi;
  preset `ehbPick` OXIRIDA (`ehbLoadKart` dan keyin, `ehbResetForm` dan keyin) qo'llanadi: faol reja id mos kelsa
  rejim `reja`, summa to'ldiriladi, preset tozalanadi. Berish/bekor/reja to'xtatishdan keyin `loadOy(true)`.
- **6-bosqich (2026-09-04) — Tarix tabi + Bosh stat** (`.eht-*`): **`ehson_berish_royxat(p)`** (8.17, yangi RPC —
  `{from,to,oila_id,tur,holat,kim,q,limit,offset}` → `{rows[…,fio,oila_kod,kim,bekor_sabab,bekor_kim], jami,
  jami_summa, tur_jami, masullar}`; STABLE — temp jadval YO'Q, filtr `uuid[]` massiv orqali bir marta), Excel «Ehson
  tarixi» varag'i namuna sarlavhalari bilan (filtr bo'yicha hammasi, ≤5000 qator sahifalab). Bekor — Berish tabidagi
  `ehbBekor(id,row)` umumiy modal (ikkinchi argument Tarix qatori). Bosh tab: muhtojlik taqsimoti (`d.muhtojlik`,
  stacked bar), «Bu oy kutilayotgan» 5 ta (`ehson_oy()`, swr `dash:oy`), «Oxirgi 5 berish» (`ehson_berish_royxat
  {limit:5}`, swr `dash:recent`), «Bu yil berildi» kartasi (`d.jami_yil`).

### Rasm AI — prod 403 sabog'i (2026-08-30)

`rasm-detect` EF avval `has_provodka || is_admin` talab qilardi; uni chaqiradigan yagona sahifa
`hodim.html` esa `allowed_pages` bilan cheklanmaydi → 80% user 403 olardi, klient jimgina yutardi.
Endi EF: yaroqli sessiya + `my_perms()` xatosiz = ruxsat (fail-closed saqlanadi). Klient xatoni
konsolga HTTP status bilan yozadi. **Spidometr moddasi (`spidometr_ai`) endi chekni ham majburiy +
AI qiladi** (`chekRequired()`/`aiChekOk()` ikkala bayroqni ko'radi): benzin/gaz = chek + tablo.

### Aros yuk BOJXONA limiti (2026-09-06, `AROS_YUK_DETAIL_API.md`, `PROVODKA_YUK_BOJXONA.sql`, faqat dev, RUN kutilmoqda)

Provodka'da yukka qo'shilgan tannarx (`yuk_tannarx`) jami Aros'dagi bojxona (+ yo'l foizi) dan OSHMASIN.
Bojxona faqat Aros **detail** API'da (`product-incomes/{id}/`): har qatorda `custom_clearance_uzs` (BIR DONA, so'mda);
hujjat darajasidagi `custom_clearance_uzs`/`fare_percent` null bo'lsa har tovar alohida. Jami HAR DOIM qatorlardan:
Σ custom × quantity (2794 → 600 000). `currency_rate` (hujjat, 67) ISHONCHSIZ — ishlatilmaydi.
- **n8n**: `Aros Provodka - Yuk Bojxona Sync` (`yFKvjPrdBWCciaTK`, har 30 daq, 30 kun oyna, detail batch 5/2500ms —
  rate-limit; `N8N_YUK_BOJXONA_SYNC.js`) → `sync_yuk_bojxona` (service_role) → `aros_yuk_bojxona`. Kreditlar (Aros
  Basic Auth ×2, Supabase API) — Asilbek. `Aros Provodka - Yuk Detail API` (`yZkGLRDs1ujk8EFo`, `N8N_YUK_DETAIL_API.js`)
  — xom detail'ni ko'rish uchun proxy (`?id=`).
- **RPC** `yuk_bojxona_jami(p_ids int[])` → `{ "<id>": {bojxona_uzs, fare_uzs, limit_uzs, qoshilgan_uzs, qoldi_uzs, rejim, currency,
  synced_at} }`; **`yuk_tannarx_qosh` qayta e'lon** (imzo bir xil, tana PROVODKA_YUK_TANNARX.sql 5-BO'LIM + «1.5-BOSQICH»
  limit, advisory lock): qo'shilgan + yangi > limit → `{ok:false, kod:'limit', error, yuk_id, limit_uzs, qoshilgan_uzs,
  qoldi_uzs}`, HECH NARSA yozilmaydi; Aros qatori yo'q / limit 0 → tekshirilmaydi (ogohlantirish).
  🔴 **2026-09-15 dan `yuk_tannarx_qosh` ning ENG OXIRGI versiyasi `PROVODKA_YUK_PROF_TANNARX.sql` da** (5-argumentli,
  `p_limit_ogoh` bilan) — bu fayl eski 4-argumentlisini DROP qilib qayta yaratadi. 🔴 Shundan keyin shu faylning
  6-BO'LIMini (yoki `PROVODKA_YUK_TANNARX.sql` 5-BO'LIMini) QAYTA RUN QILMANG: ular 4-argumentli ikkinchi nusxani
  tiklaydi va 4 argument bilan chaqirilganda Postgres «function is not unique» xatosini beradi.
- **UI** `tannarx-dev.html`: ustun «Aros bojxona» (`bojCellHtml`, progress ≥90% sariq, ≥100% qizil; ma'lumot yo'q/limit 0 → «—»),
  modal `bojCheck` (har yuk qoldi, oshsa Saqlash yopiq), `loadBojxona` (`yuk_bojxona_jami`, swr `yuk:` kaliti ichida; RPC yo'q → jim).

### Professional'da chek majburiyligi + AI chek (2026-09-06 URGENT, faqat `professional-dev.html`)

Modda 9432 «Internet Tulov» (`ai_tekshir=true`, `chek_majburiy=false`) — buxgalter Professional'dan 12 yozuvni
cheksiz/AI'siz yozgan. Sabab: `chekRequired()` faqat `chek_majburiy` ni ko'rardi (hodim'da `ai_tekshir`/`spidometr_ai`
ham), kengaytirilgan rejimda esa chek UMUMAN talab qilinmasdi. Endi `chekFlag(a)` = uchala bayroq (hodim bilan BIR XIL),
`chekRequired()` rejimga qaraydi: adv → `chekRequiredAdv()` (Dt satr moddasi, `filialRequiredAdv` naqshi), Saqlash
`updateTotals` da `cok` bilan bloklanadi, `doSaveAdv` alert guard, `chekSync` adv'da `updateTotals()`.
**AI tahlil** hodim-dev'dan aynan ko'chirildi: `aiChekOk` (adv: `aiModdaAdv()`), `startChekAi` → EF `rasm-detect`
(user JWT, 25s), `aiSnap()` saqlashdan OLDIN / `aiBind()` KEYIN → RPC `entry_ai_bogla` (egalik `xm_entry_yoz_ok`),
4 yo'l: `doSaveSimple`, `doSavePending`, `confirmTaqsim` (`taqsimCtx.ai`), `doSaveAdv`. PDF/hujjat → AI yo'q.
Spidometr (tablo) professional'ga ko'chirilmagan. Ma'lum chegara: adv'da Dt bayroqli modda + Kt kassa satri YO'Q bo'lsa
fayl biriktirilmaydi (avvaldan shunday).

### Xarajatga JADVAL biriktirish (2026-09-02, `BRIEF_PROVODKA_JADVAL.md`) — faqat dev

Hodim Excel'dan oziq-ovqat ro'yxatini (40 qator × 5 ustun) Izoh maydoniga qo'yardi — `<input>`
qator/tab belgilarini yutib `description` 1500 belgilik blob bo'lardi (Telegram + jurnal hunuk).
Endi jadval **izohdan alohida**: `entry.jadval jsonb` (`PROVODKA_JADVAL.sql`, RUN kutilmoqda).
Shakl: `{v:1, manba:'paste'|'xlsx', fayl, cols:[], rows:[[...]], jami, n}` — katak raqamga
o'xshasa **number** (`210 000,00` → 210000), aks holda string; `jami` = kataklarida
`жами|хаммаси|hammasi|jami|итого|всего|total` bo'lgan qatorlardagi eng katta raqam.
Chegara: ≤500 qator, ≤16 ustun, klient ≤100 KB (server constraint 120 KB).
- **`hodim-dev.html`** (`.jd*`, `jadvalParse()` sof funksiya): `#izoh` `paste` hodisasi — matnda
  `
` VA (`	` yoki ≥3 raqamli qator) bo'lsa jadval deb olinadi, izoh o'zgarmaydi; «Excel yuklash»
  — `vendor/xlsx` LAZY (`ai-dev` naqshi). Karta: qator soni · jami · oldindan ko'rish · ✕;
  summa bo'sh bo'lsa jami avtomat to'ldiriladi (faqat UZS), farq bo'lsa sariq ogohlantirish
  (bloklamaydi). **4 saqlash yo'li**: oddiy insert (`entryPayload.jadval`), taqsim/ovqat
  (`p_data.jadval` — RPC'larning oxirgi versiyasi `PROVODKA_JADVAL.sql` da qayta e'lon qilingan),
  pul so'rash (`sorov_yarat` dan KEYIN `entry_jadval_yoz(p_ext_ref, p_jadval)` — imzo o'zgartirish
  taqiq bo'lgani uchun alohida RPC: egalik `created_by`, 30 daqiqa, bir marta). Top-up yo'lida
  entry yo'q — chaqirilmaydi. 🔴 `jadval===null` bo'lsa payloadga kalit QO'SHILMAYDI — ustun yo'q
  bazada oddiy xarajat 42703 bilan yiqilmasin; jadvalli insert 42703 bersa jadvalsiz QAYTA insert
  qilinmaydi (ext_ref takror), toast + `tokenTugat()`.
- **`jurnal-dev.html`**: `refreshMeta()` faqat `jd_n:jadval->n,jd_jami:jadval->jami` o'qiydi
  (to'liq jadval emas; 42703 → eski ustun ro'yxati, `aiSel` naqshi). Izoh katagida chip
  «Jadval · N qator · jami» → `#jdModal` (`.jd-*`, chek modalidan alohida) — to'liq jadval
  bosilganda o'qiladi, «Excel» mavjud lazy `loadXlsx()` + CSV zaxira. `autoIssues()` "izoh <5
  belgi" qoidasi jadvalli yozuvda o'tkazib yuboriladi.
- **Telegram**: `PROVODKA_JADVAL_NOTIFY.sql` — `hodim_notify_pending` javobiga `jadval_n/jadval_jami`
  (`to_jsonb(e)` naqshi — ustun yo'q bo'lsa null). `N8N_XABAR_TUZ.js` = `N8N_HODIM_NOTIFY.js`
  ichidagi `jsCode` (bayt-ma-bayt, ikkalasi birga tahrirlanadi): izoh 300 belgidan kesiladi,
  «📋 Jadval: N qator · jami X so'm». n8n'ga **qo'lda** qo'yiladi (MCP update kreditlarni uzadi).
- **Modda bayrog'i `accounts.excel_jadval`** (`PROVODKA_JADVAL_2.sql`, RUN kutilmoqda; `sozlama-dev`
  «Excel» katakchasi, `set_modda_flag(...,'excel',...)`): jadval FAQAT yoqilgan xarajat turida —
  `jadvalOk()` false bo'lsa paste oddiy o'tadi, Excel tugmasi yashirin, modda almashsa jadval tozalanadi.
  Ustun bazada yo'q bo'lsa (undefined) hamma joyda o'chiq. `jdApplyTo/jdRenderInto` — bitta yadro,
  ikki holat (`JD_STATE_MAIN` asosiy forma, `JD_STATE_RX` Ruxsat so'rash Tab 2).
- **Ruxsat so'rash (Tab 2)**: `ruxsat_yopiq_moddalar()` javobida `excel` kaliti; yoqiq bo'lsa `#rxJdWrap`
  (Excel + paste) → `ruxsat_yarat` dan KEYIN `ruxsat_jadval_yoz(p_ext_ref, p_jadval)` (`ruxsat_sorov.jadval`;
  egalik `hodim_id`, pending, 30 daqiqa, bir marta). `ruxsat_tasdiq` jadvalni yaratilgan `entry` ga
  ko'chiradi. `ruxsat_qator`/`sorov_qator` ro'yxatga `jadval_n/jadval_jami` beradi (to'liq jadval emas).
- 🔴 **6-bosqich (2026-09-03): erkin Excel/paste O'RNIGA BITTA SHABLON** (`BRIEF_PROVODKA_JADVAL.md` 6-bosqich).
  `hodim-dev`: paste → jadval yo'li O'CHIRILGAN (izoh oddiy matn); «Shablonni yuklab olish» (`jdShablonYuklab`,
  SheetJS lazy: A1 marker `AROS-PROVODKA-XARAJAT-V1`, 6-qator `№|Nomi|Miqdor|Birlik|Narx|Summa`, 7–46 qator,
  F=`C*E` formula, 47 `JAMI`) + «To'ldirilgan shablonni yuklash» (`jdFromTemplate`: marker+sarlavha mos
  kelmasa RAD). JSON shakli o'zgarmagan (+ixtiyoriy `shablon:'xarajat-v1'`) — jurnal/sorovlar/Telegram eskicha.
  **Jadval jami > xarajat summasi → saqlash BLOKLANADI** (`jdCheck`, `saveHodim`/`srvSave`/`rxSave`),
  jami < summa → sariq, summa bo'sh → jami avtomat.
- **`sorovlar-dev.html`**: kartada chip «Jadval · N qator · jami» → `#jdModal` (jurnal-dev nusxasi, z-index 210);
  ruxsat → `ruxsat_sorov.jadval` (RLS: hodim/kimdan/admin), pul so'rash → `entry.jadval` (`entry_id`).

### Ruxsat so'rovida MODDA TALABLARI (2026-09-09, `BRIEF_PROVODKA_RUXSAT_TALAB.md`, `PROVODKA_RUXSAT_TALAB.sql` — RUN kutilmoqda) — faqat dev

Yopiq moddaga «Ruxsat so'rash» (Tab 2) moddaning bayroqlarini UMUMAN bilmasdi: chek/filial/davr/
kommunal/maxsus maydon so'ralmasdi, Excel esa ixtiyoriy edi. `ruxsat_tasdiq` provodkani **serverda
o'zi** yozgani uchun bu yo'l moddaning HAMMA talabini chetlab o'tardi (Tab 1 «Pul so'rash» esa asosiy
formani ishlatgani uchun hammasidan o'tadi — farq shundan). 🔴 **Excel/jadval endi MAJBURIY**
(`jdRequired()`, `JD_REQ_MSG`; `saveHodim`/`srvSave`/`rxSave` uchalasida) — avval «(ixtiyoriy)» edi
va hodimlar oziq-ovqat ro'yxatisiz yuborishardi.

- **`ruxsat_talab(p_modda)`** — YAGONA manba: `chek` (=`chek_majburiy|ai_tekshir|spidometr_ai`), `ai`,
  `izoh`, `davr`, `filial`, `kommunal` (kod 9413), `excel`, `maydon`/`maydon_req`, `bloklangan`/`blok_sabab`.
  `ruxsat_yopiq_moddalar()` (har elementga `talab`) ham, `ruxsat_yarat_v2` ham shundan o'qiydi.
- **`ruxsat_yarat_v2(p_data jsonb)`** — YANGI. 🔴 Eski `ruxsat_yarat(uuid,uuid,numeric,text,uuid,text)`
  **TEGILMAYDI** (prod `hodim.html` uni chaqiradi); v2 uni **ichidan** chaqiradi → kassa/summa/kimdan/
  «pul yetadimi» qoidalari bir joyda qoladi, bitta tranzaksiya = metadata **atomar**. Talablarni
  SERVER majburlaydi (UI dan mustaqil). `ovqat_modda`/`spidometr_ai` — **RAD** (so'rov shakli ularni
  ifodalay olmaydi; yarim qo'llab-quvvatlashdan ko'ra ochiq rad).
- 🔴 **Chek ko'chirilmaydi.** Storage insert policy `perm_check_accounts([kassa_id])` talab qiladi —
  tasdiqlovchi hodimning kassa papkasiga yoza olmaydi, demak «tasdiqdan keyin ko'chirish» ISHLAMAYDI.
  Buning o'rniga klient entry id'sini OLDINDAN yaratadi (`ruxsat_sorov.entry_uid`), chekni odatdagi
  yo'lga (`xarajat-cheklari/{kassa_id}/{entry_uid}.jpg`) yuklaydi, `ruxsat_tasdiq` esa `entry` ni
  **aynan shu id bilan** yaratadi. Chek RPC dan OLDIN yuklanadi; `entry_uid` tokenga bog'langan.
- ⚠️ `ruxsat_sorov.filial_ids` endi bo'sh emas → `sorov_post_tosiq` **limit shoxi** ruxsat yozuviga ham
  ishlaydi (eski izohda «taalluqli emas» deyilgan edi — ataylab o'zgardi).
- **Maxsus maydonlar bloki NUSXALANMAYDI:** `#mxdSect` **elementining O'ZI** modalga ko'chiriladi
  (`rxMxdEnter`/`rxMxdExit`, `#rxMxdSlot`), yopilganda joyiga qaytariladi. Mxd dvigateli uchala faylda
  aynan bir xil qoladi; yagona tikuv joyi — blok oxiridagi ikki adapter, ular endi kontekstga qaraydi:
  `mxdModdaId=()=>(rxMxdAktiv?rxModda:selModda)`, `mxdAfterChange` → `rxUI()` yoki `updateSave()`.
  `mxdVals` bitta — kontekst almashganda asosiy forma holati saqlanadi/tiklanadi (`mxdValsMain`).
  `rxMxdExit()` `srvClose()` da `rxReset()` dan **OLDIN** va `srvTab(1)` da; `rxPane2Ochiq()` qorovuli
  bor, chunki `rxUI()` modal yopiq holatda ham chaqiriladi (init/`rxModdaLoad`).
- **AI chek ruxsat yo'lida YO'Q** — `entry_ai_bogla` mavjud yozuvni talab qiladi. Chek rasmi baribir majburiy.
- **Fail-open ataylab:** `talab` kaliti kelmasa (SQL hali RUN qilinmagan) eski `ruxsat_yarat` bilan
  ketiladi — aks holda RUN bo'lguncha ruxsat so'rash butunlay ishlamay qolardi.
- **`sorovlar-dev.html`**: ruxsat kartasida «Chek» chipi (`rxOpenChek` → signed URL) + jadval chipi bitta
  qatorda; `rxTalabMetaHtml` filial/davr/kommunal. Filial NOMI serverda yig'iladi (`ruxsat_qator.filial_nom`) —
  bu sahifa filiallar ro'yxatini yuklamaydi. 🔴 Bu faylda `toast()` **yo'q** — `qarorXabar()`/`banner()` ishlatiladi.

### Qarz (kredit) boshqaruvi (2026-09-02, `ARX_PROVODKA_QARZ.md`, `PROVODKA_QARZ.sql`) — faqat dev

Kompaniya o'z pulidan qarz beradi. Joylashuv: **`qarzdor-dev.html` tablari** (Qarz berish · Kutilayotgan ·
Tilxat kutilmoqda · Kontragentlar = eski 4010/6010+yuk, `#tab-kontr` ichida, mantiqi tegilmagan) — yangi
sahifa emas, `qarzdor` ruxsat kaliti. Qarorlar: foizsiz, faqat UZS, **kechirish YO'Q**, kechikish 0 kundan.
- **Hisoblar**: `4700` konteyner → `4710` xodimlarga (ichki), `4720` boshqa shaxslarga (tashqi); `type='aktiv'`,
  section 4010 niki. 🔴 Qarzdorga alohida hisob OCHILMAYDI — kesim `qarz` jadvalidan. 5xxx kod ishlatilmaydi.
- **Jadvallar**: `qarzdor` (ichki=`aros_staff.staff_id`, tashqi=ism/familya), `qarz` (holat: `tilxat_kutilmoqda`
  → `faol` → `yopildi`; `bekor` faqat draft), `qarz_jadval` (grafik: oylik N qator, oxirgisi qoldiqni oladi,
  `qarz_oy_qosh` oy-oxiri clamp), `qarz_tolov` (FIFO), `tilxat_shablon` (joy-tutuvchilar `{ism}…{summa_soz}`),
  `qarz_tarix`, `qarz_notify` (outbox). RLS select `qarz_page_ok()` = admin yoki `sorov_page_ok('qarzdor')`
  (`sorov_page_ok` authenticated'dan revoke — RLS'da to'g'ridan chaqirib bo'lmaydi, shuning uchun qobiq).
- 🔴 **Pul FAQAT `qarz_faollashtir` (Dt 471x / Kt kassa) va `qarz_tolov` (Dt kassa / Kt 471x) ichida**, user JWT
  bilan → `trg_perm_guard_entry_line` avtomat. `sorov_kassa_bal ≥ summa`, tashqi qarz rasmsiz faol bo'lolmaydi
  (RPC + CHECK), `faol` `entry_id`siz bo'lolmaydi (CHECK). `ext_ref` `qarz:<id>` / `qarz_tolov:<id>`;
  `qarz_yarat` mijoz `ext_ref` qabul qiladi → takror `{ok:false,kod:'takror',id}`. Ichki `qarzdor_yarat` idempotent.
- **Tilxat**: bucket `qarz-tilxat` (private, `<qarz_id>/tilxat.jpg`, insert/update `qarz_rasm_ok`), shablonlar
  `sozlama-dev` «Tilxat shablonlari» kartasi (admin), chop etish yangi oynada, rasm `canvas` 1600px.
- **Telegram**: workflow **`pVAu9s0bL4yJGfGH`** «Aros Provodka - Qarz Notify» (5 daqiqa: `qarz_notify_pending`
  → `N8N_QARZ_NOTIFY.js` Xabar Tuz → Telegram → `qarz_notify_belgila`; kunlik 09:00 `qarz_eslatma_navbat`).
  Faqat `hodim_notify_admin` adminlariga. `hodim_notify` jadvaliga tegilmagan. 🔴 `update_workflow` ISHLATILMAYDI.
- Jurnal: qarz yozuvlari `source='qarz'` — Chiqim/Kirim avtomat; balans 4700 AKTIV; cashflow avtomat.
  🔴 **Bazada `entry_source_check` CHECK bor** (repodagi SQL'da yo'q, Supabase'da qo'lda qo'yilgan):
  `source` faqat ruxsat etilgan qiymatlar (manual, aros_auto, …). Yangi `source` qiymati kiritilsa cheklov
  kengaytirilishi SHART — `PROVODKA_QARZ.sql` 14a-bo'limi naqshi (`pg_get_constraintdef` o'qib `ARRAY[`
  boshiga qo'shadi, mavjud ro'yxat tegilmaydi, idempotent).
- **4-bosqich (2026-09-03, ARX 14-bo'lim)**: nav yorlig'i «Qarzdorlar» → **«Qarz»** (kalit/`href` `qarzdor`
  o'zgarmagan). Sahifada yuqori segment (`qzTop`, `localStorage` `qz-top`): **«Bizdan qarzdor»** (yangi tizim:
  Qarz berish · Kutilayotgan · Tilxatlar) · **«Biz qarzdor»** (`#tab-kontr`, eski 4010/6010 + yuklar, tegilmagan).
  🔴 **UI'da ichki/tashqi YO'Q** — qarzdor «Mavjud ro'yxatdan» (aros_staff + avval qo'shilgan shaxslar bitta
  picker, `qzPick={kind:'staff'|'qarzdor'}`) yoki «Yangi qarzdor»; DB'da `qarzdor.tur` o'zi hosil bo'ladi
  (staff→'ichki'/4710, shaxs→'tashqi'/4720). **Tilxat rasmi**: staff bo'lmagan qarzdorga MAJBURIY (klient +
  server `tilxat_kerak`), staff'ga ixtiyoriy — `qarz_tilxat_yuklandi` endi `faol` holatni ham qabul qiladi
  (holat o'zgarmaydi). **`qarz.taskfix_link`** (CHECK `^https?://`, ≤500; `qarz_yarat` xato kodi
  `taskfix_link_notogri`; `qarz_qator` qaytaradi) — kartalarda chip, faqat http(s) chiziladi.
- **5-bosqich (2026-09-03 kech, ARX 15-bo'lim)**: 🔴 **tilxat HAMMAGA majburiy** — `qarz_yarat`
  `tilxat_kerak=true` doim, ichki qarz ham `tilxat_kutilmoqda` dan boshlanadi (auto-faol yo'li olib
  tashlandi); oqim bitta: yarat → rasm → `qarz_tilxat_yuklandi` → `qarz_faollashtir`. Oyma-oy: boshlanish +
  tugash sanasi → oylar soni/oylik summa klientda hisoblanadi (`qzMonthsBetween`, `floor(summa/n)`), payload
  o'zgarmagan (server `tugash`ni o'zi hisoblaydi). Shablon: `tilxat_shablon.matn` null bo'lishi mumkin —
  yangi shablon nom + fayl (pdf/jpg/png) bilan yaratiladi (`shablon/<id>.<ext>`), chop etish faqat matn bo'lsa.

### Standart xarajatlar — filial hodimlariga ochiq moddalar + rol limiti OVERRIDE (2026-09-07, `PROVODKA_STANDART_ROL.sql`, faqat dev, RUN kutilmoqda)

Asilbek: filial tanlanganda FAQAT shu filial hodimlariga (rol orqali) ochiq moddalar ko'rinsin, qolgani yashirin; rol limiti
ko'rinsin, filial limiti uni override qilsin.
- **RPC** `standart_filial_moddalar(p_filial uuid)` → `{filial, hodimlar[{staff_id,toliq_nom,lavozim,rollar[]}], moddalar[{modda_id,
  code,name,hodim_soni,hodimlar[],rol_limit_min,rol_limit_max,cheksiz_bor,filial_limit_uzs}]}`. Filial ↔ hodim: `accounts.name`
  (filial, `kassa_turi='filial' and parent_id is null`) = `staff_branch_map.provodka_filial` → `branch_id` ∈ `aros_staff.branch_id`
  YOKI `branches[]`. Rol manbai `rbac_staff_ovqat` naqshi: `aros_staff.user_id` bog'langan → `rbac_user_role` (admin → hamma faol
  xarajat modda, cheksiz), aks holda `rbac_staff_role`. Ruxsat: admin YOKI `perm_has_page('standart')` (pg_proc), fail-closed.
- **OVERRIDE** — `rbac_limit_entry_line()` qayta e'lon (tana saqlangan): `entry.filial_ids` dagi filial uchun `standart_xarajat` da
  (filial, modda) limiti bo'lsa ROL limiti tekshirilmaydi (filial limiti `trg_limit_guard_entry_line` bilan baribir tekshiriladi).
  `filial_ids` bo'sh → eski yo'l.
- 🔴 **Filial ↔ Aros bo'limi bog'lash** (2026-09-07 kech): `staff_branch_map.provodka_filial` = Aros STAFF bo'lim nomi («Andijon»), filial
  kassasi esa «Andijan Xolis kassa» — nom bo'yicha join HECH QACHON mos kelmaydi. Yangi `staff_branch_map.filial_id uuid` (additive),
  `standart_branch_takliflar(p_filial)` (norm + translit 11 juftlik + `standart_ball`: 3 = teng/ichida, 2 = 4 harf; `taklif` FAQAT ball≥3
  — ball 2 «Izza Zapchast»→Izza Showroom kabi yolg'on moslik berardi), `standart_branch_bogla(p_filial, int[])` (admin). Standart
  sahifasida `bog_yoq` → «Bo'limlarni bog'lash» modali (`#bogModal`, takliflar oldindan belgilangan, ball 2 «ehtimoliy» belgilanmaydi).
- 🔴 **RUXSAT TUZATILDI + AVTOMATIK BOG'LASH (2026-09-09, `PROVODKA_STANDART_RUXSAT.sql`, RUN kutilmoqda)** —
  Asilbek: «faqat admin limit qo'yadi yoki faqat admin filialni bog'laydi bo'lib qolgan ekan». Sahifaning
  **o'qish** tomoni allaqachon `admin OR perm_has_page('standart')` edi, **yozish** tomonida esa qat'iy
  `is_admin()` qolib ketgan edi (`standart_limit_set` · `standart_limit_delete` · `standart_branch_bogla`) —
  ya'ni ruxsati bor odam hammasini KO'RARDI, lekin hech narsani o'zgartira olmasdi. Endi uchalasi ham
  **`standart_page_ok()`** (yagona qoida, `perm_has_page` yo'q bazada fail-closed). Klientda `isAdminUser()`
  gate'lari **`canStdEdit()`** ga o'tdi (sahifa `permGate()` dan o'tgan bo'lsa ruxsat bor) — bitta joyda.
- **`standart_branch_avto_bogla()` (YANGI)** — hamma filial uchun taklifni (`standart_ball >= 3`, takliflar
  RPC bilan AYNI mezon) bir zarbda qo'llaydi. 🔴 FAQAT `filial_id is null` bo'limlar — **qo'lda qilingan
  bog'lanish hech qachon ustidan yozilmaydi**. Bir bo'lim ikki filialga TENG ball bersa bog'lanmaydi,
  `chalkash[]` da qaytadi (taxmin qilish noto'g'ri bog'lanishdan yomonroq). Taklifi yo'q bo'lim bog'lanmagan
  qoladi; bog'langanini ham `#bogModal` dan tahrirlash mumkin (Asilbek: «noto'g'ri bo'lsa edit uchun ochiq
  qolsin»). Temp jadval YO'Q — sof CTE; `yoz` ma'lumot o'zgartiruvchi CTE bir marta bajarilib, natijasiga
  ikki marta murojaat qilinadi. UI: `#bogModal` footerida va `bog_yoq` ekranida «Avtomatik bog'lash»
  (`avtoBogla`), natija bannerda (`.banner.ok`/`.banner.warn` — banner avval faqat qizil edi).
- **UI** `standart-dev.html`: «Hodimlarga ochiq moddalar» bo'limi (N hodim, rol limiti, override chip / «Limit qo'yish»),
  hodimlar `<details>`, limit modali select faqat ochiq moddalar (+ «Barcha moddalarni ko'rsatish»), ochiq bo'lmagan modda limitida
  sariq ogohlantirish; kesh `prov-swr:std-fm:<fid>` 5 daq (`swrClear` logout'da); RPC yo'q → eski ko'rinish.

### Ehson jamg'armasi → child kassalar + pul turlari — ZAKOT (2026-09-07, `ARX_PROVODKA_EHSON_ZAKOT.md`, `PROVODKA_EHSON_ZAKOT.sql`, faqat dev, RUN kutilmoqda)

🔴 Asilbek: «bu faqat zakot uchun». Ildiz «Ehson jamg'armasi» = KONTEYNER (`ehson_kassa.is_container`, yangi kirim/berish
YO'Q, eski yozuvlar tarixda) → child `ehson_kassa` (parent_id: **Ehson soliq · Ehson asosiy · Zakot**, dinamik — admin
`ehson_kassa_saqla`) → `ehson_pul_turi` (naqd/dollar/karta/click, dinamik — `ehson_pul_turi_saqla`). Har child O'Z 94xx moddasi
(`_ehson_xarajat_modda`, nom «Ehson jamg'armasi · Zakot»); `_ehson_kirim_sync` naqshi o'zgarmagan — kompaniya balansiga ta'sir
YO'Q (Dt xarajat / Kt kassa). Pul turi: `entry.ehson_pul_turi` → `ehson_kirim.pul_turi/valyuta/fc_summa`; tanlanmasa Kt kassadan
taxmin (USD→dollar, click/payme→click, aks holda naqd — faqat kassada faol kod bo'lsa).
- 🔴 **`provodka_yoz`/`xarajat_saqlash_taqsim` `entry.ehson_pul_turi` ni YOZMAYDI** (imzo/tana tegilmagan) — Professional saqlashdan
  KEYIN `entry_ehson_pul_turi_yoz(p_ext_ref, p_pul_turi)` (egalik, 30 daq, bir marta, `_ehson_kirim_sync` qayta) —
  `entry_jadval_yoz` naqshi. `doSavePending` (9110) ehson bo'lolmaydi — chaqirilmaydi.
- RPC: `ehson_kassa_daraxt()` (admin/ehson sahifasi/ehson_kirim bayrog'i) — Professional kaskadi va Ehson admin uchun BITTA manba;
  `ehson_ber` (+`pul_turi`, dollar → `fc_summa` USD, kurs `conv_baza_kurs('USD')` pg_proc bilan, `pul_turi_kerak`/`kurs_yoq`/
  `kassa_konteyner`, qoldiq `v_ehson_kassa_pul` kesimida); `ehson_dash().kassalar[+parent_id,is_container,tartib,pul_turlari]`;
  `ehson_kirim_royxat`/`ehson_berish_royxat` (+kassa_id/pul_turi filtri, qatorda pul_turi/valyuta/fc_summa/kassa_nom).
- **Professional** (`professional-dev.html`): modda modalida «Ehson jamg'armasi» guruhi → child → pul turi (qoldiq bilan), chip
  «Ehson jamg'armasi › Zakot › Naqd»; adv rejimda Dt satr uchun ham; `ehsonDaraxt` swr 5 daq, RPC yo'q → eski ro'yxat; qidiruv
  «Zakot» kaskadni ochadi; valyuta nomuvofiqligi sariq ogohlantirish (bloklamaydi).
- **Ehson** (`ehson-dev.html`, `ehHasZakot` bayrog'i, SQL RUN bo'lmasa AYNAN eski UI): Kirim kartasi ildiz + childlar + pul turi
  qoldiqlari; Berish — kassa select har doim + pul turi select, dollar → summa USD (`fc_summa`), valyuta almashsa summa tozalanadi;
  Tarix — kassa/pul turi filtri + «Jamg'arma» ustuni (Excel `EHT_HEAD_TARIX`, Oilalar importi `EHO_HEAD_TARIX` tegilmagan);
  admin «Jamg'arma kassalari» paneli (Kirim tabi). Bu oy tabida kassa filtri YO'Q (`ehson_oy` o'zgartirilmagan).
- Hodim-dev TEGILMAGAN (ehson moddalari bayroqsiz yashirin). Sukut qarorlar: dollar USD'da; nisob/2.5% hisoboti keyingi bosqich.

### Ehson ichida QARZ bo'limi (2026-10-04, `PROVODKA_EHSON_QARZ.sql`, faqat dev, RUN kutilmoqda)

Asilbek: jamg'armadan QARZ berish (ehson emas) — pul kompaniyada hech qayerda hisoblanmaydi, faqat Ehson ichida «Qarz»
tabi; deadline yoki oyma-oy; pul faqat ehson kassalardan; Ehson ruxsati bor har kim qarz bera oladi.
- **Jadvallar**: `ehson_qarz` (kassa+pul turi, qarzdor `oila`|`shaxs`(ism/telefon), `muddat_turi` bir_martalik(tugash=deadline)|
  oylik(boshlanish+oylar_soni, `oylik_summa`), holat faol→yopildi|bekor, `ext_ref` unique), `ehson_qarz_jadval` (n/sana/summa/
  tolangan), `ehson_qarz_tolov` (qaytim). RLS ehson naqshi: select `ehson_page_ok()`, yozish faqat RPC. `ehson_tarix.obyekt`
  check'iga `qarz`,`qarz_tolov` qo'shildi (constraint nomi pg_constraint dan topilib qayta yaratiladi).
- 🔴 **Valyuta birligi**: `summa` har doim so'm ekvivalenti; grafik/to'lov/qoldi/oylik — QARZ VALYUTASI birligida
  (`asosiy = USD ? fc_summa : summa`). USD kurs `conv_baza_kurs('USD')` (pg_proc probe) — `ehson_ber` bilan bir xil.
  To'lov pul turi valyutasi qarz valyutasiga teng bo'lishi shart (`valyuta_mos_emas`).
- 🔴 **`v_ehson_kassa_pul` / `v_ehson_kassa` qoldiq = kirim − berildi − qarz_berildi + qarz_qaytdi** (yangi ustunlar OXIRIGA
  qo'shildi, eskilari tegilmagan → `ehson_dash`/`ehson_ber`/`ehson_kassa_daraxt` avtomat). `v_ehson_kassa` ning eng oxirgi
  versiyasi endi SHU faylda. `entry`/`accounts` ga TEGILMAGAN.
- **RPC**: `ehson_qarz_ber(p)` (ehson_ber tekshiruvlari + grafik: oylik = floor(asosiy/n), USD 2 kasr, oxirgi oy qoldiqni oladi;
  `_ehson_oy_qosh` oy-oxiri clamp), `ehson_qarz_tolov(p)` (FIFO, to'liq → yopildi; `kop` = qoldidan ko'p), `ehson_qarz_bekor(id,sabab)`
  (to'lov yo'q, admin yoki yaratgan), `ehson_qarz_royxat(p)` ({rows,jami,stat}; `holat='kechikkan'` = faol va keyingi_sana < bugun),
  `ehson_qarz_kart(id)` (qarz, jadval holatlari, tolovlar, tarix). Serializator `_ehson_qarz_qator(ehson_qarz)` — faqat jadval
  qatori bilan chaqiriladi (`q.*`), kengaytirilgan CTE qatori bilan EMAS (row type).
- **UI** `ehson-dev.html` «Qarz» tabi (`ehq*`, `.ehq-*`): stat, «Qarz berish» formasi (oila picker / shaxs, jamg'arma+pul turi
  Berish tabi mantiqi, muddat seg), ro'yxat (filtr Faol/Kechikkan/Yopilgan/Bekor/Hammasi), karta modali (grafik, to'lovlar,
  to'lov qabul qilish, bekor), Excel. To'lovni bekor qilish — v1 da YO'Q (keyingi bosqich).

### Ehson ichida QO'LDA KIRIM + balans to'g'irlash (2026-10-17, `PROVODKA_EHSON_KIRIM.sql`, faqat dev, RUN kutilmoqda)

Asilbek: Ehson sahifasi ichida «Kirim qilish» (Professional'dagi kirim EMAS), faqat ehson kassalarga, izoh majburiy, boshqa hech
qayerda ko'rinmasin; alohida ruxsat; 3 kassa balansini maqsadga to'g'irlash.
- 🔴 **Yashirish usuli: yozuv `entry`/`entry_line`/`accounts` ga UMUMAN yozilmaydi.** Ehson balansi butunlay `ehson_*` jadvallarida
  (`v_ehson_kassa_pul`), shuning uchun yangi kirim faqat `ehson_kirim` ga tushadi (`tur='qolda'`) — jurnal/hisobot/aylanma/kassa/Excel/bot
  entry_line'dan o'qiydi va ularni ko'rmaydi; `texnik` token kabi server filtri KERAK EMAS. Hech bir o'qish funksiyasi o'zgarmadi.
- **RPC** `ehson_kirim_qolda(p)`: ruxsat `ehson_pul_kirim_ok()` (admin YOKI bayroq), kassa = faol child (konteyner emas), pul turi faol,
  izoh >= 3 (server + `ehson_kirim_qolda_izoh_check`), dollar pul turi -> `fc_summa` USD + `conv_baza_kurs('USD')`, sana kelajakda emas,
  `ext_ref` takror himoyasi. `ehson_kirim.tur` (null=jurnaldan | qolda | tuzatish); `summa>0` check'i `tuzatish` uchun manfiyga yumshatildi.
  `ehson_kirim_royxat` qatorga `tur` qo'shdi (ENG OXIRGI versiya shu faylda). Bekor qilish YO'Q (jurnaldan kelgan kirim kabi).
- 🔴 **Ruxsat `ehson_pul_kirim` — BAYROQ** (`perms-dev.js` `FLAGS`, `perm_pages()` 23 kalit, SQL uni dinamik qo'shadi). `ehson_kirim`
  (Professional'da Dt «Ehson jamg'armasi») bilan ARALASHTIRMA: u kompaniya pulini o'tkazadi, bu Ehson ichida pul yaratadi. admin-dev
  `PVS_PAGES` (TaskFix repo) ga `{key:'ehson_pul_kirim', label:'Ehson: pul kirim qilish'}` qo'shilishi SHART, aks holda admin berolmaydi.
- **UI** `ehson-dev.html` Kirim tabi: «Kirim qilish» tugmasi (`#ehkInBtn`, `permFlagOk('ehson_pul_kirim')` + `ehHasZakot`), modal
  `#ehkInModal` (`ehkIn*`), tarixda tuzatish manfiy qizil, dollar ostida USD.
- **Balans to'g'irlash**: `_ehson_balans_togrila_20261017()` (SQL editor'dan, authenticated'ga yopiq) — Ehson asosiy naqd 52 775 000 /
  USD 25 730; Ehson soliq 107 449 000 / 48 715; Zakot 476 000 / 0. Hozirgi qoldiq `v_ehson_kassa_pul` dan o'qiladi (UZS `qoldiq`, USD
  `fc_qoldiq`), farq `tur='tuzatish'` yoziladi. Idempotent — `ehson_tarix` belgisi `balans_togrilandi_20261017` (farq 0 bo'lsa ham).
  Kassa NOM bo'yicha topiladi (child/faol) — topilmasa qator o'tkaziladi, natija jadvalida ko'rinadi.

### Ehson qarzlari Excel ro'yxatidan (2026-10-17, `PROVODKA_EHSON_QARZ_ROYXAT_20261017.sql`, faqat dev, RUN kutilmoqda)

RUN tartibi: EHSON → ZAKOT → QARZ → `PROVODKA_EHSON_KIRIM.sql` → shu fayl (old shart yo'q bo'lsa aniq xato). 22 ta qarz (Ehson asosiy 12, Ehson
soliq 10) `ehson_qarz` ga `ehson_qarz_ber` bilan bir xil shaklda: `qarzdor_turi='shaxs'`, `ism` = Excel qatori nomi, naqd (UZS) / dollar (USD,
`fc_summa`, kurs `conv_baza_kurs`), `bir_martalik`, 🔴 **`tugash=2099-12-31` = «MUDDATSIZ» belgisi** (jadvalda NOT NULL) — UI «Muddatsiz» deb
ko'rsatadi (`ehqMuddatsiz`). Idempotent: `ext_ref 'excel_qarz_20261017:<kassa>:<n>'`. Qoldiq tekshiruvi yo'q; oxirida balans marker
`balans_togrilandi_20261017b` bilan maqsadga qaytariladi. Yangi RPC **`ehson_qarz_muddat_set(p)`** + Qarz kartasida «Muddatni belgilash»
(deadline yoki oyma-oy; oyma-oy faqat to'lov yo'q bo'lganda). Natija jadvali: `_ehson_qarz_royxat_20261017()`.

### Ehson kassalari ORASIDA o'tkazma + «Dilnoza Nazarova» kassasi + shaxs qidiruvi (2026-10-26, `PROVODKA_EHSON_TRANSFER.sql`, prod'ga chiqdi 26.10, SQL RUN kutilmoqda)

Asilbek: «Ehson soliqdan Ehson zakotga pul o'tkazish imkoni; yangi kassa Dilnoza Nazarova; qarz berishda search».
- **Jadval `ehson_transfer`** (from/to kassa + pul turi, `valyuta`, `summa` so'm ekv., `fc_summa` USD, `ext_ref` unique, soft-bekor
  `is_deleted/bekor_sabab`). 🔴 Pul Ehson ICHIDA — `entry`/`accounts` ga TEGILMAYDI, umumiy Ehson jami o'zgarmaydi. **Faqat bir xil
  valyuta** (naqd→naqd, dollar→dollar; konvert yo'q). RLS select `ehson_page_ok()`, yozish faqat RPC. `ehson_tarix.obyekt` +`transfer`.
- 🔴 **`v_ehson_kassa_pul` / `v_ehson_kassa` qoldiq = kirim − berildi − qarz_berildi + qarz_qaytdi − tr_chiqdi + tr_kirdi** (yangi
  ustunlar OXIRIGA: `tr_chiqdi, tr_kirdi, fc_tr_chiqdi, fc_tr_kirdi`) → `ehson_dash`/`ehson_ber`/`ehson_qarz_ber`/`ehson_kassa_daraxt`/
  `ehson_kassa_saqla` avtomat. Ikkala view'ning ENG OXIRGI versiyasi endi SHU faylda (avval PROVODKA_EHSON_QARZ.sql).
- **RPC**: `ehson_transfer_yoz(p)` (ruxsat `ehson_page_ok` — berish kim qilsa o'tkazmani ham u; ikkala kassa advisory lock id tartibida;
  qoldiq `v_ehson_kassa_pul` kesimida, USD `fc_qoldiq` + `conv_baza_kurs`; kodlar `bir_xil`/`valyuta_mos_emas`/`qoldiq_yetmaydi`…),
  `ehson_transfer_bekor(id, sabab)` (faqat admin; qabul qilgan kassa qoldig'i manfiy bo'lsa `qoldiq_manfiy`), `ehson_transfer_royxat(p)`.
- **Yangi kassa «Dilnoza Nazarova»** — SQL 7-bo'lim, `ehson_kassa_saqla` bilan BIR XIL shakl (ildiz child, `_ehson_xarajat_modda` 94xx,
  naqd/dollar/karta/click), idempotent nom bo'yicha. Keyingi kassalar — admin UI «Jamg'arma kassalari» → «Kassa qo'shish».
- **UI** `ehson-dev.html` Kirim tabi: «O'tkazma» tugmasi (`#ehkTrBtn`, `ehHasZakot` + RPC bor) → modal `#ehkTrModal` (`ehkTr*`: Qayerdan
  kassa+pul turi (qoldiq), Qayerga — pul turlari chiqqan VALYUTAGA filtrlanadi, sukut bir xil kod; USD → `fc_summa`), karta «Kassalar
  aro o'tkazmalar» (`#ehkTrCard`, `loadTransfer`, swr `transfer`, admin inline bekor). RPC yo'q (PGRST202/42883) → tugma+karta yashirin.
  Dash Kirim tabidan KEYIN kelsa `renderDash` → `loadTransfer()` (`ehkTr.started`).
- **Qarz berish → «Boshqa shaxs»**: ism yozilganda avval qarz olgan shaxslar (`ehson_qarz_royxat {q,limit:50}`, `qarzdor_turi='shaxs'`,
  ism+telefon dedupe, N ta qarz · faol) `#ehqShaxsPickList` da — tanlansa ism+telefon to'ldiriladi. Yangi SQL yo'q. Ro'yxatdagi
  qidiruv (`#ehqQ`) avvaldan bor edi.

### Ehson KONVERT ($ ↔ so'm) + qarzlar QARZDOR BO'YICHA BITTA umumiy (2026-10-26, `PROVODKA_EHSON_KONVERT_QARZ_GURUH.sql`, faqat dev, RUN kutilmoqda)

Asilbek: «avval qarz bergan odamga yana qarz berish — yangi qarz o'z muddati bilan yoziladi, lekin 1 ta umumiy bo'lib saqlanadi,
ustiga bosganda qaysi qarz muddati qachon chiqadi; ehson kassalari uchun konvert — kassadagi $ ni so'mga qilish».
- **Konvert — alohida jadval YO'Q**: `ehson_transfer` ga ustunlar `turi` (transfer|konvert), `kurs`, `to_valyuta`, `to_summa`,
  `to_fc_summa` (+ check'lar). Chiqqan tomon avvalgidek (`valyuta/summa/fc_summa`), kirgan tomon to_*. Faqat USD ↔ UZS, kursni
  foydalanuvchi kiritadi (sukut `ehson_kurs_usd()` = `conv_baza_kurs('USD')`), so'm ekvivalenti ikkala tomonda BIR XIL →
  umumiy Ehson so'm jami o'zgarmaydi. 🔴 Pul Ehson ICHIDA — `entry`/`accounts` ga TEGILMAYDI (kompaniya konverti `konvert.html`
  bu emas). Bir kassa ichida (dollar → naqd) ham, kassalar aro ham.
- **View'lar** `v_ehson_kassa_pul`/`v_ehson_kassa` qayta e'lon (ustunlar O'ZGARMAGAN): kirgan tomon `coalesce(to_valyuta,valyuta)`,
  `coalesce(to_summa,summa)`, `to_fc_summa`. `ehson_transfer_bekor` (kirgan tomon to_* bilan `qoldiq_manfiy`) va
  `ehson_transfer_royxat` (+`turi,kurs,to_valyuta,to_summa,to_fc_summa`, filtr `turi?`) qayta e'lon. RPC `ehson_konvert_yoz(p)`
  (`summa` = CHIQQAN valyutada; kodlar `valyuta_bir_xil` → o'tkazma kerak, `valyuta_qollanmaydi`, `kurs_notogri`, `qoldiq_yetmaydi`…).
- **Qarz guruh — jadval o'zgarmaydi**: har qarz o'z qatori (muddat, grafik, to'lovlar). RPC `ehson_qarz_guruh_royxat(p)` —
  qarzdor kaliti (`oila:<id>` | `shaxs:<ism kichik harf>`) + valyuta kesimida: berildi/tolandi/qoldi jami, keyingi_sana, kechikkan,
  holat (kechikkan > faol > yopildi > bekor), `qarzlar[]` (har qarz `_ehson_qarz_qator`). Bir qarzdorda USD va so'm bo'lsa — 2 guruh.
  Bekor qarzlar jami'ga kirmaydi, `qarzlar`da bor. `holat='faol'` filtri kechikkanlarni ham oladi (eski bilan bir xil). Stat guruh
  darajasida (qarzdorlar soni). `ehson_qarz_guruh_tolov(p)` — umumiy qarzga to'lov: faol qarzlarga ENG ESKI SANADAN (FIFO), har
  biri `ehson_qarz_tolov` (ext_ref `asosiy:qarz_id`), biri yiqilsa hammasi qaytadi (`raise` P0001 → `{ok:false,kod,qarz_id}`).
- **UI `ehson-dev.html`**: Kirim tabi «Konvert» tugmasi `#ehkCvBtn` (USD va UZS pul turi bor bo'lsa) → modal `#ehkCvModal`
  (`ehkCv*`: Qayerga pul turlari QARAMA-QARSHI valyutaga filtrlanadi, sukut o'sha kassa + dollar; kurs `ehson_kurs_usd`dan;
  «Olinadi: …» hisob). O'tkazmalar kartasi «O'tkazmalar va konvertlar» — konvert qatori «Konvert» belgisi, `100 $ → 1 270 000 so'm
  · kurs`. Qarz tabi ro'yxati endi GURUH (`loadQarz` → `ehson_qarz_guruh_royxat`; RPC yo'q → `ehqGuruhYoq`, eski ro'yxat), qator
  «N ta qarz» chip; bosilsa 1 qarz → eski karta, 2+ → `#ehqGuruhModal` (`renderEhqGuruh`: jami + har qarz sana/jamg'arma/berildi/
  qoldi/MUDDAT/holat, bosilsa karta; «Umumiy qarzga to'lov» `ehqGt*` → `ehson_qarz_guruh_tolov`; `ehqGuruhSync` ro'yxat yangilansa
  modalni qayta chizadi). Qarz berish formasida tanlangan oila/shaxsda faol qarz bo'lsa `#ehqQarzdorHint` eslatma. Excel eksport
  eski RPC (har qarz alohida qator) — o'zgarmagan. Escape: ehqGuruhModal/ehkTrModal/ehkCvModal qo'shildi.
- 🔴 Ma'lum xususiyatlar (tester 26.10): USD pul turining SO'M `qoldiq`i kirim kursida, konvert esa foydalanuvchi kursida → dollar
  to'liq konvert qilinsa `fc_qoldiq`=0, so'm `qoldiq` kurs farqicha qolishi mumkin (haqiqiy = fc_qoldiq; umumiy so'm jami to'g'ri).
  Guruh holati BITTA (faol+yopilgan qarzdor «Yopilgan» tabida chiqmaydi); «Faol qarzlar» kartasi endi qarzdorlar soni.
  `#ehqGuruhModal` DOM'da `#ehqKartModal`dan OLDIN turishi shart (z-index teng — karta guruh ustida ochilsin).

### Ehson jamg'armasi KO'P DARAJALI daraxt — «Dilnoza Nazarova» 3 ta child (2026-10-28, `PROVODKA_EHSON_DILNOZA_JAMGARMA.sql`, faqat dev, RUN kutilmoqda)

Asilbek: «Dilnoza Nazarova uchun 3 ta child kassa, har biriga naqd/karta/$ — Dilnoza Nazarovaning o'zi jamg'arma bo'lsin».
- **Model**: `ehson_kassa.is_container` har darajada (ildiz -> konteyner child -> barg). Kirim/berish/qarz/o'tkazma/konvert FAQAT barg: `ehson_ber`,
  `ehson_kirim_qolda`, `ehson_qarz_ber`, `ehson_transfer_yoz`, `ehson_konvert_yoz` AVVAL ham `is_container` tekshirardi (`kassa_konteyner`) — TEGILMADI.
- **SQL (additive, idempotent)**: ichki yordamchilar `_ehson_kassa_yol` / `_yol_matn` / `_avlod` / `_json` / `_ehson_daraxt_tugun`; `_ehson_xarajat_modda`
  (konteynerga modda ochilmaydi; chuqurligi 2+ nom butun yo'l «Ehson jamg'armasi · Dilnoza Nazarova · 1»); `ehson_kassa_daraxt()` (eski `ildiz`/`kassalar[]` +
  `parent_id,daraja,yol`; yangi `daraxt` ichma-ich `children[]`, `jami_qoldiq`, `versiya`=2); `ehson_kassa_saqla` (`parent_id`, `is_container`, sikl/ildiz himoyasi,
  kodlar `parent_konteyner_emas·sikl·pul_turi_faol·qoldiq_bor·farzand_bor·farzand_faol…`); `ehson_dash().kassalar[]` + `yol,daraja`; `ehson_pul_turi_saqla`
  (konteynerga -> `kassa_konteyner`); `ehson_kirim/berish/transfer_royxat` (kassa filtri konteyner bo'lsa avlodlari + `kassa_yol`).
- 🔴 **Migratsiya (7-bo'lim)**: Dilnoza -> konteyner; ostida **«Dilnoza Nazarova · 1/2/3» (VAQTINCHA nom — Asilbek aytmadi, admin UI «Jamg'arma kassalari»da ✎ bilan
  qayta nomlanadi; moddasi ham o'zi yangilanadi)**. Dilnozaning mavjud yozuvlari (FK bo'yicha avtomatik: kirim, berish, qarz, to'lov, o'tkazma, pul turlari) va eski
  moddasi (94xx) **1-childga ko'chadi**; konteynerda modda/faol pul turi qolmaydi. Qayta RUN childlarni tiklamaydi. ZAKOT/TRANSFER fayllari qayta RUN qilinsa shu fayl ham qayta RUN.
- **UI** `ehson-dev.html` (`ehzKassaLabel/OptHtml`, yo'l «Dilnoza Nazarova › 1», optgroup; Kirim kartasi guruh+childlar; tarix/o'tkazma yo'l; admin panel daraxt:
  ✎ nom, «Ichiga kassa», ota + «Konteyner» belgisi) va `professional-dev.html` (`ehsonKassaRows/ehsonTree`: konteyner bosilsa ichiga kiradi, chip «Ehson jamg'armasi › Dilnoza
  Nazarova › 1 › Naqd», qidiruv yo'l bo'yicha). SQL RUN bo'lmasa (`daraxt`/`yol` yo'q) — AYNAN eski ko'rinish. Qarz filtri/ro'yxati konteyner bo'yicha EMAS (aniq kassa).

### Ehson: USD qoldig'i to'g'rilandi + konteyner jami + oila tarixi + pul maydonlari + Berish ro'yxati (2026-10-28, `PROVODKA_EHSON_USD_QOLDIQ.sql`, faqat dev, RUN kutilmoqda)

- 🔴 **USD pul turi so'm «qoldiq»i = `fc_qoldiq` × JORIY kurs** (fc 0 -> so'm 0). Sabab: dollar kirimlari turli kursda (11 900/11 850), tuzatish yana boshqasida
  -> dollar 0 $, lekin so'mda −950 000 -> Zakot jami −474 000 (naqd 476 000 to'g'ri). `v_ehson_kassa_pul` (qoldiq ifodasi + OXIRGI ustun `kurs_yoq`) va
  `v_ehson_kassa` (qoldiq = pul turi qatorlari yig'indisi) qayta e'lon; ustun nomi/tartibi o'zgarmagan -> ehson_dash/ber/kassa_daraxt/qarz_ber/transfer_yoz/
  konvert_yoz/kirim_qolda/kassa_saqla avtomat. USD tekshiruvlari (`qoldiq_yetmaydi`) AVVAL HAM fc_qoldiq bilan. `ehson_dash` statlari ehson_berish dan — tegilmagan.
  Kurs manbai ichki `_ehson_kurs_usd_ich()` (conv_baza_kurs, auth tekshiruvisiz — view SQL editor/service_role/`ehson_kirim` bayrog'li userda ham bir xil);
  kurs null -> eski so'm yig'indisi + `kurs_yoq=true`. 🔴 `v_ehson_kassa_pul`/`v_ehson_kassa` ning ENG OXIRGI versiyasi endi SHU faylda — KONVERT_QARZ_GURUH/
  TRANSFER/QARZ/ZAKOT qayta RUN qilinsa shu faylni ham qayta RUN. Postgres 17 fixture bilan tekshirilgan (Zakot 476 000, Ehson soliq dollar 0; kurs null -> eski).
- **`ehson-dev.html`**: (2) konteyner qatori childlar YIG'INDISI — Kirim kartasi guruh sarlavhasi + ildiz, admin «Jamg'arma kassalari» (ildiz qatori ham), Kirim/Tarix
  filtridagi «(hammasi)» optionlari: `Jami X so'm · Y $` (`ehzJamiTxt`, `ehzSubTotals` yassi dash'dan, `ehzNodeJami` daraxtdan: `jami_qoldiq` yo'q bo'lsa childlardan);
  (3) Oila formasi: har matn maydoni (manzil/tavsiya/oilaviy/uy-joy/yordam turi/miqdori/hudud/tekshirgan) `<datalist>`, textarea (sabab/izoh) pastida «Avval
  yozilganlardan» select — qiymatlar `ehson_oila` dan klientda distinct+chastota, max 30 (`ehoHistLoad`; yangi SQL YO'Q, RLS select ruxsat beradi); A'zo formasi tegilmagan;
  (4) pul inputlari — `ehMoneyInput(el,usd)` (bo'sh joy ajratgich, kursor saqlanadi, USD 2 kasr) va `ehNum(el|str,usd)` (yagona o'qish) hamma 11 pul maydonida
  (Berish/Reja/Qarz berish/To'lov/Guruh to'lov/Kirim/O'tkazma/Konvert summa+kurs/Oila va a'zo daromadi), `type="text" inputmode="decimal"`;
  (5) Ehson berish: forma ochilganda darhol oilalar ro'yxati (`ehbShowDefault`, `ehson_royxat {limit:200}`, yopilganlarsiz, 50 ta, scroll), qidiruv yozilsa server qidiruvi.

### Ehson: QARZ OLISH (jamg'arma kimdandir qarz oladi) + kassalar MANFIYDA yurishi mumkin (2026-11-06, `PROVODKA_EHSON_QARZ_OLISH_MANFIY_20261106.sql`, faqat dev, RUN ✅ 07.11)

Asilbek: Ehson'da faqat qarz BERISH bor edi — endi jamg'arma qarz OLADI (pul ehson kassasiga KIRADI), kimdan + izoh majburiy; ehson kassalari manfiyda ham yursin.
RUN tartibi: EHSON → ZAKOT → QARZ → KIRIM → TRANSFER → KONVERT_QARZ_GURUH → DILNOZA → USD_QOLDIQ → shu fayl (old shart yo'q bo'lsa aniq xato). Idempotent.
- 🔴 **Dizayn: ALOHIDA jadvallar, `ehson_qarz.yonalish` ustuni EMAS.** `ehson_qarz` va uning hisoblari (`v_ehson_kassa_pul.qarz_berildi`, `ehson_qarz_royxat`,
  `ehson_qarz_guruh_royxat/_tolov`, kechikkan, Excel, `ehson_qarz_muddat_set`) hammasi «berilgan qarz» deb yozilgan; ustun qo'shilsa har birini filtrlash kerak bo'lardi va
  «qarz berish» regressiya xavfi tug'ilardi. Alohida jadval = berish tomoni o'zgarmaydi. `ehson_qarz_olingan` (kassa+pul turi, valyuta, `summa` so'm ekv., `fc_summa`,
  `ism` NOT NULL ≥2 / `telefon`, `muddat` ixtiyoriy, `izoh` NOT NULL ≥3, holat faol→yopildi|bekor, `ext_ref` unique) + `ehson_qarz_olingan_tolov` (qaytarish). Grafik YO'Q
  (olingan qarzda muddat bitta ixtiyoriy sana, qoldi = olingan − qaytarilgan, qarz valyutasi birligida). RLS ehson naqshi (select `ehson_page_ok()`, yozish faqat RPC);
  `ehson_tarix.obyekt` +`qarz_olingan`,`qarz_olingan_tolov` (mavjud ro'yxat constraint tanasidan o'qiladi).
- 🔴 **`v_ehson_kassa_pul` / `v_ehson_kassa`**: qoldiq += `qarz_olindi` − `qarz_olingan_qaytdi` (yangi ustunlar OXIRIGA: `qarz_olindi, qarz_olingan_qaytdi, fc_*`) → `ehson_dash`/
  `ehson_kassa_daraxt`/UI kassa qoldig'i avtomat. USD qatorda so'm qoldiq = `fc_qoldiq` × joriy kurs (USD_QOLDIQ naqshi saqlangan). 🔴 Ikkala view'ning ENG OXIRGI versiyasi
  endi SHU faylda — USD_QOLDIQ / KONVERT_QARZ_GURUH / TRANSFER / QARZ / ZAKOT qayta RUN qilinsa shu faylni ham qayta RUN qiling.
  `ehson_dash` O'ZGARTIRILMADI (kassalar[].qoldiq olingan qarzni o'z ichiga oladi); olingan qarz yig'indisi `ehson_qarz_olish_royxat().stat` da.
- **RPC**: `ehson_qarz_olish(p)` (kassa faqat `ehson_kassa` barg — `kassa_tanlanmagan/_topilmadi/_konteyner`, pul turi/valyuta/kurs `ehson_qarz_ber` bilan bir xil; kodlar
  `kimdan_kerak`, `izoh_kerak`, `muddat_notogri`, `takror`…; **kimdan/izoh serverda ham tekshiriladi**, jadvalda ham check), `ehson_qarz_olish_qaytar(p)` (pul ehson kassasidan CHIQADI;
  sukut o'sha kassa+pul turi, valyuta qarzga teng bo'lishi shart `valyuta_mos_emas`, `kop` = qoldidan ko'p, to'liq → yopildi), `ehson_qarz_olish_bekor(id, sabab)` (admin yoki
  yaratgan, qaytarish yo'q bo'lsa), `ehson_qarz_olish_royxat(p)` (`{rows[+tolovlar[]],jami,stat}`; `holat='kechikkan'` = faol va muddat < bugun). Ruxsat: `ehson_page_ok()`.
- 🔴 **MANFIY QOLDIQ**: ehson ichida bloklovchi joylar — SQL: `ehson_ber`, `ehson_qarz_ber` (`qoldiq_yetmadi`), `ehson_transfer_yoz`, `ehson_konvert_yoz` (`qoldiq_yetmaydi`),
  `ehson_transfer_bekor` (`qoldiq_manfiy`) — shu faylda `create or replace` (imzo o'zgarmagan, oxirgi versiyadan verbatim, faqat qoldiq bloki izohga almashtirilgan; advisory lock saqlangan).
  `ehson_kirim_bekor` allaqachon o'chirilgan, `ehson_kirim_qolda` tuzatish manfiy mumkin edi. `qoldiq_bor` (kassa/pul turini o'chirish, `<> 0`) tegilmadi. **`bal_guard`
  (`PROVODKA_BAL_GUARD_VALYUTA.sql`) ehson kassalariga TEGISHLI EMAS**: u `entry_line`/`accounts` da `kassa_turi in ('xarajat','markaziy')` hisoblarni tekshiradi, ehson balansi esa
  `entry/accounts` da yozilmaydi (faqat `ehson_*`) → tegilmadi. UI: Ehson berish va Qarz berish formasida qoldiqdan ortiq summa endi faqat sariq/qizil ogohlantirish
  (saqlash tugmasi bloklanmaydi), O'tkazma va Konvert modalida klient tekshiruvi olib tashlandi. Eski server (SQL RUN bo'lmasa) baribir `qoldiq_yetmadi` qaytaradi — xato xabari mavjud.
- **UI** `ehson-dev.html` «Qarz» tabi OXIRIDA «Olingan qarzlar» bloki (`#eholSec`, prefiks `ehol*`; RPC yo'q — PGRST202/42883 — `eholYoq=true`, blok va dash kartasi yashirin, sahifa sinmaydi):
  «Qarz olish» formasi (Kimdan* + telefon, shaxs qidiruvi = avval qarz berilgan `ehson_qarz_royxat` + avval qarz olingan shaxslar, jamg'arma + pul turi `ehqKassalarCache` dan, summa,
  sana, ixtiyoriy muddat, Izoh*), ro'yxat (kimdan, jamg'arma, olindi/qaytarildi/qoldi, muddat, holat, izoh; filtr Faol/Kechikkan/Yopilgan/Bekor/Hammasi), karta modali `#eholKartModal`
  (qaytarishlar, «Qarzni qaytarish» — jamg'arma/pul turi qarz valyutasiga filtrlanadi, «Hammasini qaytarish», bekor), dash kartasi «Olingan qarzlar (ochiq)» (`#ehCardOl`, Bosh tab).
  `loadDash` → `loadOlingan`. Olingan qarz uchun Excel eksport YO'Q (keyingi bosqich).
- Tekshirish: lokal PG 17 minimal fixture bilan (SQL ikki marta RUN, olish/qaytarish/bekor/takror/valyuta/kimdan-izoh/manfiy qoldiq view) — o'tdi. Patchlangan 5 funksiya va brauzer UI to'liq
  ehson sxemasida/brauzerda TEKSHIRILMAGAN (faqat `node --check` va compile).

### Yetkazuvchi AVANSI — bog'lanmagan tovar to'lovi kimga berilgani (2026-11-06, `PROVODKA_YUK_AVANS_YETKAZUVCHI.sql`, faqat dev, RUN ✅ 07.11)

Asilbek: «9110 Tovar tannarxi'ni yuksiz to'laganda yetkazuvchi so'ralsin — yuk kelguncha pul shu yetkazuvchi ustida avans bo'lib tursin, qarzdor sahifasida qarzidan ayirilsin».
- **SQL (additive)**: `entry.yetkazuvchi text` (+ qisman indeks); **`entry_yetkazuvchi_yoz(p_ext_ref, p_yetkazuvchi)`** (`entry_yuk_sabab_yoz` naqshi: egalik, 30 daqiqa,
  bir marta, `yuk_kutilmoqda=true`; `provodka_yoz` TEGILMAGAN); `yuk_kutayotgan_v2()` QAYTA (QISMAN.sql nusxasi AYNAN + `yetkazuvchi`; eski `yuk_kutayotgan()` tegilmagan);
  **`yetkazuvchi_avans_royxat()`** → `{ok, soni, jami_uzs, rows[entry_id, ext_ref, entry_date, yetkazuvchi, summa_uzs, fc_summa, valyuta, kurs, izoh, sabab_*, boglangan_uzs, kassa_name, kim]}`.
  Faqat `yuk_kutilmoqda=true`, sababsiz (tovar), nomi bor, o'chirilmagan yozuvlar; `summa_uzs` = 9110-1 QOLDIG'I (qisman bog'langan bo'lsa faqat bog'lanmagan qism),
  `fc_summa` qoldiqqa mutanosib. Ruxsat: `is_admin()` yoki `perm_has_page('qarzdor'|'yuklar')`, security definer. Bog'lash mantig'i o'zgarmadi:
  `yuk_boglash`/`_koplik`/`_taqsim` to'liq bog'langanda `yuk_kutilmoqda=false` (avansdan chiqadi), `yuk_boglash_bekor` true qiladi (avans qaytadi).
- **`professional-dev.html`**: Ekran 2 («Hujjat hali yo'q», `doSavePending`) da **«Yetkazuvchi — kimga berildi (majburiy)»**: qidiruv + chiplar (Aros keshi:
  `yuk_kesh_royxat.yetkazuvchilar[]` + `yukList` nomlari, `yukYetkKesh`) + «➕ Boshqa…» (erkin nom, bo'shliqlar siqiladi). Tanlamasdan Saqlash bloklangan.
  Faqat TOVAR to'lovida (`sababId===null`); xizmat (yo'l puli/bojxona) yetkazuvchi avansi emas. Saqlashdan keyin fonda `yukYetkYoz` → `entry_yetkazuvchi_yoz`;
  RPC yo'q (PGRST202) → to'lov saqlanadi, nom jim; boshqa xatoda alert. Nom Aros matni AYNAN saqlanadi (qarzdor sahifasi shu bo'yicha moslaydi).
- **`qarzdor-dev.html`** («Biz qarzdor»): `loadAvans()` (RPC yo'q/ruxsatsiz → bo'sh, jim). Yetkazuvchi ichida TEPADA ikki blok: «Yuklar (qarz)» va «Berilgan pullar (avans)»,
  ostida avans ro'yxati. Qoldiq = yuklar qarzi − avans; manfiy → «bizga qarzdor» (yashil pill, `− $X`). Ro'yxat qatori va «Jami qarz» kartasi ham avansni hisobga oladi.
  Aros yuklarida uchramaydigan nom («Boshqa») — alohida karta, «boshqa nom» pill. Valyuta chipi tanlansa avans qoldiqqa KIRMAYDI (faqat ko'rsatiladi).
- **`yuklar-dev.html`** Bog'lanmagan tab: har to'lovda yetkazuvchi nomi chip (`r.yetkazuvchi`, v2 bo'lsa).
- ⚠️ Eski (nomsiz) bog'lanmagan to'lovlar avansga tushmaydi — nom faqat yangi to'lovda yoziladi (orqaga qarab to'ldirish yo'q).

- **06.11.2026 qo'shimcha (Asilbek):** yetkazuvchi «Boshqa» (yuk_tannarx_sabab nom='Boshqa') turida HAM so'raladi
  (`yukPendSabBoshqa`, `yukPendYetkKerak`); `yetkazuvchi_avans_royxat` sabab filtrisiz (nom yozilgan bo'lsa avans).
  `yuklar-dev` Bog'lanmagan tab: **«O'chirish» faqat admin** (`pendDelOk`, `deletePending`) — jurnal softDelete naqshi
  (entry_history 'delete' + `is_deleted=true`), pul kassaga o'zi qaytadi; qisman bog'langan (entry_yuk bor) o'chirilmaydi.
### Yopilgan filiallarni olib tashlash (2026-11-06, `PROVODKA_FILIAL_YOPISH_20261106.sql` + `N8N_FILIAL_YOP_20261106.sh`, RUN kutilmoqda)

Asilbek: Aviasozlar Bozori (65), Farhod bozori (67), Kattaqorgon Eski shahar (81), Nukus (25), Nukus Markaziy bozori (69), Fargona
Oltiariq (85), Chorsu Bozori (79), Buyuk Ipak Yoli metro (83), Buxoro Kitoblar Olami (77) — «Pravodka'dan ham, dashboard/bot'dan ham
o'chirilsin, API so'rov ketmasin». Dashboard'da nom hardkod YO'Q; filial ro'yxati manbalari: **Cache Builder** → `warehouse_contacts`
(Admin Warehouses Sync «Link» shu jadvalga yozadi), **Debtors Cache / Calendar / MML / SLA / 5 kunlik / Tovar Sync** → `cache_filial`,
**bot «Get Branches»** → `users` (status filtrisiz!). Pravodka: `v_filial_sync_mapping`/`v_filial_tanlov`/`v_filial_royxat` `is_active`
bilan filtrlaydi → kassalar (filial_ref 21 22 23 27 29 30 31 7 + bolalari) va tovar hisoblari (2922, 2933–2940) `is_active=false`
(yozuvlar bor, jismonan o'chirilmaydi; zaxira `accounts_filial_yopish_20261106_zaxira`). Server: `warehouse_contacts`, `cache_filial`,
`cache_debtors`, `filial_location`, `filial_plan_half` o'chiriladi, 8 user `rejected` + warehouse NULL; arxivlar tegilmaydi;
`*_bak_20261106` + pg_dump; `--rollback`. ⚠️ 69 Nukus Markaziy Aros'da 05.11 gacha faol (84 hujjat, noyabr reja 250M) — Asilbek tasdiqlasin.
`cachiers` (Aros mirror, Bugalter Sync upsert) tegilmaydi; Cache Builder `FRANCHISE_MAP` lug'ati qoladi (zararsiz).

### Hisob maydonlari + yozuv turi + kuzatuv rejimi (2026-11-07, `PROVODKA_HISOB_MAYDONLAR_20261107.sql`, `sozlama-dev.html`, faqat dev, RUN ✅ 07.11)

Asilbek: kassalar, jurnal va ESKI yozuvlar O'ZGARMAYDI — hammasi additive, default'li. Balans/Cashflow keyingi bosqichlari uchun ma'lumot modeli.
- **`accounts` yangi ustunlar**: `balans_bolimi` (joriy_aktiv|uzoq_aktiv|joriy_majburiyat|uzoq_majburiyat|kapital|daromad|xarajat), `cf_modda` (mijoz_tushum … ichki, 15 qiymat),
  `faoliyat_turi` (operatsion|investitsiya|moliyaviy), `is_locked boolean default false`. Inline CHECK, null o'tadi. `is_cash` YO'Q (pul hisobi = `section='pul'`), `currency` bor.
  Backfill faqat NULL ustunlarga (qo'lda qo'yilganni bosmaydi): type kapital/daromad/xarajat → shu; `section='pul'` → joriy_aktiv + cf `ichki`; 4xxx, 29xx/`section='tovar'` → joriy_aktiv;
  6xxx → joriy_majburiyat; 8xxx → kapital; 9110/6010 → yetkazuvchi_tolov, 4010/9010 → mijoz_tushum (operatsion); 4720 → qarz_berildi/investitsiya; 6820 → qarz_olindi/moliyaviy;
  xarajat nomidan: ish haqi/oylik/maosh, ijara, xayriya/ehson/zakot, soliq. Aniq bo'lmasa NULL — ro'yxat SQL oxiridagi 9.3/9.4 so'rovlarda.
- **`entry.entry_type text not null default 'oddiy'`** (oddiy|ichki_otkazma|konvert|qayta_baholash|tuzatish|boshlangich_qoldiq|aros_sync|qarz|ehson). Backfill — bitta idempotent UPDATE:
  `source='aros_auto'` → aros_sync; `source='qarz'` → qarz; ext_ref `kursfarq:%` → qayta_baholash; ext_ref `convxy:%` yoki izoh `Konvert: %` → konvert; izoh `Boshlang'ich qoldiq%` → boshlangich_qoldiq;
  faqat pul hisoblari satrlari → ichki_otkazma. `ehson` backfill QILINMAGAN (aniq belgi yo'q). **`entry_turi(uuid)` + `v_entry_turi(entry_id, entry_type, hosila_turi)`** — saqlangan tur 'oddiy' bo'lsa ham
  satrlardan hosila; Cashflow B `hosila_turi` dan o'qiydi.
- 🔴 **konvert-dev.html TEGILMAGAN**: u `provodka_yoz` ishlatmaydi, server RPC'lar (`convert_start_v3`/`convert_valyuta_v4` → `do_convert_v2`) entry'ni o'zi insert qiladi. Shuning uchun yangi yozuvlarda tur
  BEFORE INSERT triggeri `trg_entry_turi_default` bilan beriladi (faqat entry_type hali 'oddiy' bo'lsa; RPC tanalari tegilmagan). `provodka_yoz` ixtiyoriy `entry_type` berilsa shuni yozadi.
- **`entry.source_id text`** + qisman unique `entry_source_sid_uniq (source, source_id) where source_id is not null and is_deleted=false`. HOZIR HECH KIM YOZMAYDI (Aros hodisa id'si uchun joy).
- **`provodka_yoz(jsonb)`**: `create or replace`, imzo/huquq/xato matnlari bir xil, tana ATOMIK.sql dan AYNAN + ixtiyoriy `p_data.entry_type` (ro'yxatda bo'lmasa 22000) va `p_data.source_id`.
- **KUZATUV**: jadval `provodka_kuzatuv` (RLS, policy yo'q; (entry_id, qoida) unique), `entry_line` ustida DEFERRED constraint trigger `trg_provodka_kuzatuv` (COMMIT'da, yozuvning hamma satri ko'rinadi), security definer,
  tana `begin … exception when others then null end` — HECH QACHON rad etmaydi. Qoidalar: `is_locked_hisob`, `kassa_kassa_tur` (faqat pul satrlari, tur ichki_otkazma/konvert/aros_sync emas), `yuk_boglanmagan` (9110, yuk_ids ham
  yuk_kutilmoqda ham yo'q), `balans_bolimi_yoq`, `qarz_hisob_togri` (6010/4010). RPC `provodka_kuzatuv_hisobot(p_kun int default 7)` (admin) → `{ok, kun, sanoq[], oxirgi[50]}`.
- **`sozlama-dev.html`**: «Yangi qo'shish»da 4 select (`#hmNew`), har hisobda sliders ikonkasi → inline tahrir (`hmEditor`/`hmSave`); ustun yo'q bo'lsa (accounts qatorida kalit yo'q yoki 42703) forma eskicha.
  Admin «Kuzatuv» kartasi (`#kuzCard`, `kuzLoad`).
- Lokal PG17 fixture'da sinalgan: ikki marta RUN, backfill, provodka_yoz (entry_type/source_id, takror source_id, noto'g'ri tur), trigger loglari, log jadvali buzilganda yozuv saqlanishi.

### Balans B + Cashflow B — A/B ko'rinish (2026-11-07, `PROVODKA_BALANS_B_CASHFLOW_B_20261107.sql`, faqat `balans-dev.html` + `cashflow-dev.html`, RUN ✅ 07.11)

Asosiy qoida (Asilbek): eski Balans/Cashflow, jurnal, kassalar, eski yozuvlar O'ZGARMAYDI. Yangi ko'rinish eskisining YONIDA: sahifa tepasida segment
«A · Hozirgi» | «B · Yangi» (`#abSeg`, default A, tanlov `localStorage`: `prov-balans-rejim` / `prov-cashflow-rejim`). A kodi tegilmagan (faqat `init()` ichidagi
oxirgi `load()`/`setRange('oy')` chaqiruvi `bbApplyRejim()`/`cbApplyRejim()` ga almashdi — A rejimda aynan o'sha chaqiruv). B rejimi RPC yo'q bo'lsa
(`PGRST202`/`42883`) sariq «SQL RUN kutilmoqda» banner (`.ab-wait`), A ishlayveradi. `</script>` soni 5 (o'zgarmagan).
**RUN tartibi:** 1) `PROVODKA_HISOB_MAYDONLAR_20261107.sql` (balans_bolimi/cf_modda/entry_type/provodka_kuzatuv) · 2) `PROVODKA_YUK_YOLDA_QARZ_20261107.sql` (`yuk_yolda_jami`) · 3) shu fayl.
Fayl A1/A2 siz ham yiqilmaydi: ustun (`balans_bolimi`, `cf_modda`, `entry.entry_type`) va funksiya/jadval (`yuk_yolda_jami`, `aylanma_snapshot`, `aros_*`, `provodka_kuzatuv`)
mavjudligi har chaqiruvda tekshiriladi (`_bb_col`, `_bb_fn`, `to_regclass`), yetishmagan qator `manba='yoq'` (sahifada «—» + «manba yo'q» tegi).
Additive: faqat yangi funksiyalar (`_bb_*`, `_cfb_*`, `balans_b`, `balans_soglik`, `cashflow_b`), jadval/ustun/trigger YO'Q; `balans()`/`cashflow()`/`cashflow_kassa()` tegilmagan. ROLLBACK fayl oxirida (faqat `drop function`).

**`balans_b(p_sana, p_solishtir)`** (SECURITY DEFINER; ruxsat `_bb_ok()`: `auth.uid()` null yoki `perm_has_page('balans')` VA `kassa_scope<>'list'` — butun kompaniya raqami).
Qator: `ord, bolim (AKTIV|MAJBURIYAT|KAPITAL), guruh (joriy|uzoq|jami), kod, nom, summa, solishtir, manba, solishtir_manba, teglar[], izoh, hisoblar`.
`manba`: `daftar` (entry_date<=sana, tarixiy aniq) · `jonli` · `snapshot` (shu sanadagi `aylanma_snapshot`) · `joriy` (tarixiy manba yo'q — hozirgi qiymat, «joriy» tegi) · `kiritilmagan` (hisob ochilmagan, 0) · `yoq` (null).
- Daftar: `pul` (section=pul, hodim kassalarisiz) · `hodim_pul` (5400 konteyner avlodlari) · `tovar` (section=tovar/29xx) · `berilgan_qarz` (4710/4720) · `boshqa_aktiv` ·
  `uzoq_aktiv` (balans_bolimi=uzoq_aktiv, bo'lmasa section asosiy_vosita/amortizatsiya) · `olingan_qarz` (6820) · `ish_soliq` (soliq_majb/oylik_majb) · `uzoq_majb` · `boshqa_majb` (6010/6820/8900 dan boshqa).
- «Aros» tegi: `yolda_pul` (aros_transfer_yolda sent, Aylanma B formulasi; s_terminal QO'SHILMAGAN — Aylanma bilan bir xil) · `mijoz_qarz` (Aros total_debt, Aylanma Q2a manbasi; **4010 daftari
  QO'SHILMAYDI** — izohda; Aros manbasi yo'q bo'lsa 4010) · `mijoz_avans` (Aros hamyon) · `yetk_qarz` (Q2b: `aros_yuk_snapshot` posted 365 kun, narx×`yuk_kurslar` − `yuk_tolangan_fc` (yo'q bo'lsa
  `yuk_tolangan_summa`), valyutali yukda 1.5% gacha qoldiq yopiq; 6010 izohda) · `yolda_yuk` = `kelmagan_qarz` = `yuk_yolda_jami().jami_uzs` · `yolda_yuk_posted` (Y3a) · `kochirish` (K3b+K4) · `brak` (T5) ·
  `ochiq_buyurtma` (B6, «sotuv narxida» tegi). Tarixiy sanada: aniq snapshot bo'lsa SHU (snapshot), bo'lmasa live/oxirgi snapshot («joriy» tegi). n8n-only qatorlar (B6/T5/Y3a/K) snapshot yo'q bo'lsa «—».
- **KAPITAL = Aktiv − Majburiyat** («hisoblangan» tegi — daftar to'liq emas). 8900 «Tovar kirimi (vaqtinchalik)» majburiyatga QO'SHILMAYDI (kodi repoda yo'q: `code='8900'` yoki nomida «vaqtinchalik»).
**`balans_soglik()`** → `{kod, daraja ok|ogoh|xato, sarlavha, matn, summa}`: `dt_kt` (Σ(Dt−Kt)=0, xato) · `vaqtinchalik` · `qarz_6010` (6010 ↔ Q2b) · `qarz_4010` (4010 ↔ Aros) · `manfiy_kassa` ·
`marja` (so'nggi 3 oy 9010 vs 9110/9110-1: yalpi marja ≥90% → «tannarx yozilmayapti») · `tovar_aros` (29xx ↔ snapshot T1, >0.5%) · `uzoq_aktiv` · `bolim_null` · `kuzatuv` (provodka_kuzatuv 7 kun; jadval yo'q bo'lsa qator yo'q). Qarz farqi chegarasi: max(1 mln, 2%).
**UI (`balans-dev.html`)**: `#viewA` (eski, o'zgarmagan) / `#viewB`: sana + solishtirish (kecha/oy boshi/yil boshi/ixtiyoriy/yo'q), birlik so'm|mln|$ (kurs `aros_usd_rate`, yo'q bo'lsa `$` o'chiq), 4 KPI (jami aktiv, majburiyat, kapital,
aylanma kapital = joriy aktiv − joriy majburiyat) + koeffitsientlar (joriy likvidlik, tez likvidlik = pul+yo'ldagi pul+mijoz qarzi+hodim pul+berilgan qarz / joriy majburiyat, qarz/kapital), tablar «Moddalar» ·
«Filiallar» (`balans()`+`accounts`: filial kassa + ombor `linked_kassa_id`→`warehouse_id`→`filial_ref`, markaziy/hodim/boshqa guruhlar) · «1-shakl» (o'chiq, «tez orada»), O'ZGARISH ustuni (majburiyat kamaysa yashil),
o'ng ustunda «Balans sog'ligi» kartasi, Excel (`vendor/xlsx` lazy + CSV zaxira). swr `bb:<sana>:<cmp>`.
🔴 `›` tugma `jurnal-dev.html?hisob=<kodlar>&gacha=<sana>` ga olib boradi, lekin **`jurnal-dev.html` hozir hech qanday URL parametrini O'QIMAYDI** (grep: `location.search` yo'q) — jurnalga ~10 qatorli param o'quvchi kerak (alohida ish).

**`cashflow_b(p_from, p_to, p_kassa default null)`** (SECURITY INVOKER — RLS saqlanadi): qator `ord, guruh, kod, nom, summa, oldingi, teglar[], izoh, soni`; `oldingi` = bir xil uzunlikdagi oldingi davr.
Pul = `section='pul'` (p_kassa bo'lsa kassa + tur/valyuta bolalari, `kassa_oila` qoidasi). Faqat posted, `is_deleted=false`. Yozuv turi: `entry.entry_type` (ustun yo'q bo'lsa `v_entry_turi` bilan AYNAN bir xil hosila qoida):
`ichki_otkazma`/`konvert` pul oqimi EMAS (sof ta'siri `ichki_kassa` qatorida: hamma kassada ≈0, konvert ustamasi/farqi shu yerda), `qayta_baholash` → «Kurs ta'siri». Qolgan yozuvlarda har QARSHI satr (pul bo'lmagan) `_cfb_kod()` bilan:
`cf_modda` (yo'q bo'lsa kod/nom/tur: 9010/4010→mijoz, 9110/9110-1/6010→yetkazuvchi, 4710/4720, 6820, 944x→xayriya, nomdan ish haqi/ijara/soliq, tur kapital→egasi, daromad→boshqa_tushum, xarajat→boshqa_operatsion).
Qatorlar: operatsion (mijoz_tushum, boshqa_tushum «tekshirish kerak», mijoz_qaytarish, yetkazuvchi_tolov, ish_haqi, ijara, xayriya, boshqa_operatsion, soliq), investitsiya (asosiy_vosita, qarz_berildi 4720 Dt, qarz_qaytdi 4720 Kt),
moliyaviy (qarz_olindi 6820 Kt, qarz_qaytarildi 6820 Dt, egasi), `ichki_kassa`, `sof_ozgarish`, `kurs`, `boshi`/`oxiri`, `tekshiruv` (boshi + sof + kurs − oxiri, ±1 so'm), `fcf` (operatsion + asosiy vositalar).
Og'ish: kanvasda «qaytarilgan (6820 Dt / 4720 Kt)» moliyaviyda edi — 4720 Kt (berilgan qarz qaytdi) IAS 7 bo'yicha INVESTITSIYA qatoriga qo'yildi.
**UI (`cashflow-dev.html`)**: Dan/Gacha + kassa (A bilan bir xil ro'yxat) + tezkor davr (bugun/hafta/oy/chorak/yil), 4 KPI (operatsion oqim, FCF, davr oxiri qoldiq, kurs ta'siri; oldingi davrga farq),
«Pul qoldig'i qayerga ketdi» waterfall (oddiy div-bar, kutubxona yo'q), jadval (davr/oldingi/o'zgarish/soni), tekshiruv ✓/✗, Excel. swr `cb:`.
**Sinov:** lokal Postgres 17 fixture (accounts/entry/entry_line + auth.uid/perm stublari): ikki marta RUN (idempotent), A1 ustunlarisiz va ustunlar bilan, Aros jadvallarisiz fallback, ruxsat (admin/ruxsatsiz/list scope),
kassa filtri va tekshiruv=0. UI headless Chrome + mock supabase (B/A/missing-RPC/filial tab/mln/mobil).

### Ehson → Cashflow B «Xayriya» belgilari (2026-11-07, `PROVODKA_EHSON_XAYRIYA_944X_20261107.sql`, faqat dev, RUN ✅ 07.11)

Reja 12-band. DALIL: Ehson jamg'armasiga kompaniya pulini Professional'dagi oddiy provodka o'tkazadi (Dt `accounts.ehson_kassa_id is not null` 94xx xarajat / Kt kassa,
`_ehson_kirim_sync` ehson_kirim'ni avtomat hosil qiladi) — kompaniya kitobida allaqachon bor, YANGI HISOB (9440) OCHILMADI, `ehson_kirim_provodka` RPC YO'Q, ehson-dev.html
TEGILMADI. Ehson «qo'lda kirim» (`ehson_kirim_qolda`, `tur='qolda'`) `entry`/`accounts`ga umuman yozilmaydi (kompaniya kassasidan kelmaydi) — ikki marta hisoblanmaydi.
- Fayl additive/idempotent; old shart `PROVODKA_EHSON.sql` + `PROVODKA_EHSON_ZAKOT.sql`. `accounts.cf_modda/faoliyat_turi/balans_bolimi` va `entry.entry_type` ustunlari BOSHQA
  SQL'da qo'shiladi: bo'lmasa jim o'tadi (backfill NOTICE bilan skip) — o'sha SQL'dan KEYIN shu faylni qayta RUN qiling.
- `trg_accounts_ehson_cf` (BEFORE insert/update of ehson_kassa_id): ehson moddasiga `cf_modda='xayriya'`, `faoliyat_turi='operatsion'`, `balans_bolimi='xarajat'` (faqat bo'sh
  bo'lsa; `jsonb_populate_record`, ustun yo'q bo'lsa e'tiborsiz) — yangi child jamg'arma moddasi ham avtomat. Mavjud moddalar no-op update bilan to'ldiriladi.
- `_entry_type_ehson_belgila(entry_id)` (ichki): `entry.entry_type='ehson'`, FAQAT NULL yoki ustun sukut qiymatiga teng bo'lsa; xato → `raise warning` (provodkani to'smaydi).
  Chaqiruvchi: `trg_entry_line_ehson_tur` (entry_line AFTER INSERT, Dt ehson moddasi) + `entry_ehson_pul_turi_yoz` (imzo bir xil, +1 qator) + eski yozuvlar backfill
  (`ehson_pul_turi not null` yoki Dt ehson satri). Summa/kassa/jurnal o'zgarmaydi.
- Sinov: lokal PG17 fixture (eski/yangi entry, boshqa entry_type tegilmaydi, ustun yo'q holat, ikki marta RUN).

### Yo'ldagi yuklar (on_way) HAM yetkazuvchi qarzi (2026-11-07, `PROVODKA_YUK_YOLDA_QARZ_20261107.sql`, faqat dev, RUN ✅ 07.11)

Asilbek: «yo'ldagi yuk (hali nashr qilinmagan) ham yetkazuvchiga qarz — kelmagan yukdan qarz». Yo'lda = `status` posted/canceled EMAS va `delivery_status='on_way'`.
- **Kesh fakti:** Yuk Snapshot Sync (`CBRqq1bF6e2RcC6Q`) Aros webhook'idan HAMMA yukni oladi (status filtri yo'q; kesh: created/posted/canceled, delivery on_way 28 ta) —
  on_way yuklar `aros_yuk_snapshot.delivery_status` da allaqachon bor. **n8n O'ZGARMADI** (skript yo'q). Chegara: soatlik sync 90 kunlik oyna — 90 kundan eski yo'ldagi yuk
  yangilanmaydi (nashr qilinsa ham «yo'lda» qolib ketishi mumkin) → `yuk_yolda_jami().eski_soni`; tuzatish: refresh webhook `?date_from=…&key=…`.
- **SQL (additive):** `aros_yuk_ozgarish.tur` CHECK ga `yolda_narx`, `yolda_posted` (CHECK qayta tuziladi). `sync_aros_yuk_snapshot` QAYTA (KESH.sql nusxasi AYNAN + 2 hodisa):
  yo'ldagi (eski yoki yangi surat) yukda narx o'zgarsa `yolda_narx` (narx_oshdi/kamaydi O'RNIGA); yo'lda yuk posted bo'lsa `yolda_posted` (eski = oxirgi yo'lda narx,
  yangi = YAKUNIY narx; narx o'zgarmagan bo'lsa `korildi=true` — faqat tarix, banner to'lmasin). `yuk_kesh_royxat(p)` rows[] ga `yolda` (boolean) qo'shildi.
  **`yuk_yolda_jami()`** (security definer, stable; admin yoki `perm_has_page('qarzdor'|'balans')`, aks holda `{ok:false,kod:'ruxsat_yoq'}`) →
  `{ok, soni, jami_uzs, by_cur:[{valyuta,narx,uzs}], by_yetk:[{yetkazuvchi,soni,uzs}], kurs_sana, kurs_yoq:[valyuta], eski_soni}`. 🔴 Imzo/maydonlar Balans B bilan kelishilgan.
  Kurs = `conv_baza_kurs` (yuk_kurslar bilan bir xil; CHY=CNY); kursi yo'q valyuta jamiga QO'SHILMAYDI (`kurs_yoq`). `kurs_sana` — currency_rate dagi eng yangi sana.
- **`qarzdor-dev.html`** («Biz qarzdor»): `yoldaOf(y)`; `load()` posted + yo'lda yuklarni oladi (`yuk_tolangan_fc`/tannarx ular uchun ham so'raladi). Jami kartada «shundan yo'lda»;
  yetkazuvchi qatorida «yo'lda: N · $X» pill + meta; ichkarida alohida «Kelmagan yuklar (yo'lda)» guruhi (punktir karta, to'lov tugmasi YO'Q, `toPay` ham bloklaydi).
  Yangi Excel tugmasi (`ykExportExcel`): «Yetkazuvchilar» (yo'lda soni/summa alohida) + «Hujjatlar» (Holat: Yo'lda/Nashr qilingan/Boshlang'ich).
- **`yuklar-dev.html`:** «Yo'lda (N)» chipi (`filtYolda`, `yukYolda`); `AO_TUR` ga yangi turlar. **`professional-dev.html` TEGILMADI** — yo'ldagi yukka pul to'lash hali ham taqiqlangan.
- 5 kunlik va Aylanma tegilmadi (yo'lda qarz ularga kirmaydi).

### Balans B/C va Cashflow B — dizayn kanvasi bilan 1:1 (2026-11-07, faqat dev)

Asilbek: «men tashlagan dizayn bilan 1ga 1 bo'lsin». Dizayn: https://claude.ai/artifact/D57GoWyvc3bXp5frDrWWfP (`BalansTaklif`=B Jadval,
`BalansYonma`=C Yonma-yon, `CashflowB`=IAS 7, `DizaynTizimi`). `balans-dev.html`: eski segment o'rnida pill-nav A·Hozirgi | B·Jadval |
C·Yonma-yon (`#abSeg`, `prov-balans-rejim`), `#viewA` o'zgarmagan (`#headA` B/C da yashirin); B/C `#viewBX`, ranglar `--bx-*` (dark juftligi);
B: sana + «bilan solishtirish» (Kecha/Oy boshi/Yil boshi/Ixtiyoriy), so'm/mln/$ (`aros_usd_rate`), Eksport menyu (XLSX/CSV), Moddalar/Filiallar/
1-shakl (tez orada), 4 KPI (Kapital yashil), jadval H/G/L/S/T + teglar (|o'zgarish|≥50% va ≥1 mln bo'lsa foiz tegi), `›` → jurnal-dev
`?hisob=&gacha=` (jurnal hali o'qimaydi), Moliyaviy ko'rsatkichlar, Balans sog'ligi; C: ‹sana›, Solishtirish checkbox, ulush-barlar, AKTIV/PASSIV
ustunlari, filial kartalari. «Aros»/izoh teglari tooltip'da. Inter `vendor/inter.woff2` (Google Fonts yo'q). `cashflow-dev.html`: pill-nav
A·Hozirgi | B·IAS 7, `.cfb-*`/`--cb-*`, `cbModel()` (ekran + Excel), 6 ustunli vertikal waterfall (240px, dizayn formulasi; kassa tanlansa
7-ustun «Ichki»), 3 ustunli jadval (joriy / oldingi shuncha kunlik davr), tekshiruv qatori ✓/✗; ixtiyoriy Dan/Gacha B da yo'q (A da bor).
Screenshot'lar scratchpad `bx/`, `cfb/`.

### Balans B/C — qator TARKIBI (drill-down) (2026-11-07, `PROVODKA_BALANS_B_DETAL_20261107.sql`, faqat `balans-dev.html`, RUN kutilmoqda)

Asilbek: «har bir qatorga bosilganda uning tarkibi aniq ko'rinsin — oldin 5 kunlik/aylanmada shunday qilgan edik». Old shart: `PROVODKA_BALANS_B_CASHFLOW_B_20261107.sql`
(`_bb_*`, `balans_b`); `PROVODKA_YUK_YOLDA_QARZ_20261107.sql` va qolgan manbalar bo'lmasa tegishli qator bo'sh qoladi (funksiya yiqilmaydi). Additive: faqat YANGI funksiyalar
(`_bbd_row/_cap/_fc/_daftar/_hodim/_snap/_qarz_ob/_sum/_kurs`, `balans_b_detal`), jadval/ustun/trigger YO'Q. ROLLBACK fayl oxirida. Idempotent (ikki marta RUN sinalgan).
- **`balans_b_detal(p_kod text, p_sana date default null)`** → jsonb `{ok, kod, sarlavha, sana, manba (matn), manba_tur (daftar|jonli|snapshot|joriy|kiritilmagan|yoq), jami, qator_summa,
  ustunlar[{k,t}], qatorlar[{nom, qism, summa_uzs, fc, valyuta, izoh, havola}], qoshimcha[{sarlavha, izoh, jami, qatorlar[]}], ogoh[text]}`. Kalit = `balans_b` qator `kod`i (+ `jami_aktiv`, `jami_majburiyat`).
  🔴 `jami` = `balans_b(p_sana, null)` ning shu qatori AYNAN (funksiya uni ichidan chaqiradi — formula takrorlanmaydi); qatorlar yig'indisi unga teng bo'lmasa `ogoh` da «farq X so'm».
  Ruxsat `balans_b` bilan BIR XIL (`_bb_ok()`, 42501). `qoshimcha` — ma'lumot uchun bo'limlar, jamiga KIRMAYDI. Daftar qatorlari `entry_date <= p_sana` (tarixiy aniq); Aros/registr qatorlarida
  tarixiy sana + `manba='joriy'` bo'lsa ogohda «joriy qiymat» deyiladi. Ro'yxat 1500 qatordan oshsa eng kattalari + «Qolgan N ta qator» (yig'indi saqlanadi).
- **Qaysi qator qaysi manbadan:**
  · `pul` — daftar, section=pul (hodim kassalarisiz), HAR hisob (kassa, naqd/click/payme, USD bolalari; valyutali hisobda `fc`+valyuta) · `hodim_pul` — daftar, 5400 konteynerning bevosita bolalari
    (avlodlari bilan yig'ilgan; `qism` = «Filial · lavozim» (subtitle), izohda boshqa valyutalar) · `tovar` — daftar 29xx hisoblari (ombor/filial; izohda bog'langan filial kassa); qo'shimcha: snapshot T1 (Aros ombori kesimi, tannarx) ·
    `berilgan_qarz`/`olingan_qarz` — `qarz_ob` faol qarzlar (kontragent, qoldiq so'mda, muddat) + «ro'yxatga kirmagan qoldiq» farq qatori; tarixiy sanada daftar hisoblari (4710/4720, 6820) asosiy, ro'yxat qo'shimcha ·
    `boshqa_aktiv`, `uzoq_aktiv`, `ish_soliq`, `uzoq_majb`, `boshqa_majb` — daftar hisoblari (filtrlar `_bb_val` agregatlari bilan bir xil).
  · `yolda_pul` — `aros_transfer_yolda` status=sent: kimdan → kimga, sana, naqd/click/payme/$ (snapshot sanasida B qatorlari) · `mijoz_qarz` — `aros_qarzdor` (faol, total_debt): mijoz, filial (warehouse_nom), telefon, muddati o'tgan;
    qo'shimcha: daftar 4010 («QO'SHILMAGAN»); snapshot sanasida faqat Q2a «aros» qatori (mijoz kesimi snapshotda saqlanmaydi); Aros manbasi yo'q bo'lsa daftar 4010 · `mijoz_avans` — `aros_qarzdor.wallet_balance` ·
    `yetk_qarz` — Q2b formulasi (`aros_yuk_snapshot` posted 365 kun, narx×`yuk_kurslar` − `yuk_tolangan_fc`, 1.5% qoldiq yopiq) YETKAZUVCHI kesimida (yuklar soni, valyuta qoldig'i); snapshot sanasida Q2b yuk qatorlari yetkazuvchi bo'yicha guruhlanadi;
    qo'shimcha: daftar 6010 (QO'SHILMAGAN) va `yetkazuvchi_avans_royxat()` (avanslar — Qarz sahifasida qarzdan ayiriladi, Balans B formulasida YO'Q) ·
    `yolda_yuk` = `kelmagan_qarz` — `yuk_yolda_jami` bilan bir xil so'rov (on_way, posted/canceled emas, joriy kurs, CHY=CNY), HAR YUK: yetkazuvchi, #id, narx valyutada, so'm, ombor/sana, «90 kundan eski»; qo'shimcha: yetkazuvchi kesimi (`by_yetk`) ·
    `yolda_yuk_posted` Y3a, `ochiq_buyurtma` B6, `brak` T5, `kochirish` K3b+K4 — `aylanma_qator` (n8n snapshot; sana uchun aniq snapshot bo'lsa SHU, bo'lmasa eng oxirgisi «joriy»; `hisobga=false` qatorlar chiqarilmaydi, soni ogohda) ·
    `kapital` — balans_b qatorlari: aktiv (+) va majburiyat (−), qo'shimcha: daftar kapital hisoblari (type=kapital + 8900) faqat ma'lumot; `jami_aktiv`/`jami_majburiyat` — tegishli qatorlar.
- **UI (`balans-dev.html`, faqat `#viewBX`: B jadval + C yonma-yon):** qatorning o'zi tafsilotni ochadi (`tr.bx-clk[data-k]` B, `.bx-it.bx-clk[data-k]` C; Enter/Space ham). 🔴 Eski `›` jurnal havolasi SAQLANDI, lekin endi faqat
  `›` belgisi havola (`a.bx-jr`) — nom tafsilotni ochadi (oldin butun nom havola edi); panel ichida har qatorda `havola` bo'lsa `›`, pastda «Jurnalda ko'rish ›». Panel `#bxDet` (oq karta, 16px, Inter, `--bx-*` tokenlar — dark ham):
  desktopda o'ngdan 620px drawer, ≤640px pastdan chiqadigan sheet (jadval qatorlari grid'ga aylanadi, gorizontal skroll yo'q); sarlavha = qator nomi + katta summa (so'm/mln/$ birligiga bo'ysunadi) + sana + manba tegi;
  `ogoh` sariq kartalar; qidiruv (nom/kod/izoh; «Ko'rsatilgan N / M»); jadval sarlavhasi bosilsa saralash (sukut summa kamayish); bo'sh ustunlar yashirin; qo'shimcha bo'limlar alohida jadval. Esc / tashqariga bosish / × yopadi,
  fokus qatorga qaytadi, Tab panel ichida aylanadi, body skroll bloklanadi. Kesh `bxdCache` (`kod|sana`, 5 daqiqa; «Yangilash»/sana o'zgarsa tozalanadi). RPC yo'q (PGRST202/42883) — panel «SQL RUN kutilmoqda» deydi, balans ishlayveradi;
  boshqa xato — xabar + «Qayta urinish». `</script>` soni 5, module `node --check` toza.
- **Sinov:** lokal PG17 fixture (B fayli + aros_*/aylanma/qarz_ob/currency_rate + haqiqiy `yuk_yolda_jami` tanasi): hamma 23 kod uchun `jami == qator_summa` (bugun); tarixiy sana (daftar / snapshot / joriy); ruxsat (admin ok, ruxsatsiz va
  `kassa_scope='list'` 42501, noma'lum kod `ok:false`); Aros/aylanma/qarz_ob jadvallarisiz minimal baza (yiqilmaydi, `jami=null` → ogoh); ikki marta RUN. UI: playwright (node, headless) + mock supabase: B/C ochish, qidiruv, saralash, Esc/backdrop/fokus,
  birlik almashuvi, mobil sheet (390px), dark, RPC yo'q, RPC xato; sahifa xatosi yo'q.
- ⚠️ Tekshirilmagan: haqiqiy bazadagi hajm (aros_qarzdor ~2459 qator, 1500 limit), real n8n `aylanma_qator` meta maydonlari (faqat HODIM_KASSA.sql dagi shaklga tayanilgan: status/to_brak/tr_yolda_uzs/kurs_yoq),
  `accounts.pul_turi/filial_ref/linked_kassa_id/subtitle` ustun nomlari (`to_jsonb(a)->>` orqali — yo'q bo'lsa jim bo'sh), `yetkazuvchi_avans_royxat()` haqiqiy javobi.

### Qarz oldi-berdi — alohida sahifa (2026-11-03, `PROVODKA_QARZ_OB.sql`, `qarz-oldi-berdi-dev.html`, kalit `qarz_ob`, faqat dev, RUN kutilmoqda)

Asilbek: ruxsati bor odam ISTALGAN Provodka kassasidan qarz BERA oladi (`berdik`) yoki istalgan kassaga qarz OLA oladi (`oldik`). Model va UX — Ehson
«Qarz» tabi (`PROVODKA_EHSON_QARZ.sql`, `ehq*`) bilan bir xil, lekin pul harakati HAQIQIY provodka.
- **Yozuvlar** (`entry.source='qarz'`, ext_ref `qarz_ob:<id>` / `qarz_ob_tolov:<id>`; hammasi FAQAT RPC ichida, user JWT bilan — `trg_perm_guard_entry_line` avtomat):
  berdik: Dt 4720 / Kt kassa, qaytarish Dt kassa / Kt 4720 · oldik: Dt kassa / Kt **6820 «Olingan qarzlar»** (yangi, passiv, section 6010 niki), qaytarish
  Dt 6820 / Kt kassa (kassa MAJBURIY, qoldiq tekshiriladi) · **oldik + «eski qarz»** (pul kassaga kirmagan, kassa YO'Q): Dt «Boshlang'ich qoldiq — olingan qarzlar»
  (yangi kapital hisob) / Kt 6820 — 6820 qoldig'i to'g'ri chiqadi. Eski qarzda valyuta qo'lda (UZS/USD).
- 🔴 **Kapital hisob kodi 8710 EMAS.** Topshiriqda 8710 edi, lekin `balans()` 8710 ni «Yigilgan sof foyda» SINTETIK qatori uchun ishlatadi — haqiqiy hisob shu kod bilan
  ochilsa balansda ikki 8710 chiqardi. Hisob NOM bo'yicha topiladi/ochiladi, kodi 8730 dan birinchi bo'sh 87xx (`_qarz_ob_kapital_id()`); section mavjud kapital hisobdan,
  bo'lmasa 6010 nikidan.
- **Valyuta**: kassa hisobining `currency` si qarz valyutasi. `summa` = so'm ekvivalenti (`conv_baza_kurs`), `fc_summa` = valyuta miqdori, entry_line.fc_amount faqat valyutali
  KASSA satrida; grafik/to'lov/qoldi/oylik qarz valyutasi birligida. 🔴 QAYTARISHDA so'm ekvivalenti qarz berilgan kurs bo'yicha proporsional (oxirgi to'lov qoldiq so'mni oladi) —
  4720/6820 aniq nolga tushadi; kurs farqini mavjud avtomat qayta baholash (`trg_kurs_farqi_entry_line`) o'zi yozadi.
- **Jadvallar** `qarz_ob`, `qarz_ob_jadval`, `qarz_ob_tolov`, `qarz_ob_tarix`; RLS select `qarz_ob_page_ok()` (admin YOKI `allowed_pages ∋ 'qarz_ob'`, fail-closed — `perm_has_page`
  ishlatilmaydi: kalit `perm_pages()` da bo'lmasa u hammaga true beradi), yozish faqat RPC. **RPC**: `qarz_ob_kassalar()` (ruxsat doirasidagi kassalar + qoldiq: `sorov_kassa_bal`/
  `acc_fc_balance` authenticated'ga yopiq, shuning uchun alohida RPC), `qarz_ob_yarat(p)`, `qarz_ob_tolov(p)`, `qarz_ob_bekor(id,sabab)`, `qarz_ob_royxat(p)`, `qarz_ob_kart(id)`,
  `qarz_ob_dash()`. Kodlar: `takror` (= muvaffaqiyat), `qoldiq_yetmadi`, `kassa_ruxsat`, `valyuta_mos_emas`, `kop`, `tolov_bor`… `holat='kechikkan'` = faol va keyingi sana < bugun.
- **Bekor** faqat to'lov bo'lmasa (admin yoki yaratgan); pul harakati ham qaytariladi — entry soft-delete (`entry_history` 'delete' izi bilan, jurnal naqshi).
- **Ruxsat kaliti 3 joyda + promote**: `perm_pages()` (SQL dinamik qo'shadi) = `perms-dev.js` PAGES = `index-dev.html` CARDS; `promote.sh` PAGES da `qarz-oldi-berdi` (FAYL asosi).
  🔴 Fayl asosi (`qarz-oldi-berdi`) kalitdan (`qarz_ob`) farq qiladi → `perms-dev.js` da `FILEKEY` xaritasi: `page()`/`hrefKey()` fayl → kalit, `fileOf()` kalit → fayl
  (`firstAllowed()` yo'naltirishi, `denyScreen()`). Yangi sahifa kaliti fayl nomidan farq qilsa shu xaritaga qo'shiladi.
  admin-dev `PVS_PAGES` (TaskFix repo) ga `{key:'qarz_ob', label:'Qarz oldi-berdi'}` qo'shilishi SHART — Asilbek.
- **UI**: stat kartalar (Oldik qoldiq · Berdik qoldiq · Kechikkan soni/summa; valyuta kesimida), «Yangi qarz» formasi (yo'nalish segmenti; oldik'da «eski qarz» belgisi — kassa yashirinadi,
  valyuta tanlanadi; kassa qidiruvli ro'yxat, qoldiq bilan; berdik'da summa > qoldiq → tugma o'chiq), filtr (yo'nalish/holat/qidiruv), ro'yxat (jadval ≥760px / kartalar), kart modali
  (grafik holatlari, to'lovlar, qaytarish formasi, bekor, tarix). Nav: 19 dev faylda Aylanma'dan keyin (`handshake`); `hodim-dev`/`tannarx-dev` tegilmagan. RPC yo'q → banner.
- Qarzlar 5 kunlik va boshqa jadvallarga TA'SIR QILMAYDI; jurnalda entry sifatida o'zi ko'rinadi (section=pul -> Kirim/Chiqim).
- Lokal PG17 fixture (accounts/entry/entry_line + perm funksiya stublari) bilan sinalgan: ikki marta RUN (idempotent), berdik/oldik/eski qarz UZS+USD, FIFO, yopilish, bekor, takror ext_ref,
  begona kassa (guard), ruxsatsiz user, Dt=Kt, 4720/6820 qoldig'i nolga tushishi.

### Jurnal: Excel «Hammasi» varag'i + filial filtrida oshxona kassalari + teg bo'yicha filtr (2026-10-27, prod'ga chiqdi 27.10; `PROVODKA_JURNAL_FILIAL_FILTR.sql` RUN ✅)

- **Excel** (`exportExcel`): «Xulosa»dan keyin yangi **«Hammasi»** varag'i — eksportga kirgan HAMMA yozuv bitta joyda («Filial(lar)»
  ustuni bilan, `xlsEntrySheet(sp.exported)`); filial bo'yicha alohida varaqlar va «Filialsiz»/«Satrlar» saqlanadi. `XLS_FIL_RESERVED`
  ga 'Hammasi' qo'shildi. Asilbek: «filial-filial alohida sheet, menga umumiy bitta joyda kerak».
- **Filial filtri** (`loadFilSel`): `v_filial_royxat` FAQAT Aros filiallari (warehouse_id) — «Yunusobod oshxona» (PROVODKA_OSHXONA_KASSA.sql,
  `accounts.kassa_turi='filial'`, warehouse yo'q) chiqmasdi. Endi warehouse'ga bog'lanmagan filial kassalari ro'yxat oxiriga `acc:<id>`
  qiymati bilan qo'shiladi; `onFil` `acc:` → `filAllow` = kassa + bola pul-turi hisoblari; `xlsTargetFilials` `acc:` ni hisob bo'yicha topadi.
- **Filial filtri TEG bo'yicha ham (`PROVODKA_JURNAL_FILIAL_FILTR.sql`, RUN ✅ 27.10).** Asilbek: oshxonani tanlasa yozuv chiqmadi —
  yozuv hodim kartasidan (5392) to'langan, faqat Maqsad TEGI «Yunusobod oshxona» (`entry.filial_ids`); jurnal filial filtri esa
  FAQAT hisob (p_accounts) bo'yicha edi (Aros filiallarida ham shunday). `jurnal_v2_baza` (TEXNIK tanasi + ) `p_turlar`da
  **`filial:<uuid>` tokenlari**: yozuv (p_accounts satri bor) YOKI (`filial_ids && token id'lari`); `jurnal_dash` 'texnik' bilan
  birga `filial:` tokenlarini ham o'tkazadi; `jurnal_v2`/`_count` (SABAB) p_turlar'ni o'zgarishsiz uzatadi. Bo'sh `p_turlar='{}'`
  (tokensiz) = HECH NARSA saqlangan (`v_tok_olindi` bayrog'i). Probe `jurnal_filial_filtr_ok()`; GIN `entry_filial_ids_gin`.
  Klient: `useFilialF`/`loadUseFilialF()`, `filTeg` (ildiz filial kassa id'lari: `acc:` → kassa; Aros filial → `v_filial_hisob`
  hisoblarining `rootOf` ildizlari, `kassa_turi='filial'`), `args().p_filial_teg` (kesh kalitida), `argsV2` → `'filial:'+id`.
- **Chek / Tablo ko'rinishi (tekshiruv xulosasi):** «Chek/Hujjat» tugmasi — `xarajat-cheklari` bucket select policy = hamma authenticated,
  ya'ni yozuvni ko'rgan har kim ko'radi. «AI chek»/«Tablo» tugmasi `entry.rasm_tahlil_id/spidometr_tahlil_id` dan chiqadi, lekin FAYL
  (`rasm_tahlil`/`mashina_km` RLS + `rasm-tahlil` bucket) `PROVODKA_RASM_JURNAL_RUXSAT.sql` RUN qilinmaguncha faqat egasi/admin'ga.
  Yozuv umuman ko'rinmasa — `user_perms.allowed_pages` da 'jurnal' yo'q yoki `kassa_scope='list'` va `view_kassa_ids` da o'sha kassa yo'q.

### Yuklar KESHI — sahifa Aros'ga bormaydi + ID/yetkazuvchi qidiruv + eski yuklar (2600–2700) (2026-10-27, `PROVODKA_YUK_KESH.sql`, `N8N_YUK_SNAPSHOT_V2.sh`; SQL RUN ✅, n8n V2 Publish ✅, backfill 2024–2026 ✅ (~3 050 yuk), prod'ga chiqdi 27.10)

Asilbek: «transferlar 2901 dan qilingan ekan, 2600–2700 ga ham tannarx/muddat kerak». Tekshiruv: 2901 = 2026-09-27 — bu
hech qanday cutoff EMAS, sahifa `init()` da «Boshi» = bugun−30 kun, n8n `Yuklar API` (`BlFQu0QZ0JH9pqek`) Aros
`product-incomes/?page=1&page_size=500&ordering=-1&date_from..date_to` dan o'qiydi. **Kesh/snapshot kerak emas** —
tannarx (`yuk_tannarx_qosh`), muddat (`yuk_grafik_saqla`/`yuk_deadline`), bojxona hech biri `aros_yuk_snapshot`ga
qaramaydi, yuk_id bilan ishlaydi (bojxona qatori yo'q eski yuk → limit «yo'q», tannarx baribir qo'shiladi, `bojCheck`
`missing++`). `aros_yuk_snapshot` (Yuk Snapshot Sync, 90 kun) faqat o'zgarish jurnali uchun.
- 🔴 **Yashirin yo'qotish:** davr keng bo'lsa Aros 1 sahifa = 500 → ENG ESKI yuklar jimgina tushib qolardi (2026-01-01..10-27
  bitta so'rov: 500, min id 2557 = 30-aprel; yanvar–aprel yo'q). `yuklar-dev.html` endi `fetchYuklarRange(from,to)`:
  ≤45 kunlik bo'laklar PARALLEL (`fetchYukChunk`), bo'lak 500 ga to'lsa ikkiga bo'linib qayta o'qiladi, id dedupe.
  Aros `date_from/date_to` ikkala uchi inklyuziv (26..26 → 2896–2900, 27..27 → 2901–2902 — tekshirildi), bo'laklar
  `en+1 kun` dan boshlanadi. Sinov: Jan–Oct bo'lib = 908 yuk (min 2149), bitta so'rov = 500.
- UI: `#davr` select (Oxirgi 30 kun / 3 oy / 6 oy / 1 yil / Boshqa davr) sana maydonlari oldida, `setDavr(v)` «Boshi»ni
  qo'yadi va `loadYuklar('fresh')`; `davrSync()` qo'lda sana o'zgarsa select'ni moslaydi. Default 30 kun o'zgarmadi.
- n8n'ga tegilmadi (Yuklar API o'sha-o'sha). 1 yil ≈ 9 parallel so'rov, ~5 s.
- **2-bosqich (shu kun, Asilbek: «har safar Aros'ga borib kelmasin, ID bilan qidiruv / yetkazuvchi filtri kerak;
  professional «Tovar tannarxi»da eski hujjat chiqmayapti»).** `aros_yuk_snapshot` endi TO'LIQ KESH:
  - **SQL `PROVODKA_YUK_KESH.sql`** (RUN kutilmoqda; OLD SHART GURUH_OZGARISH): ustunlar `ombor_id, yetkazuvchi_tel,
    delivery_status, post_at, sana_vaqt`; `sync_aros_yuk_snapshot` QAYTA (yangi maydonlar, `coalesce` eski qiymat;
    `yuklar=0 → payload_bosh`, `<10` faqat oyna >14 kun bo'lsa `payload_kichik`; **kichik oyna (≤14 kun) va <10 yukda SWEEP
    (`ochirildi`) qilinmaydi** — qisman Aros javobi yuklarni o'chirib qo'ymasin; javobda `manba`); `q` da `%`/`_` escape; **`yuk_kesh_royxat(p)`**
    (login kerak, authenticated) `{from,to | ids | q | yetkazuvchi | ombor | limit}` → `{ok, rows[], jami, yetkazuvchilar[],
    holat{jami,min_sana,max_sana,synced_at}}`; `rows[]` webhook `yuklar[]` bilan BIR XIL shakl (+`kesh:true`, `narx` matn,
    `sana` Toshkent ISO). `q` raqam (≤9 xona) → `yuk_id` teng yoki shu bilan boshlanadi, **sana oynasidan tashqari ham**.
  - **n8n `N8N_YUK_SNAPSHOT_V2.sh`** (ssh `bash -s` <, `--rollback`; keyin Publish): «Yuk Snapshot Sync» (`CBRqq1bF6e2RcC6Q`)
    → `Oraliq` oynani ≤20 kunlik bo'laklarga bo'ladi (30 kunda ~155 yuk), `Aros Yuklar` batch 2/1000ms, `Payload` har bo'lak ≥500 bo'lsa XATO
    (yo'qotish yo'q), yangi maydonlar; RPC timeout 300 s; 2 trigger: `Har Soat` (90 kun) + **webhook `aros-provodka-yuk-refresh`**
    (`?days=7` default | `?date_from&date_to`, max 1100 kun; **>400 kun faqat `&key=`** bilan — kalit skript ishga tushganda
    yaratilib `Oraliq` kodiga yoziladi (`// REFRESH_KEY`), qayta ishga tushirishda saqlanadi, ekranga chiqadi) → `Webhook'mi?`
    (IF `$('Webhook Refresh').isExecuted`) → `Respond Refresh` (CORS). **BACKFILL bir marta, YIL-YIL** (Publish'dan keyin):
    `…/aros-provodka-yuk-refresh?date_from=2024-01-01&date_to=2024-12-31&key=…`, 2025, 2026 (har biri ~18 bo'lak, ~30 s). 🔴 Eski 90 kunlik sync ~450 yuk — 500 chegarasiga yaqin edi, V2 shuni ham yopadi.
  - **`yuklar-dev.html`**: `keshOqi({from,to})` → RPC; RPC xatosi (yo'q/sessiya) YOKI kesh bo'sh (`holat.jami=0`) → eski yo'l
    `fetchYuklarRange` (webhook bo'laklab); kesh bor, lekin `from < holat.min_sana` (backfill qilinmagan) → faqat ESKI qism
    Aros'dan bo'laklab o'qilib qo'shiladi (`keshManba='kesh+aros'`); professional'da ham shu (`toliq=false` → webhook birlashtiriladi); `#keshInfo` satri manbani ko'rsatadi («Kesh: N yuk · … → … · yangilangan» /
    «Aros'dan to'g'ridan-to'g'ri»). «Yangilash» ikonkasi = `loadYuklar('aros')`: avval `YUK_REFRESH` webhook (tanlangan davr),
    keyin kesh. `loadAux(ids)` — kurs/tannarx/bojxona/to'lov/muddat/yopiq yuklash bitta funksiyaga yig'ildi. Filtr paneli
    o'ng guruh `.fright`: `#yukQ` (ID → `id===q||startsWith`, matn → ombor/yetkazuvchi/tel), `#yetkFilt` (RPC `yetkazuvchilar`
    ∪ ro'yxat), `#omborFilt`. `yukQInput()`: 3–9 xonali ID ro'yxatda yo'q bo'lsa 350 ms debounce → `keshOqi({q,limit:50})` →
    topilganlar `_tashqari:true` bilan ro'yxatga qo'shiladi + `loadAux(hamma id)`. Bo'sh natijada ID uchun maslahat matni.
  - **`professional-dev.html`** (9110 modal): `yukKeshOqi(2 yil)` → RPC, bo'lmasa eski webhook (30 kun / preYuk 730);
    `yukSearch` ID bo'yicha ham; «↻ Aros'dan yangilash» (`reloadYuk(true)` → `?days=7` → qayta o'qish).
    **2026-10-27 (2):** Asilbek «keshdagi hujjat modalda chiqmayapti, yuklar sahifasida 3 oy filtri bilan bor» — modal sukutda
    «To'lanmagan» chipida (to'langan/qisman hujjat yashirin). Qo'shildi: `#yukDavr` (30 kun/3 oy/6 oy/1 yil/2 yil, sukut 2 yil —
    yuklar-dev «Davr» bilan bir xil), `#yukYetk` yetkazuvchi tanlovi (`fillYukYetk`), chip sanoqlari `#yfN0/1/2` (davr+yetkazuvchi+
    qidiruvdan keyin, to'lov holatidan oldin), bo'sh holatda maslahat: «N ta hujjat bor, lekin To'lanmagan emas — Hammasini ko'rsatish». Keyin (Asilbek): sukut chip **«Hammasi»** (`yukFilt='all'`, chip tartibi Hammasi · To'lanmagan · Qisman), davr sukuti
    **«Bu oy»** (`value='oy'` → joriy oy 1-sanasidan) — user o'zi toraytiradi.
  - 🔴 Qolgan webhook iste'molchilari (hali Aros'ga boradi, 500 chegarasi bor): `jurnal-dev.html` (`ensureYukCache`, 180 kun),
    `qarzdor-dev.html` (yuk qarzlari), `5kunlik-dev.html` (`loadMuddatsizSummary`, 30 kun) — keyingi bosqichda `yuk_kesh_royxat`ga
    o'tkazish mumkin (shakl bir xil, 1 qator o'zgarish).
  - Chegaralar: kesh soatlik → Aros'da hozir yaratilgan yuk 1 soatgacha ko'rinmasligi mumkin (shuning uchun «Aros'dan
    yangilash»); `yetkazuvchilar[]` faqat tanlangan oynadan; `aros_yuk_ozgarish` hodisalari backfill'da eski yuklar uchun
    yozilmaydi (birinchi ko'rish = insert, hodisa yo'q).

### Yuklar + Tannarx — BITTA sahifa (2026-09-07, Asilbek qarori, faqat dev)

`tannarx-dev.html` dagi HAMMA feature `yuklar-dev.html` ga ko'chirildi (ikkalasi Aros yuklar ro'yxati edi): qator tanlash +
`.selbar`, «Tannarx qo'shish» modali (`tanModal`, taqsimlash, `bojCheck`, RPC `yuk_tannarx_qosh`), qatorlar/`tanOchir`,
Sabablar modali, `cfmModal`, «Aros bojxona» ustuni, Hammasi/Tannarxli/Tannarxsiz chiplari (`setFiltTan`) + yuklar'ning
To'lanmagan/Qisman/To'langan chiplari (`setFiltPay`, AND), to'lovlar (`loadPaid`, To'langan/Qoldiq ustunlari), pending tab,
«Yukka bog'lash» modali. 13 ustun: ☐ · ID · Sana (ostida nashr vaqti) · Ombor · Yetkazib beruvchi · Aros narxi · Qo'shilgan
tannarx · Jami tannarx · Aros bojxona · To'langan · Qoldiq · Holat (status + yetkazish pill) · Qatorlar. `.main{max-width:none}`,
≤1300px karta, 1301–1500px zich rejim. Tannarx amallari faqat `permIsAdmin() || permPageOk('tannarx')` (server guard
`yuk_tannarx_ruxsat()` 'tannarx' kalitini talab qiladi).
- **`tannarx-dev.html` — faqat redirect stub** (`meta refresh` + `location.replace('yuklar-dev.html')`), navigatsiyasiz, `</script>`
  soni qoidasi unga tegishli emas. 16 dev fayl sidebar/sheet'dan «Tannarx» havolasi olib tashlandi; `index-dev.html` CARDS'da
  `tannarx` kartasi yo'q. `promote.sh` PAGES va `perms-dev.js` PAGES'da `tannarx` QOLADI (ruxsat kaliti server uchun).
- 🔴 `perms-dev.js` `pageOk('yuklar')` — `allowed_pages ∋ 'tannarx'` bo'lsa ham true (aks holda faqat tannarx ruxsatli user
  hech qayerga kira olmasdi: dashboard'da karta yo'q, nav yopiq). Nav soni endi 14 sidebar (tester: barcha dev faylda bir xil).

### Aros qarzdorlar — mijoz qarzlari registri (2026-09-07, `ARX_PROVODKA_AROS_QARZDOR.md`, `PROVODKA_AROS_QARZDOR.sql`, faqat dev, RUN kutilmoqda)

«Bizdan qarzdor» segmentida qo'lda berilgan qarz (`qarz` tizimi) bilan birga Aros mijozlarining tovar qarzi ham
ko'rinadi. Manba — Aros `v3/report/debtors-list` (2459 mijoz, `page_size=1000` × 3 sahifa, `warehouse_id` filtri
serverda ISHLAMAYDI, `search`/`ordering` ishlaydi; formulalar: `total_debt = clean_debt + total_outdated`,
`balance = wallet + cashback − total_debt`). Buyurtmalar (`wallet/v2/orders/{id}`, unpaid yig'indisi = total_debt) va
`debt_limit` (`wallet/v2/users/{id}`) — sinxronga OG'IR, 3-bosqichda karta ochilganda. **Pul harakati YO'Q, `entry`ga
tegilmaydi**; `aros_qarzdor` Provodka `qarzdor` jadvaliga QO'SHILMAYDI (boshqa obyekt), birlashma faqat ko'rinishda.
- **SQL**: `aros_qarzdor` (user_id PK, ism/familya/telefon/rol/filial, hamyon, total_debt/clean_debt/5 bucket/total_outdated,
  `faol`), `aros_qarzdor_sync` (id=1, `summary` xom), `sync_aros_qarzdor(jsonb)` service_role ONLY (upsert; sweep
  `faol=false` FAQAT rows ≥ 100 VA rows = Aros `count` — bitta sahifa 404 bersa sweep yo'q), `aros_qarzdor_royxat(p jsonb)`
  ({rows[+kechikish_daraja], jami, jami_summa, filiallar, synced_at}; `holat`/`sort` whitelist, limit ≤500),
  `aros_qarzdor_dash()`, `qarz_umumiy_dash()` (Provodka `qarz_dash` + Aros). Ruxsat `qarz_page_ok()`, RLS faqat select.
- **n8n** `Aros Provodka - Aros Qarzdor Sync` (`KwYNPuJss2tAwi7w`, `N8N_AROS_QARZDOR_SYNC.js`, har 30 daq; Get Debtors
  batch 3/1500ms). Kreditlar (Aros Basic Auth, Supabase API service_role) + Publish — Asilbek.
- 🔴 **Takroriy so'rov yo'q** (Asilbek): `debt_limit`/`debt_allowed_days`/`most_outdated_deadline` dashboard keshidan —
  `Kesh Limit PG` node n8n PG `cache_debtors` (`Aros Market - Debtors Cache` `0mY2RmaOYGtX1Jho` to'ldiradi) ni o'qiydi,
  Aros `users/{id}` chaqirilmaydi. Buyurtmalar drill-down (3-bosqich) — mavjud `aros-client-items` webhook. ARX 4a.
- **UI** `qarzdor-dev.html`: umumiy strip (`#qzUmumiy`, faqat «Bizdan qarzdor»), sub-tab «Aros mijozlar» (`#tab-aros`,
  `aq*`/`.artbl`: dash + kechikish stacked bar, qidiruv/filial/holat/saralash, jadval ≥1301px (`body.aq-wide .main
  {max-width:none}` — raqam kesilmasin) / karta ≤1300px, `#arosKartModal`, Excel ≤5000). RPC yo'q → banner.
- 🔴 **Bir mijoz — bir nechta filial** (2026-11-07, `PROVODKA_AROS_QARZDOR_FILIAL_BIRLASHTIR_20261107.sql`, RUN ✅ 07.11):
  Aros debtors-list bir mijozni HAR filial uchun alohida qator beradi (07.11: 2827 qator / 2728 mijoz, 92 mijoz 2–4 filialda);
  `user_id` PK upsert oxirgi qatorni qoldirib 982 730 200 so'm yo'qotardi (jadval 6.86 mlrd vs summary 7.84 mlrd).
  Endi `sync_aros_qarzdor` payloadni mijoz bo'yicha YIG'ADI (qarz ustunlari sum, hamyon/keshbek max — mijoz darajasida,
  `balance = wallet+cashback−Σdebt`, asosiy filial = eng katta qarzli, `wallet_status` blocked ustun), yangi ustunlar
  `filial_soni`/`filial_qarz` ([{warehouse_id, warehouse_nom, total_debt, total_outdated}]); sweep/`soni` XOM qator soni bilan
  (eski mantiq). `aros_qarzdor_royxat`: filial filtri `filial_qarz`ni ham qamraydi, `filiallar` har qarzdor filialda sanaydi,
  rows da `filial_soni`/`filial_qarz`. `aros_qarzdor_num(text)` xavfsiz numeric. UI: filial katagida «+N filial» (title=taqsimot),
  kartada filial bo'yicha qatorlar. n8n'ga tegilmagan. Lokal PG 17 da real 2827 qatorlik payload bilan sinalgan (Σ aynan summary).

### Balans B tuzatishlari (2026-11-07 kech, `PROVODKA_BALANS_B_TUZATISH_20261107.sql`, RUN ✅ 07.11; commit 0973cf3)
- **Yetkazuvchilarga qarz** = `yetk_qarz_hisob(p_sana)` — qarzdor-dev `qoldiqUzs()` bilan AYNAN: nashr qilingan yuklar
  (`aros_yuk_snapshot.mavjud`, 365 kun chegarasi YO'Q) + `yuk_qolda` hujjatlari; `round(narx×kurs) + tannarx(yuk_tannarx) − to'langan`
  (`yuk_tolangan_fc`: valyutada bo'lsa `tfc×kurs`), qoldiq < `min(max(1, jami×1.5%), 10 $)` → 0. `_bb_val` va `balans_b_detal`
  shu funksiyadan (tarixiy sana/snapshot mantiqi o'zgarmagan). Tekshiruv: Ace/Zahra = Qarz sahifasi «nashr qilingan» qismi.
- **Ochiq buyurtmalar** — `balans_b` guruh `'malumot'`: ko'rinadi, Jami aktiv/Kapitalga KIRMAYDI (tovar omborda, ikki marta sanash
  edi). balans-dev: B jadvalda «Ma'lumot (jamiga kirmaydi)» bo'limi, C da Debitorlar ichida teg `jamiga kirmaydi`, `gsum`/`bbTotals` chiqaradi.
- **6310 −53.6 mln** — avans emas edi: 05.09 (31.5M) va 17.09 (22.1M) fransheza depoziti qaytarilgan, depozit daftarda yo'q edi.
  Yozuv `ext_ref='bq:6310:20261107'` (2026-09-01, Dt 8720 Boshlang'ich kapital / Kt 6310, 53 600 000, izoh «Boshlang'ich qoldiq: …»
  → entry_type boshlangich_qoldiq). 6310 = 0. Qaytarish: shu entry soft-delete.
- 🔴 **Tovar 29xx ≠ Aros (2.75 mlrd)** — sabab Pravodka'da EMAS: dashboard «Aros Market - Cache Builder» (`xgfB2F52mXZ5tJJk`)
  Metabase stock kartasi ishlamay `fallback_cache` (cache_filial+history bo'yicha tarixiy **MAX**) beradi, Pravodka «Tovar Sync»
  (`DkIxfOW2kLs0tpIe`, `sync_tovar_balances`) shu keshga tenglaydi. Yechim `N8N_CACHE_BUILDER_STOCK_API.sh` (server'da Asilbek):
  «Get Metabase Stock» → «Get Stock API» (profit-summary `total_stock_value`, Aylanma Snapshot T1 bilan bir manba), Build Cache
  `ombor_source='profit_api'`, `ombor_brak_usd`. Keyin Publish; Tovar Sync 1 soatda daftarni o'zi to'g'rilaydi.
- 🔴 **n8n HTTP Request «Items per Batch = 1» ABADIY osiladi** (2026-09-07, Yuk Bojxona Sync 15 soatlik executionlar
  sababi). Batching kerak bo'lsa `batchSize ≥ 2`. Yuk Bojxona Sync 5/2500ms ga o'tkazildi.
- 🔴 `Yuk Detail API` (`yZkGLRDs1ujk8EFo`) ga `?path=` qo'shildi — Aros admin API'ga OCHIQ proxy, **NOFAOL qolsin**,
  faqat MCP manual execute bilan o'qish uchun.

### Bog'lanmagan (yo'ldagi) to'lovlar v2 — xizmat turi + ko'p tanlab bog'lash (2026-09-08, `BRIEF_YUK_BOGLANMAGAN_V2.md`, `PROVODKA_YUK_BOGLANMAGAN_V2.sql`, faqat dev, RUN kutilmoqda)

- `entry.yuk_sabab_id` (additive, FK `yuk_tannarx_sabab`) — bog'lanmagan 9110-1 to'lovning xizmat turi (Yo'l puli/Bojxona…), null = tovar narxi.
  `professional-dev` «Hujjat hali yo'q» ekranida «Xizmat turi» select; saqlashdan KEYIN `entry_yuk_sabab_yoz(p_ext_ref, p_sabab_id)`
  (`entry_jadval_yoz` naqshi: egalik, 30 daq, bir marta, `yuk_kutilmoqda=true`) — `provodka_yoz` TEGILMAGAN; RPC yo'q → to'lov saqlanadi, sabab jim.
- `yuk_kutayotgan_v2()` → `{ok, rows[+sabab_id/sabab_nom/sabab_ikonka/status/ext_ref/description], jami_summa, soni}` (eski `yuk_kutayotgan()`
  tegilmagan; `yuklar-dev` v2 yo'q bo'lsa eskisiga tushadi, ko'p tanlash yashirin).
- **`yuk_boglash_koplik(p_entries uuid[], p_yuk_id int, p_qoldiq_uzs numeric default null)`** — bir nechta bog'lanmagan to'lovni BITTA yukka,
  har biri TO'LIQ summasi bilan, bitta tranzaksiya (savepoint, `{ok:false,kod}` → hech narsa yozilmaydi). Har entry uchun `yuk_boglash` (V7)
  yozuvlari aynan (entry_yuk upsert, 9110-1→9110, `yuk_ids`, `entry_history`). 🔴 **Sababli to'lov → qo'shimcha `yuk_tannarx` qatori**
  (`yuk_tannarx_qosh` ichki, `kalit='entry:<id>'` idempotent, bojxona limiti ham) — xizmat tannarxni oshiradi, to'lov uni yopadi; shuning uchun
  `yuk_tannarx_ruxsat()` sababli entry bo'lsa shart (`kod:'tannarx_ruxsat'`). Tovar (sababsiz) Σ > `p_qoldiq_uzs` → `kod:'qoldiq'`
  (klient `lQoldiq`, jami tannarx bilan); xizmat qismi cheklanmaydi. Advisory lock; eski bitta `yuk_boglash` lock'siz (avvalgidek).
- `yuklar-dev` Bog'lanmagan tab: ☐ + «Hammasi», sabab/tovar chip, status «Kutilmoqda»+sana, `#pendSelbar` (N · Σ · tovar/xizmat) →
  `#linkModal` ko'p rejimi (`linkMulti`, summa maydoni o'rniga taqsimot, `validateLinkMulti`, `linkKodMsg`). Bitta «Yukka bog'lash» eskicha.
  `hodim-dev` tegilmagan (u yerda yuk modali yo'q). Jurnal ⏳ modali eskicha (bitta, tannarxsiz qoldiq — ma'lum nomuvofiqlik).

### Professional'da tannarx (xizmat) to'lovi (2026-09-15, `PROVODKA_YUK_PROF_TANNARX.sql`, faqat dev, RUN kutilmoqda)

Asilbek: «Tannarx qo'shish faqat Yuklar ichida edi — Professional'da xarajat yozayotganda ham turi tanlansin
(tovar narxi / yo'l puli / bojxona / Abusaxiy …), hammasida izoh shart, bular Bog'lanmaganlarga tushadi yoki
darhol yukka bog'lanadi». Qarorlar: (1) bitta xizmat to'lovi **bir nechta yukka taqsimlanadi**; (2) Aros bojxona
limiti YANGI yo'lda faqat **ogohlantiradi**; (3) «tannarx» ruxsati yo'q user'ning to'lovi **bog'lanmagan** qoladi.
- **SQL**: `yuk_tannarx_qosh` ga 5-argument **`p_limit_ogoh boolean default false`** (eski 4-arg DROP + qayta CREATE;
  false = eski bloklovchi xatti-harakat — Yuklar sahifasi shunday qoladi, true = ogohlantirib yozadi). 🔴 Shundan keyin
  `PROVODKA_YUK_BOJXONA.sql` 6-BO'LIMini QAYTA RUN QILMANG (4-argumentli ikkinchi nusxa → «function is not unique»).
  Yangi **`yuk_boglash_taqsim(p_entry uuid, p_taqsim jsonb, p_qoldiq jsonb default null, p_limit_ogoh boolean default true)`**
  — BITTA bog'lanmagan to'lovni N ta yukka taqsimlab bog'laydi (`yuk_boglash_koplik` ning teskarisi): Σ taqsim = yozuv
  summasi (±0.01), `entry_yuk` upsert, 9110-1→9110, `yuk_ids`, `entry_history`, sabab bo'lsa BITTA `yuk_tannarx_qosh`
  chaqiruvi (`kalit='entry:<id>'`). Xato kodlari: `topilmadi|ochirilgan|holat|yolda_emas|satr_yoq|hisob_yoq|bosh|kop|notogri|summa_notogri|qoldiq|tannarx_ruxsat|limit|tannarx_xato|xato`.
- **UI `professional-dev.html`**: 9110 modalida **Ekran 0 — «To'lov turi»** (`#yukTypeScreen`, chiplar `yuk_tannarx_sabab` dan;
  jadval bo'sh/RPC yo'q → qadam umuman ko'rsatilmaydi, eski oqim); tanlangan tur `#yukTypeBar` chipida, bosilsa qaytadi.
  **Izoh Ekran 1 da ham majburiy** (`#yukPickIzoh` → asosiy `#izoh` ga qaytariladi). Xizmat tanlansa: qarz cheklovi yo'q
  (`selectableFor`), teng taqsimlash, `#yukBojWarn` sariq ogohlantirish (`yuk_bojxona_jami`, bloklamaydi). Saqlash yo'li —
  HAR DOIM avval `doSavePending` (Dt 9110-1 + `yuk_kutilmoqda`), 🔴 keyin `entry_yuk_sabab_yoz` **await bilan** (sabab
  yozilmasa bog'lash tovar narxi bo'lib ketardi va tannarx yozilmasdi), so'ng `yuk_boglash_taqsim`. Bog'lash yiqilsa
  to'lov saqlangan holicha «Bog'lanmagan»da qoladi va sabab ochiq aytiladi. Tovar narxi yo'li — eski `provodka_yoz`+`yuk_taqsim`,
  o'zgarmagan. `adv` (ko'p satrli) rejimda tur qadami YO'Q. Ruxsatsiz user xizmatni tanlasa to'g'ridan Ekran 2 (`🔒` izoh bilan).
- ⚠️ Ma'lum chegara: taqsimlangan (bir nechta yukli) to'lovni `yuk_boglash_bekor` bekor QILMAYDI (`kod:'kop_yuk'` —
  u faqat bitta yukli to'lov uchun). Kerak bo'lsa alohida bosqich.
- **2026-10-28 — FAQAT nashr qilingan yukka pul (Asilbek).** Aros `status` qiymatlari keshda (3 057 yuk, 2024-04..2026-10):
  `created` 2 610 · `posted` 371 · `canceled` 76; `delivery_status`: `accepted` 3 029 / `on_way` 28; `post_at` null 105 (created 29 +
  canceled 76 — ya'ni `created` bo'lsa ham `post_at` to'lgan bo'lishi mumkin, shuning uchun mezon FAQAT `status==='posted'`).
  `professional-dev.html` 9110 modali (simple/adv, tovar/xizmat, preYuk): `yukPosted(y)` (`status` yo'q/bo'sh → `true`, eski webhook
  javobi bloklanmaydi) → `yukSelectable`/`selectableFor` false, `toggleYuk` kirmaydi, `afterYukLoad` tanlovdan tozalaydi, `autoAlloc`ga
  tushmaydi. Ro'yxatda nashr qilinmaganlar **sukutda yashirin**, chip «Nashr qilinmagan (N)» (`#yfNPBtn`, `yukShowUnposted`) kulrang +
  `pill.r` «nashr qilinmagan (yaratilgan|bekor qilingan)» belgisi bilan ko'rsatadi (to'lov holati filtri ularga qo'llanmaydi, saralashda
  pastda); bo'sh holatda «N ta nashr qilinmagan hujjat yashirin — Ko'rsatish». preYuk nashr qilinmagan bo'lsa auto tanlanmaydi, chip
  o'zi yoqiladi. `status` ham, `post_at` ham umuman kelmasa `#yukPostWarn` ogohlantiradi. Saqlash yo'li (`openYukSave` cb,
  `yuk_boglash_taqsim`) o'zgarmadi. Server qorovuli YO'Q — faqat klient (kesh soatlik: Aros'da hozir nashr qilingan yuk 1 soatgacha
  `created` ko'rinishi mumkin → «↻ Aros'dan yangilash»).

### Bog'lanmagan to'lovni QISMAN bog'lash — qoldiq ro'yxatda qoladi (2026-10-28, `PROVODKA_YUK_BOGLASH_QISMAN.sql`, faqat `yuklar-dev`, RUN kutilmoqda)

Asilbek: «tiyin-tiyin to'g'ri kelishi shart bo'lmasin: 30 ming bilan 20 minglik yukni yopib 10 ming bog'lanmagan qolsin,
yoki 50 minglik yukning 30 mingini yopsin». Yechim — **Dt satrini IKKIGA bo'lish, yangi entry YO'Q**: Dt 9110 (Σ bog'langan,
yangi satr) + Dt 9110-1 (qoldiq, eski satr kamaytiriladi), Kt kassa tegilmaydi, yozuv jami/Dt=Kt saqlanadi, `yuk_kutilmoqda=true`
qoladi. Yangi entry yo'li rad etildi: Kt kassa satrini bo'lish perm_guard (bog'lovchining kassa ruxsati), bal_guard, kurs_farqi,
hodim_notify qorovullaridan o'tishi kerak edi — bu pul harakati emas. 9110 satr insert'i bugungi `9110-1→9110` update'i bilan
bir xil rbac_guard talabini qo'yadi (yangi talab yo'q); 9110-1 `debit` kamayishi guard'larni ishga tushirmaydi (ular
`update of account_id`); `check_entry_balanced` DEFERRED.
- **SQL (additive, nomli teglar, overload YO'Q):** ichki `_yuk_boglash_satr` (bo'lish/o'tkazish), `_yuk_tannarx_kalit` (takror
  bog'lashda `entry:<id>:2`, `:3` — aks holda `yuk_tannarx_qosh` idempotentligi ikkinchi qismni yozmasdi), `_yuk_qoldiq_summa`.
  **YANGI `yuk_boglash_qisman(p_entry, p_taqsim, p_qoldiq, p_limit_ogoh)`** — `yuk_boglash_taqsim` nusxasi, farq: «summa» =
  9110-1 qoldig'i, Σ < qoldiq → qisman, Σ > → `summa_notogri`, 0.01<qoldiq<1 → `qoldiq_kichik`. **YANGI `yuk_boglash_koplik_qisman`**
  (koplik imzosi) — to'lovlar berilgan tartibda, byudjet tugagan to'lov qisman, keyingilari `boglanmadi[]`. **QAYTA (imzo o'sha):**
  `yuk_boglash_koplik` (summa = 9110-1 qoldig'i; xatti-harakat eskicha), `yuk_boglash` V7 (p_summa < qoldiq → bo'linadi; oldin
  butun satr 9110 ga o'tib farq jimgina yo'qolardi — jurnal ⏳ modali HTML'siz qisman-to'g'ri bo'ldi), `yuk_kutayotgan`/`_v2`
  (summa = 9110-1 qoldig'i; v2 ga `summa_jami`, `boglangan_uzs`, `qisman`, top-level **`qisman:true`** bayrog'i — klient shu
  bilan RPC borligini biladi), `yuk_boglash_bekor` (9110 satrlari bitta 9110-1 ga QO'SHILADI, ortiqcha texnik satrlar
  o'chiriladi — yozuv 2 satrli holiga qaytadi; tannarx kalit `entry:<id>` va `:N`). `yuk_boglash_taqsim`, `professional-dev`
  TEGILMAGAN. Lokal PG17 fixture: 20 000/10 000 bo'linish, ikkinchi 10 000 → ro'yxatdan chiqdi, bekor → 2 satr 30 000,
  koplik_qisman C10k+D15k+E8k/qoldiq 20k → C to'liq, D 10k qisman, E yo'q; balans 0 nomuvofiq.
- **UI `yuklar-dev.html` `#linkModal`:** `qismanOk` bayrog'i; Σ < to'lov → sariq «✓ 20 000 bog'lanadi, 10 000 so'm bog'lanmagan
  qoladi», tugma faol; **«Qoldiqqa ko'ra»** (`splitByQoldiq`: tanlash tartibida har yukka qoldig'i, kurs yo'q yuk → qolgani);
  summa qoldiqdan oshsa «N qo'yish» tugmasi (`linkSetMax`); har qatorda «qoldi 50 000 → 30 000 bog'lanadi, yukda 20 000 qoladi».
  Bitta to'lov rejimi endi HAR DOIM `yuk_boglash_qisman` (1 yuk ham — sababli to'lovda tannarx yoziladi; oldin `yuk_boglash`
  tannarxsiz edi); RPC yo'q (42883/PGRST202) → eski yo'l faqat Σ = to'lov, aks holda «SQL RUN qilinmagan». Ko'p-to'lov: tovar Σ >
  qoldiq → `yuk_boglash_koplik_qisman`, `p_entries` ESKI→YANGI (`multiRowsOrdered`), oldindan ko'rish `multiPreview` server bilan
  bir xil. Pending ro'yxatda qisman yozuv: «qisman · jami X · bog'langan Y».
- ⚠️ Qisman bog'langan yozuv 3+ satrli → jurnalda «ko'p satrli» ko'rinish, qalam (2 satr qoidasi) yo'q — bekor qilinsa qaytadi.
  Rolida 9110 moddasi bo'lmagan user uchun 9110 insert'i rbac_guard'da to'xtaydi (`kod:'xato'`, 42501 matni) — bu bugun
  ham `9110-1→9110` update'ida shunday. `rbac_limit_entry_line` (AFTER INSERT) endi 9110 insert'ida ham ishlaydi — 9110 ga
  oylik limit qo'yilgan bo'lsa (hozir yo'q) tekshiradi.

### Jurnalda TAG filtri (maxsus maydon elementi) (2026-09-15, `PROVODKA_JURNAL_MAYDON.sql`, faqat dev, RUN kutilmoqda)

Asilbek: «Gaz moddasiga tracker/damas qo'shilgan, jurnalda aralash chiqadi — xarajat turi tanlanganda tag ham tanlansin».
Filtr **serverda** (sanoq/sahifalash/Excel to'g'ri chiqsin — Asilbek tanlovi).
- **SQL**: `jurnal_v2_baza` / `jurnal_v2` / `jurnal_v2_count` / `jurnal_dash` ga OXIRGI argument **`p_elementlar uuid[] default null`**
  (har biri DROP + qayta CREATE — 42P13). Filtr: `exists (select 1 from entry_maydon em where em.entry_id = en.id and
  em.element_id = any(p_elementlar))` (`entry_maydon_element_idx` indeksi). Bo'sh massiv/null = filtr yo'q.
  🔴 Tanalar **`PROVODKA_KONVERT_FILTR.sql` dan** ko'chirilgan (`jurnal_v2_baza`/`jurnal_v2` ning eng oxirgi versiyasi
  o'sha yerda — IJROCHI emas; `jurnal_v2_count`/`jurnal_dash` esa IJROCHI dan). Probe: `jurnal_maydon_filtr_ok()`.
- **UI `jurnal-dev.html`**: «Xarajat turi» yonida **«Tag»** ko'p tanlovi (`#fldTag`/`#sselTag`) — tanlangan modda(lar)da
  `royxat` turidagi maydon bo'lsagina ko'rinadi (`refreshTagOpts`, `xarajat_maydonlar(p_modda)` ≤5 modda, `xmCache`).
  `.ssel` dvigateli `MULTI` xaritasi bilan umumlashtirildi (`xtur` → `moddaSel`, `tag` → `tagSel`) — `#sselXtur`
  xatti-harakati o'zgarmagan. `args().p_elementlar` (kesh kaliti uchun DOIM bor) → `argsV2` faqat `useMaydonF` bo'lsa
  yuboradi (`p_ijrochi`/`useIjr` naqshi). Modda tanlovi o'zgarsa tag ro'yxati qayta hisoblanadi va yo'q elementlar
  tanlovdan chiqadi (`tagPrune`). Tag filtri faol bo'lsa zinapoya (`ladOk`) chizilmaydi.
- **2-qadam `PROVODKA_JURNAL_SABAB.sql` (2026-09-15)** — Asilbek: «Tovar tannarxi tanlansa tag chiqmayapti». Tovar tannarxining
  taglari maxsus maydon EMAS — to'lov turi `entry.yuk_sabab_id` (Professional'dagi «To'lov turi»). To'rtala RPC ga OXIRGI
  argument **`p_sabablar integer[] default null`** (DROP + CREATE; tanalar `PROVODKA_JURNAL_MAYDON.sql` dan skript bilan,
  har almashtirish soni tekshirilib). Tag filtri endi **ikki xil tag BIRLASHMASI (YOKI)**: maxsus maydon elementi YOKI
  to'lov turi; `0` = sababsiz «📦 Tovar narxi» — faqat 9110/9110-1 Dt satri bor yozuvlar. 🔴 `jurnal_v2*` ning ENG OXIRGI
  versiyasi endi SHU faylda. Probe `jurnal_sabab_filtr_ok()`. Klient: `useSababF`, `ensureSababTags()` (`yuk_tannarx_sabab`),
  `isTanModda()`; tag qiymati `'s:<id>'` ko'rinishida `tagSel` ichida, `args()` uni `p_elementlar` (uuid) va `p_sabablar`
  (int) ga ajratadi.

### Excel jadvali IXTIYORIY (2026-09-15, `PROVODKA_EXCEL_IXTIYORIY.sql`, hodim-dev + hodim)

Asilbek: «Oziq-ovqat turida Excel majburiy bo'lib qolibdi — xohlasa izoh yozsin, xohlasa Excel yuklasin». 2026-09-09 dagi
«jadval MAJBURIY» qoidasi yumshatildi: `excel_jadval` moddada **izoh YOKI jadval** yetarli. `jdRequired()` =
`jadvalOk() && !jadval && !izoh`, xabar «Izoh yozing yoki Excel jadvalini yuklang», `#izoh` input'ida `jdReqUI` qayta
chiziladi. Ruxsat so'rash (Tab 2) va Pul so'rash yo'llarida izoh baribir majburiy (≥3) — u yerda Excel talabi olib
tashlandi (`rxJdUI` yorlig'i «(ixtiyoriy)»). Server: `ruxsat_yarat_v2` Excel sharti endi faqat izoh HAM, jadval HAM
bo'sh bo'lsa rad etadi (🔴 `ruxsat_yarat_v2` ning ENG OXIRGI versiyasi `PROVODKA_EXCEL_IXTIYORIY.sql` da).
Prod'ga chiqqan (`promote.sh hodim`, 2026-09-15).

### Excel ixtiyoriy — 2-urinish (2026-09-16, `PROVODKA_EXCEL_IXTIYORIY_2.sql`)

Asilbek yana: «Excel hali ham required». Tekshirildi — **klient aybdor emas**: `hodim-dev.html`, prod
`hodim.html` va jonli `pravodka.com/hodim.html` uchalasida ham `jdRequired()` = «izoh YOKI jadval»,
to'rtala saqlash yo'lida (`saveHodim`/`srvSave`/`rxSave`/`jdReqUI`). `professional-dev`/`sorovlar-dev`/
`jurnal-dev` da Excel qoidasi UMUMAN yo'q. Server qatlamida Excel talabi **yagona joyda** —
`ruxsat_yarat_v2(jsonb)`; eski tanasi (`PROVODKA_RUXSAT_TALAB.sql` 4-BO'LIM) izohdan qat'i nazar
«Bu xarajat uchun Excel jadvali shart» deb rad etadi. Ya'ni sabab: `PROVODKA_EXCEL_IXTIYORIY.sql`
**RUN qilinmagan** bo'lishi.
- 🔴 **Funksiya tanasini tashqaridan ko'rib bo'lmaydi** — anon kalit bilan `rpc/<fn>` faqat 401
  (bor) yoki 404 PGRST202 (yo'q) beradi. Shuning uchun `excel_ixtiyoriy_ok()` **probe** qo'shildi:
  uning MAVJUDLIGI = `PROVODKA_EXCEL_IXTIYORIY_2.sql` RUN qilingan; qiymati (authenticated) =
  `ruxsat_yarat_v2` tanasida yangi qoida bormi. Kelgusida shu chalkashlik takrorlanmasin.
- 🔴 Bo'sh `{}` bilan RPC probe qilish YARAMAYDI — mavjud funksiya ham 404 beradi (argument nomi
  mos kelmasa). To'g'ri argument nomi bilan yubor (`{"p_data":{}}`).
- `ruxsat_yarat_v2` ning ENG OXIRGI versiyasi endi `PROVODKA_EXCEL_IXTIYORIY_2.sql` da.

### Tovar tannarxida izoh — SERVER qorovuli (2026-09-15, `PROVODKA_TANNARX_IZOH.sql`)

Asilbek Professional'da Tovar tannarxi → to'lov turi tanlab izohsiz saqlay oldi. Sabablar: prod `professional.html` da
yangi modal yo'q edi; dev'da `#yukPickIzoh` ning inline `oninput="updateYukSaveBtn()"` i window'da bo'lmagan funksiyani
chaqirardi (tuzatildi: `window.updateYukSaveBtn=updateYukSaveBtn`). Klientga tayanib qolmaslik uchun
**`trg_tannarx_izoh_guard`** — `entry_line` BEFORE **INSERT**: foydalanuvchi (auth.uid() bor) 9110/9110-1 Dt satrini
yozayotganda `entry.description` bo'sh bo'lsa 22000 «Tovar tannarxi uchun izoh majburiy». service_role (Aros sinxroni)
o'tadi; UPDATE (yukka bog'lash 9110-1→9110) tekshirilmaydi — eski izohsiz yozuvlar ham bog'lanaveradi.

### «Yo'l harajati» + «Transport va yetkazib berish» birlashtirildi (2026-09-15, `PROVODKA_MODDA_BIRLASHTIR.sql`)

Asilbek: ikkalasi bitta narsa — Yo'l harajati yopiladi, provodkalari Transport'ga o'tadi, Transport «Yo'l harajati»
deb nomlanadi; rollar qayta ulanmasin. 🔴 Rol/limit/qorovul/maxsus maydon — HAMMASI moddani **UUID** bo'yicha taniydi
(`rbac_modda_ok`, `rbac_role_modda`, `standart_xarajat`, `xarajat_maydon_modda`), nom bo'yicha hech narsa yo'q —
shuning uchun SAQLANADIGAN qator Transport'niki (id/kod o'zgarmaydi, faqat nomi). Skript: moddalarni normallashtirilgan
NOM bo'yicha topadi (har biridan aynan bitta, aks holda to'xtaydi), to'siqlar (ovqat/ehson moddasi, bola hisob, ovqat
taqsimotli satr, bitta hodimda ikkala turga ochiq ruxsat so'rovi) — bo'lsa to'xtaydi; `entry_line` ko'chiriladi
(+`entry_history` izi, `provodka.notify_off`), rollar/filial limitlari — ikkalasi bo'lsa **limit yig'indisi**
(null=cheksiz yutadi), maxsus maydonlar birlashadi, ochiq `ruxsat_sorov` ko'chadi; eski modda **o'chirilmaydi** —
`is_active=false` + nomiga «(eski — birlashtirildi 2026-09-15)». Hammasi bitta `do` blokida (atomik), har o'zgarish
`modda_birlashtir_log` da (orqaga qaytarish shu yerdan), qayta RUN — «allaqachon bajarilgan». ⚠️ Shu oy sarfi
birlashgani uchun faqat bitta turga limit qo'yilgan rollar darhol limitga urilishi mumkin — DIAG 3-so'rovi ro'yxatlaydi.
Klient keshi: `hisobot.html` localStorage'dagi pin qilingan eski id 0 ko'rsatadi (qayta pin qilinadi).

### Sof aylanma kapital — kunlik 08:00 snapshot (2026-09-08, `ARX_PROVODKA_AYLANMA.md`, `PROVODKA_AYLANMA.sql`, faqat dev, RUN kutilmoqda)

«Butun biznesda qancha pul bor?» — har kuni 08:00 Toshkent bir marta hisoblanadi, tarixda qoladi, grafik. Sahifa
`aylanma-dev.html`, kalit **`aylanma`** (20-kalit: `perm_pages()` = `perms-dev.js` PAGES = `index-dev.html` CARDS =
`promote.sh` PAGES; admin-dev `PVS_PAGES` — Asilbek). **Pul harakati YO'Q** — registr (`aylanma_snapshot` + `aylanma_qator`).
Formula: A pul (🔴 GIBRID, DIAG bilan tasdiqlangan 2026-09-08: **markaziy** 5011/5012 (`filial_ref` null, Balans Sync tegmaydi) =
**PROVODKA DAFTARI** `v_kassa_card.jami` — Aros'da yo'q chiqimlar shu yerda (Asilbek); **filial** (`filial_ref` bor) = **AROS JONLI**
balans (n8n `Get Cachiers`+`Get Cachier Detail` → `payload.kassalar[]`, cash+click+payme+dollar×kurs) — daftar baribir Aros'ning
soatlik nusxasi (parent 0), lekin jo'natish/qabul oralig'ida (Transfer Sync Kt filial → keyingi Balans Sync +X) daftar 1 soatgacha
VAQTINCHA MANFIY (5213 −75 mln snapshot'da, DIAG'da +57 750) — Aros jonli shu transientni yo'q qiladi; Aros qatori kelmasa daftar
(`meta.manba='daftar'`). Drill-down chip: Aros naqd/click/payme + daftar + farq. Hodim xarajat kassalari YO'Q) + B yo'ldagi pul (`aros_transfer_yolda`
sent) + T1 tovar omborlarda + T5 brak (Metabase, TANNARX) + Y3a yo'ldagi yuklar (posted+on_way) + K3b/K4 ko'chirish
(on_way/created) + B6 ochiq buyurtmalar (created/send, SOTUV narxi) + Q2a bizdan qarzdor (`qarz` faol + `aros_qarzdor_sync`
summary `total_debt` **− Σ `aros_qarzdor.wallet_balance`** (faol) — Asilbek 2026-09-08: mijoz hamyonidagi pul bizga berilgan pul, umumiy
qarzdan ayiriladi; cashback ayirilmaydi; drill-down 3 qator: provodka / aros umumiy / aros_hamyon manfiy) − Q2b biz qarzdormiz (Qarz sahifasi formulasi: posted yuk narx×kurs − `yuk_tolangan_summa`, 365 kun). D (4010/6010
daftar) faqat ma'lumot. Kurs snapshot paytida muhrlanadi.
- **n8n `Aros Provodka - Aylanma Snapshot` (`o3BZP8uYatGkRu8b`, `N8N_AYLANMA_SNAPSHOT.js`)**, cron `0 3 * * *` UTC. Manbalar
  (0-bosqich sinov 2026-09-08): `products/warehouses/?module=warehouse` (68 ombor, `is_broken`/`broken_warehouse`);
  **Metabase public card `4f729857…` «materialreport total»** — hamma id bitta so'rovda (12 s), «Oxirgi summa» = qty ×
  `average_price` (kirim narxi USD) = tannarx, «Ombor» nomi bo'yicha juftlanadi; `v2/transfers?status=on_way|created` global;
  `orders/?status=created|send` (server filtri ishlaydi, 90 kun); `v3/product-incomes` 365 kun 4 sahifa (batch 2/1500ms).
  Aros ≈9 so'rov/kun. Kreditlar (Aros Basic Auth ×7 node, Supabase API service_role) — Asilbek.
- 🔴 Transfer `document_price` = `transfer_items[].price × qty` — TANNARX EMAS (52565: 35 000 vs buyurtma 25 000). v1 `price_uzs`,
  `tannarx_uzs` null; `METABASE_AYLANMA_TRANSFER.sql` — Asilbek Metabase'da karta ochsa n8n to'ldiradi, RPC `coalesce`.
  🔴 229/282 transfer buyurtma uchun tizim yasagan (`comment` «… N ID raqamli buyurtma …») → `order_id`; ochiq buyurtma bilan
  mos kelsa transfer `hisobga=false` (B6 sotuv narxida bir marta).
- **SQL**: `sync_aylanma_snapshot(p_data)` service_role ONLY — har bo'lim alohida exception; `manba.*='xato'` yoki kurs null →
  bo'lim null + `toliq=false` + `xatolar[]` (jimgina 0 YO'Q); Q2b kurs yo'q qator `meta.kurs_yoq` bilan saqlanadi. `rejim='cron'`
  kuniga bitta (upsert, `unique (sana) where rejim='cron'`), `'qolda'` har doim yangi qator. O'qish: `aylanma_kun(p_sana,p_id)`,
  `aylanma_trend(p_from,p_to)` (faqat cron, ≤400 kun), `aylanma_royxat(p_sana)`, `aylanma_qatorlar(p_id,p_bolim)`; ruxsat
  `aylanma_page_ok()` (admin OR `perm_has_page('aylanma')`), `{ok:false,kod:'ruxsat'}`. 🔴 Funksiya mavjudligi
  `_aylanma_fn_bor(nom, 'text[]')` = `oidvectortypes(proargtypes)` — `pg_get_function_identity_arguments` EMAS (u parametr
  nomini ham qaytaradi → har doim false bo'lardi, tester topdi). Kassa doirasi bu sahifada QO'LLANMAYDI — butun kompaniya raqami.
- 🔴 **TUZATISH 2026-09-09 (`PROVODKA_AYLANMA_FIX.sql`, RUN kutilmoqda):** `aylanma_kun` dagi `oldingi` va
  `aylanma_trend` FAQAT `rejim='cron'` qatorlarni olardi. Cron (n8n `o3BZP8uYatGkRu8b`) hali ishlamagan bo'lsa
  hamma snapshot `'qolda'` — natijada «kechagiga nisbatan — ma'lumot yo'q» **va grafik umuman chizilmasdi**
  (klient `pts.length<2`). Endi ikkalasi ham kun uchun BITTA qator oladi: **cron ustun, bo'lmasa o'sha kunning
  eng oxirgi `qolda` qatori** (`distinct on (sana)`) — cron yoqilgach ko'rinish o'zgarmaydi. Bu AYNI xato
  `aylanma_kun` ning joriy-kun shoxida 2026-09-08 da tuzatilgan edi, `oldingi`/`trend` e'tibordan chetda qolgan.
  Klientda: hero chipi endi taqqoslanayotgan **sanani va rejimni** yozadi («kecha» deb taxmin qilmaydi),
  trend bo'sh holati sababni tushuntiradi.
- 🔴 **Q2a TUZATILDI 2026-09-09 (`PROVODKA_AYLANMA_Q2A_FIX.sql`, RUN kutilmoqda)** — Asilbek: «qarzni noto'g'ri
  ko'rsatyapti, faqat hamyon balansni ko'rsatyaptimi deyman». **Aynan shunday edi.** Eski kod Aros qarzini FAQAT
  `summary->>'total_debt'` dan olardi va `coalesce(...,0)` bilan o'rardi; `summary` null / kalit yo'q /
  `aros_qarzdor_sync` da id=1 qatori yo'q bo'lsa qarz **jimgina 0** bo'lardi, hamyon esa `aros_qarzdor`
  JADVALIDAN olingani uchun **baribir ayirilardi** → `Q2a = provodka + 0 − hamyon`, ya'ni ekranda «minus hamyon».
  Bu PROVODKA_AYLANMA.sql ning O'Z qoidasini buzardi: *«manba yo'q → bo'lim null + `toliq=false` + `xatolar[]`;
  jimgina 0 YO'Q»*. Endi qarz va hamyon **AYNI manbadan**: `summary` bo'lsa `total_debt`+`total_wallet_balance`,
  bo'lmasa jadvaldan `sum(total_debt)`+`sum(wallet_balance)` (faol), ikkalasi ham yo'q bo'lsa **xato** (0 emas).
  Manba `meta.manba` ('summary'|'jadval') da qoladi. 🔴 Funksiya tanasi verbatim ko'chirilgan — **faqat Q2a bloki**
  o'zgargan (diff 9 hunk, hammasi Q2a oralig'ida). RUN'dan keyin ekrandagi raqam o'zgarishi uchun «Hisoblash»
  bosilishi (yoki cron ishlashi) SHART — eski snapshotlar qayta hisoblanmaydi.
- 🔴 **KUNIGA BITTA SNAPSHOT (2026-09-09, `PROVODKA_AYLANMA_BIR_KUN.sql`, RUN kutilmoqda)** — Asilbek: «n8n
  ishga tushirdim, 2 snapshot bo'p qoldi, faqat 1 ta kerak — eng oxirgi». Sabab: `sync_aylanma_snapshot`
  faqat `rejim='cron'` qatorini o'chirib qayta yozardi, `'qolda'` esa HAR DOIM yangi qator qo'shardi.
  Endi rejimdan qat'i nazar `delete from aylanma_snapshot where sana = v_sana` (cascade `aylanma_qator` ni
  ham oladi) + bir martalik tozalash (har kun uchun eng oxirgisi qoladi). ⚠️ Qo'lda hisob o'sha kunning
  cron qatorini ham almashtiradi — ONGLI (oxirgi hisob eng to'g'risi). 🔴 **Bu fayl `PROVODKA_AYLANMA_Q2A_FIX.sql`
  ni O'Z ICHIGA OLADI** (funksiya tanasi Q2a tuzatishi bilan) — ikkalasidan bittasini RUN qilsa yetadi.
- **O'zgarish tahlili (2026-09-09)** — «−9% deyapti, bu pul qaysi bo'limga ketdi?». Hero chipi endi TUGMA
  (`aylOzgToggle`) → `#ozgCard`: har bo'lim uchun oldingi/hozir/farq/farq %/**hissa** (SAK o'zgarishidagi
  ulushi, bar bilan), |hissa| bo'yicha saralangan. 🔴 Qo'shimcha so'rov YO'Q — `aylanma_kun` javobida
  `snapshot.bolimlar` ham, `oldingi.bolimlar` ham bor. 🔴 Ishora: SAK dan Q2b AYIRILADI, shuning uchun
  uning o'sishi SAK ni kamaytiradi — `ozgHissa()` Q2b uchun ishorani teskari oladi (jadvaldagi «Farq» esa
  bo'limning o'z xom harakati). Zinapoyada ham farq yoniga **foiz** qo'shildi va jami qatorda farq to'ldirildi.
- 🔴 **Kunlik hisobot «Bo'lishi kerak» KUMULYATIV (2026-10-08, `PROVODKA_AYLANMA_HISOBOT_3.sql`, RUN kutilmoqda)** — Asilbek:
  «bo'lishi kerak doimiy o'sib/kamayib ketaveradi, kechagi raznitsa ertaga unutilmasin». `kerak(kun)` = boshlang'ich kun boshidagi
  haqiqiy jami + Σ(boshlanish..kun)(foyda − xarajat); `raznitsa` = jami − kerak (yig'iladi); yangi `kun_farq` = raznitsa − kechagi
  raznitsa (shu kunning o'zida paydo bo'lgan farq); eski kunlik qiymat `kerak_kun`. Boshlang'ich: `aylanma_hisobot_boshlanish()`
  (provodka_config `aylanma_hisobot_boshlanish` admin override `aylanma_hisobot_boshlanish_set(date)`, bo'lmasa foyda JAMI + kun-boshi
  snapshot bor eng birinchi kun). Foyda yo'q kun 0 (`foyda_yoq`). UI: ustun tartibi Kun · Bo'lishi kerak · Jami · Raznitsa · Kunlik farq ·
  Foyda · Xarajat · Holat; izohda boshlang'ich sana. 🔴 `aylanma_hisobot` ning ENG OXIRGI versiyasi SHU faylda.
- **Sig'masliklar tuzatildi (2026-09-09):** `.wf-lbl` `flex:0 0 190px`+`nowrap` edi — «Ochiq buyurtmalar
  (sotuv narxida)» kesilardi, endi ikkinchi qatorga o'tadi; `.wf-delta` 96px da summa+foiz sig'masdi —
  endi ustma-ust (`<b>`/`<i>`); mobilda `.wf-delta` **`display:none`** edi (bo'lim o'zgarishi telefonda
  umuman ko'rinmasdi) — endi o'z qatorida; `.hero .v` qat'iy 46px edi — `clamp(26px,7.2vw,46px)`;
  `#ozgCard` jadvali 6 ustunli, `min-width:660px` bilan siljiydi.
- **UI**: hero (jami so'm/$ + kechaga farq chip + rejim/vaqt), banner `!toliq || xatolar.length`, sana ‹ › + royxat select,
  zinapoya 10 bo'lim (Q2b minus; null → «manba yo'q»; drill-down `aylanma_qatorlar` + Excel lazy), trend inline SVG 30/90/365.
  swr `kun:<sana|id>`, `trend:<kun>`. RPC yo'q → «SQL hali RUN qilinmagan», sahifa buzilmaydi. Nav: 17 dev faylda Ehson'dan keyin
  (`trending-up`), `hodim-dev`/`tannarx-dev` tegilmagan.

- 🔴 **MANBA: Metabase → Aros `profit-summary` API (2026-10-17, `AROS_API_PROFIT_SUMMARY.md`, `PROVODKA_AYLANMA_PROFIT_API.sql`,
  `N8N_AYLANMA_PROFIT_API.sh`, RUN/patch kutilmoqda).** Metabase «Profit report» 03.10 dan to'xtagan → 04.10 dan beri `aylanma_foyda` bo'sh edi.
  `GET api.aros.uz/api/admin/v2/report/profit-summary/?start_date&end_date[&warehouse_id]` (USD; `total_stock_value`/`total_broken_value` sanaga
  QARAMAYDI — joriy qoldiq). Workflow: har ombor + umumiy so'rov (kecha) → [1]/[5] + kecha foyda per filial; oldingi 4 kun JAMI; `BACKFILL_FROM`
  (`Foyda URL`) 03.10 dan to'ldiradi — bir marta ishlagach `N8N_AYLANMA_PROFIT_API.sh --backfill-off`. `manba.profit_api`, `manba='aros_api'`,
  `aylanma_foyda.warehouse_id`; filial nomi = Aros ombor nomi (Metabase nomidan farq qilishi mumkin; faqat `JAMI` hisobga kiradi). V1: ≈73 so'rov/kun (V2: 5).
  🔴 **`warehouse_id` prod'da ISHLAMAYDI (2026-10-17 tekshirildi)** — har ombor so'rovi umumiy javob qaytardi (V1 xatosi: tovar 33x, brak 35x, filial foydasi
  = umumiy nusxa). **SUMMARY-ONLY (V2, `N8N_AYLANMA_PROFIT_API_V2.sh`)**: [1]/[5] = umumiy `total_stock_value`/`total_broken_value` (sintetik «ombor» qatorlari
  id 0 / -1), foyda faqat JAMI, 5 so'rov/kun; to'g'ri parametr nomi Aros'dan so'ralgan (`--wh-param`). Tozalash: `PROVODKA_AYLANMA_PROFIT_API_TOZALASH.sql`.
  ✅ **2026-10-22: to'g'ri nom `warehouse`** (`…&warehouse=61`). Yoqish: `N8N_AYLANMA_PROFIT_API_V2.sh --wh-param warehouse` → Publish → qo'lda ishga
  tushirish (backfill bilan per-filial tarix 03.10 dan) → `--backfill-off` → Publish. Shundan keyin [1]/[5] per-ombor, foyda modali per-filial.
  `N8N_AYLANMA_SNAPSHOT.js` eskirgan (live'dan orqada).
- 🔴 **Per-ombor tovar yo'qolishi — TIMEOUT (2026-10-27, `N8N_AYLANMA_TOVAR_QISMAN.sh`, server'da ishga tushirish + Publish kutilmoqda).**
  `--wh-param warehouse` yoqilgach (17.10) per-ombor profit-summary so'rovlarining ~16 tasi Aros'da 60 s ichida javob bermadi (AxiosError
  timeout) → Build Payload «hammasi yoki hech biri» (`whBad.length === 0`) qoidasi bilan har kuni umumiy javobga qaytdi: [1] tovar faqat
  «Barcha omborlar (umumiy)» bitta qator, filial kesimi yo'q; muvaffaqiyatli 24 ombor yig'indisi umumiy bilan aynan teng edi. Skript: Get Profit
  WH/Foyda timeout 150 s + batch 2/1500ms; Build Payload QISMAN per-ombor (oddiy omborlar yig'indisi umumiyga ±1% mos bo'lsa saqlanadi,
  brak farqi sintetik «Brak (javobsiz omborlar, umumiy farq)» qatori id -1), javobsizlar ogohlantirishda. `--rollback`.
  **Aylanma «raznitsa» tahlili (27.10)**: SAK 15.7 mlrd (30.09) → −1.2 mlrd (27.10). Tovar JAMI o'zgarmagan (~29–31 mlrd). Asosiy
  sabablar: (1) Toshkent/Qashqadaryo kassadan 21–27.10 da 15.5 mlrd chiqqan, shundan 8.4 mlrd Dt «5669 G'iyos · USD» — hodim xarajat
  kassasi (5400 ostidagi 54xx, `kassa_turi='xarajat'`) A bo'limiga KIRMAYDI (formula qarori), G'iyos kassalarida ~17 mlrd (1.21M USD +
  1.6M CHY) turibdi; (2) Q2b «biz qarzdormiz» 29.8 → 41.3 mlrd (118 yangi yuk 11.7 mlrd, eski 168 yuk deyarli to'lanmagan — to'lovlar
  G'iyos orqali keyin). Filial Aros kassalari 03:00 da 0 — kassa kechqurun yopilib pul jo'natilgan (kassa_history_daily bilan mos), bu xato emas.
  Qaror kerak: hodim/xaridor (G'iyos) kassalarini SAK'ga qo'shish (yangi bo'lim yoki A ga) — Asilbek.
- 🔴 **H — HODIM KASSALARI SAK'GA QO'SHILDI + BACKFILL (2026-10-28, `PROVODKA_AYLANMA_HODIM_KASSA.sql`, RUN kutilmoqda).**
  Asilbek: «G'iyosni kassasini ham asosiy qilish kerak va barcha hodim kassalarni ham aylanmada ko'rsatishimiz kerak, keyin
  oldingi sanalarni ham to'g'irlash kerak». Qaror: **alohida bo'lim `H`** «Hodim kassalari (xaridor/hodim pullari)» (A ichiga
  emas — A ning markaziy+filial ma'nosi buzilmasin, zinapoyada alohida ko'rinsin), SAK = **A+H**+B+T1+T5+Y3a+K3b+K4+B6+Q2a−Q2b.
  Manba Supabase daftari — **n8n payload/patch KERAK EMAS**. `aylanma_hodim_kassa(p_sana, p_vaqt)`: 5400 (`kassa_turi='xarajat_guruh'`)
  konteynerining bevosita bolalari = hodim kassalari (45 ta, 2 nofaol), har biri REKURSIV avlodlari bilan (110 bola: USD/CHY/CNY/AED
  valyuta + naqd/click/payme tur hisoblari; nabira yo'q); `p_sana` null = jonli (`v_hisob_bal` semantikasi), berilsa tarixiy
  (`entry_date < sana` yoki `= sana and created_at <= hisoblangan_at`). `uzs` tarixiy kursdagi so'm (A daftar bilan bir xil), `usd` = USD
  bolalar fc; qator `ref` = accounts.id, `meta` {kod, subtitle, valyutalar{USD,CHY,…}, asosiy, nofaol, manfiy, bola_n}. `sync_aylanma_snapshot`
  tanasi PROFIT_API dan verbatim + 4 hunk ([H] bloki A dan keyin, alohida exception, manfiy → xatolar[]). **Backfill**
  `aylanma_hodim_kassa_backfill(p_from,p_to)` fayl oxirida bir marta chaqiriladi: har snapshot `bolimlar.H` (`manba='backfill'`),
  `jami_uzs` (eski H ayirilib — idempotent), `jami_usd`=jami/kurs, `aylanma_qator` faqat H qatorlari almashadi. Live tekshiruv (28.10):
  H jonli 17 586 mln (G'iyos 5415: 17 310 mln = 1 211 364 USD + 1 600 000 CHY + 2 mln UZS, `asosiy=true` ALLAQACHON); backfill'dan keyin
  SAK 28.10 −1 161 → ≈16 425 mln, 27.10 −259 → ≈17 332 mln, 30.09 16 268 → ≈18 513 mln; sentyabr 8–19 da hodim kassalarida 12–15 mlrd
  bo'lgan (SAK ≈23–29 mlrd), 20.09 da 0,6 mlrd ga tushgan — daftar hodisasi, tekshirilmagan. Kunlik hisobot: raznitsa H(kun)−H(boshlanish)
  ga siljiydi (Toshkent→hodim o'tkazmasi endi farq bermaydi); hodim kassasidan XARAJAT `kerak`ga faqat `asosiy` kassada kiradi
  (`aylanma_kun_xarajat`) — qolgan 43 kassa (~0,28 mlrd) emas. UI `aylanma-dev.html`: `BOLIM_ORDER` A→**H**→B, kalit umuman yo'q bo'lsa
  «hali hisoblanmagan» (null = «manba yo'q» qoladi), drill-down ostki satr `meta.kod · subtitle` (uuid emas), chiplar valyutalar/asosiy/nofaol,
  Excel/CSV ref ustunida kod. 🔴 `sync_aylanma_snapshot` ning ENG OXIRGI versiyasi endi SHU faylda.

### Yo'ldagi pul — transit REGISTRI (2026-09-06, `PROVODKA_YOLDA.sql`, faqat dev, RUN kutilmoqda)

Aros'da filial jo'natgan (`sent`) pul markaziy kassa «qabul qildi» bosguncha hech qayerda ko'rinmasdi.
Yechim — **pul harakati YO'Q, faqat registr**: `aros_transfer_yolda` (transfer_id PK, status
`sent|received|canceled|nomalum`, sender/receiver `accounts.id` — `aros_kassa_topish` bilan, `s_*` = sotuvchi
sanagan `items[].document.seller_*`, `c_*` = qabulda tasdiqlangan `items[].confirmed_*`, received'gacha null).
`entry` ga TEGILMAYDI — pul hamon `sync_transfer_balans` (Transfer Sync v2) bilan received'da yoziladi.
- **n8n** `Aros Provodka - Yolda Sync` (`xRARQu9MiZmQ1sAO`, har 5 daq, `N8N_YOLDA_SYNC.js` repo nusxasi):
  Aros PG `cachier_transfers` (status≠received HAMMASI + received 14 kun) → `sync_transfer_yolda(p_data)`
  (**service_role ONLY**, upsert; payloadda yo'q qolgan `sent` → `nomalum`; 🔴 bo'sh payload sweep QILMAYDI).
  HTTP node krediti (Supabase API, service_role) va Activate — Asilbek. Transfer Sync v2 ga tegilmagan.
- **RPC** `yolda_royxat()` → `{rows[…yo'lda], jami_uzs, soni, qabul[…48 soat, s_/c_/farq_uzs], synced_at}`,
  `yolda_farq(p_ids text[])` → jurnal uchun xom sonlar. Ruxsat `yolda_korish_ok(sender, receiver)`: admin YOKI
  (`kassa`/`jurnal` sahifasi VA kassa doirasi `perm_op_key`); ko'rolmaydigan tomon nomi «Boshqa kassa».
  🔴 `yolda_royxat` sahifa ruxsatini O'ZI ham tekshiradi (`v_rejim='yoq'`) — RLS'ga tayanmaydi.
- **UI**: `kassa-dev.html` — `#yolda` bo'limi (`renderYolda`, `.yl-*`: «🚚 Yo'ldagi pullar · N ta», har transfer
  yo'nalish + tur taqsimoti + «N soat oldin», >2 kun sariq/>5 kun qizil; yig'iq «Yaqinda qabul qilingan»
  sotuvchi/qabul/farq), kartada `🚚 Yo'lda: ±N` (`ylIdx`, `jami` ga QO'SHILMAYDI); `loadKassalar` Promise.all
  4-element, swr `yolda`; RPC yo'q → jim. `jurnal-dev.html` — `M_COLS`+`ext_ref`, `YOLDA_RE`
  `^aros_tr:(id):(cash|click|payme|dollar_usd)$` → `loadYolda()` → `izohCell` ostida `.j-yolda` kichik satr
  «Sotuvchi sanadi X · Kassa qabul qildi Y · Farq ±Z» (+ jo'natildi/qabul vaqti).
- 🔴 **Terminal turi qo'shildi** (2026-09-12, `PROVODKA_YOLDA_TERMINAL.sql`, RUN kutilmoqda) — pastdagi
  "AROS `items[]` SHAKLI O'ZGARDI" bandi bilan bir xil sabab: registrga `s_terminal`/`c_terminal`
  ustuni (`aros_transfer_yolda`), `sync_transfer_yolda`/`yolda_royxat`/`yolda_farq` imzosi saqlanib
  tanasi kengaytirildi, `YOLDA_RE` ga `terminal` qo'shildi (Transfer Sync v2 shu ext_ref suffiksini
  yozadi). `N8N_YOLDA_SYNC.js` ning `YOLDA_SQL`si endi `it`/`tur`/`agg` CTE naqshi bilan Aros'ning
  ikkala items[] shaklini ham o'qiydi (pastdagi bandga qara) va jimgina 0 YO'Q qoidasiga o'tdi.
- Keyingi bosqich (hali qilinmagan): tranzit HISOBI (sent → Dt transit / Kt filial; received → Dt markaziy /
  Kt transit) — `PROVODKA_TRANSFER.sql` sarlavhasida rejalashtirilgan, delta sync bilan o'zaro ta'siri bor.

### 🔴 AROS `items[]` SHAKLI O'ZGARDI — transfer sinxroni 5 kun jim turdi (2026-09-09)

**Hodisa.** Toshkent kassa hodimi «qo'limda pul ko'p, Provodkada kam» dedi. Tekshiruvda: 09-08 va 09-09 dagi
**19 ta transfer** (12 qabul qilingan + 7 yo'lda) summasi **0** bo'lib kelgan, hech biri yozilmagan.
Sabab — Aros adminka yangilanishi to'lov turlarini ko'chirgan:
```
ESKI:  items[].confirmed_cash | confirmed_click | confirmed_payme | confirmed_dollar
YANGI: items[].document.amounts[] = {label_code, currency, amount, confirmed_amount}
       label_code: cash_balance | click_balance | dollar_balance | terminal
       + items[].confirmed_total (tayyor jami)
```
`document.currency_rate` **o'zgarmagan** — shuning uchun sinxronda faqat kurs to'g'ri kelib turgan
(aynan shu ipdan ildiz topildi). 🔴 `payme` YO'Q, o'rniga **`terminal`**.

**Nega 5 kun sezilmadi.** `Transfer Sync v2` («Payload yasash») hamma-tur-0 bo'lgan transferni
`tashlandi[]` ga qo'yib **jimgina davom etardi**; `tashlandi` hech qayerga yozilmasdi. n8n har 5 daqiqada
«muvaffaqiyatli» ko'rinardi, `aros_transfer_dropped` da ham iz yo'q edi. **Saboq: pul yo'lida jimgina 0 —
taqiq. Manba tanilmasa XATO berilsin.**

- **n8n `Transfer Sync v2` (`iqtB5Jk2NHW2r82J`) YANGILANDI** (MCP orqali — kreditlar uzildi, Asilbek ulaydi):
  SQL **ikkala shaklni** ham o'qiydi (14 kunlik oynada ikkalasi bor); `terminal` alohida tur;
  **dollar kursi OG'IRLIKLI o'rtacha** (bitta transferda bir necha item, har birida o'z `currency_rate` i —
  1445 da 11850 va 11900; eski `max()` dollarni noto'g'ri baholardi); `nomalum_summa` ustuni.
  JS endi **xato beradi**: noma'lum `label_code` (summa>0) yoki oynadagi hamma transfer 0 bo'lsa.
  Yozuv: `N8N_TRANSFER_YANGI_SHAKL.md`.
- **`PROVODKA_TERMINAL_TUR.sql` (RUN kutilmoqda)** — `terminal_tur_toldir()` transferda qatnashadigan
  kassalarga «Terminal» tur bola-hisobini ochadi (idempotent; `PROVODKA_TURLAR_AVTO.sql` allaqachon
  `terminal` ni qo'llab-quvvatlaydi — yangi ustun/cheklov kerak emas); `aros_tur_hisob` ga
  `terminal|karta|plastik`; 🔴 **`sync_transfer_balans` turlarni QATTIQ ro'yxatdan o'qirdi**
  (`array['cash','click','payme','dollar_usd']`) — n8n `terminal` yuborsa ham jimgina yo'qolardi, endi bor.
- **Tiklash skripti KERAK EMAS:** `Transfer Sync v2` 14 kunlik oyna bilan ishlaydi va `ext_ref` bo'yicha
  takrorlanmaydi → SQL+kredit tayyor bo'lgach 19 ta transferni **o'zi yozadi**. Cutoff POL (2026-08-12)
  ularni to'smaydi. Avgustdagi eski backlog Asilbek tomonidan qo'lda tuzatilgan — tegilmaydi.
- **`Yolda Sync` (`xRARQu9MiZmQ1sAO`) tuzatildi** (2026-09-12, `PROVODKA_YOLDA_TERMINAL.sql` +
  `N8N_YOLDA_SYNC.js`, RUN/n8n update kutilmoqda) — `YOLDA_SQL` endi `it`/`tur`/`agg` CTE naqshi
  bilan ikkala shaklni ham o'qiydi va `terminal` turini qo'shadi (registrga `s_terminal`/`c_terminal`
  ustuni); Payload yasash node'i ham jimgina 0 YO'Q qoidasiga o'tdi (noma'lum `label_code` yoki
  oynadagi hamma `sent` transfer 0 bo'lsa xato). `kassa-dev.html` (`renderYolda`, `.yl-*`) va
  `jurnal-dev.html` (`YOLDA_RE`) terminal turini ko'rsatadi/qabul qiladi.
- ⚠️ `Auto Sync` (`7MSHrXnz9cGAFBTh`) **o'chirilgan** — eski v1 + filial balans; balans endi
  `Balans Sync` (`5TB7ekGcBlU5qVZ0`, faol) bilan ketadi. To'g'ri holat, tegilmasin.
- ⚠️ `Transfer Sync v2` jadvali `{field:'minutes'}` — `minutesInterval` YO'Q, ya'ni amalda **5 daqiqada**
  ishlaydi (nomi «Har 30 daqiqa»). Yangilashda ATAYLAB o'zgartirilmadi.

### Hodim ↔ Filial OVERRIDE (2026-10-04, `PROVODKA_HODIM_FILIAL_OVERRIDE.sql`, faqat dev, RUN kutilmoqda)

Asilbek: hodimlar Aros staff importi bo'yicha filialga tushadi — qo'lda almashtirish / butunlay olib tashlash /
bir nechta filial (multiselect) kerak; override HAMMA joyda amal qilsin; Staff Sync qayta import qilganda
override buzilmasin.
- **`hodim_filial_override(staff_id PK, filial_ids uuid[], izoh)`** — qator BOR = a'zolik AYNAN `filial_ids`
  (Aros ignor), **bo'sh massiv = FILIALSIZ**; qator YO'Q = eski qoida (Aros `branch_id`/`branches[]` +
  `staff_branch_map` + `staff_filial_qolda`). `aros_staff_sync()` bu jadvalga tegmaydi → qayta import xavfsiz.
  `staff_filial_qolda` (eski, faqat QO'SHIMCHA filial, bitta) saqlanadi — override bo'lmaganda hamon qo'shiladi.
- 🔴 **YAGONA predikat `hodim_filial_azo(staff_id, filial)`** (+ `hodim_filiallari(staff)` uuid[],
  `hodim_filial_aros(staff)` xom Aros, `hodim_filial_nomlar(staff)` matn). A'zolik shartini yangi funksiyaga
  inline YOZMA — shuni chaqir. Qayta e'lon qilinganlar (imzo bir xil): `hodim_filialda` (→ `filial_begona_userlar`,
  `filial_hodim_sarf`, `mening_filiallarim`, `limit_guard_entry_line`, `standart_holat` avtomat),
  `standart_filial_moddalar`, `standart_filial_limit_sarf` (tana SARF_3 dan verbatim, faqat predikat),
  `standart_hodim_limitlar` (STANDART_HODIM_FIX dan verbatim; `filial_nom` endi `hodim_filial_nomlar`).
  🔴 Bu uchta funksiyaning ENG OXIRGI versiyasi endi SHU faylda. Tegilmagan (ataylab): `standart_branch_takliflar`
  va `standart_filial_moddalar.branchlar.hodim_soni` — Aros BO'LIMI bo'yicha sanoq, filial a'zoligi emas.
- **Admin RPC** (`hodim_filial_page_ok()` = admin YOKI `perm_has_page('sozlama')`, `hodim_tg_page_ok` bilan bir xil):
  `hodim_filial_royxat()` → `{filiallar, hodimlar[{staff_id,nom,lavozim,aros[],override|null,joriy[]}]}`,
  `hodim_filial_set(staff, uuid[], izoh)` (bo'sh massiv = filialsiz; faol parent filial bo'lmasa `filial_notogri`),
  `hodim_filial_clear(staff)` → Aros holatiga qaytarish.
- **UI** `sozlama-dev.html` «Hodim → Filial» kartasi (`hf*`, `#htgCard` dan keyin, htg naqshi — RPC yo'q bo'lsa karta
  sababini yozadi, yashirinmaydi): qidiruv, filtr (Hammasi/Override/Filialsiz/Aros'da yo'q), modal multiselect.
- **hodim-dev ovqat ro'yxati**: `ovqat_mening_staff(p_filial_nom)` → int[] (kassa subtitle'idagi bo'lim nomi bo'yicha,
  override hisobga olinadi); RPC yo'q bo'lsa eski klient filtri (`ovqatIsMening`, faqat `branches[]`) qoladi.
  🔴 **_2 (2026-10-04)**: ro'yxat YOZUVCHINING O'Z filiallari bo'yicha (chaqiruvchi `aros_staff.user_id` ga bog'langan bo'lsa
  `hodim_filiallari` → `hodim_filial_azo`), nom yo'li faqat zaxira. **_3**: `ovqat_mening_staff_v2(p_filial_nom, p_kassa_id)` →
  `{ids, manba:'user'|'kassa'|'nom'|'yoq', sabab}` — klient bo'sh ro'yxat SABABINI yozadi (`ovqatBoshSabab`); user bog'lanmagan
  bo'lsa kassa nomi = `toliq_nom` (yagona moslik) orqali topadi. Fayoz sabog'i: login ↔ hodim bog'lanmagan edi (`user_id` null) —
  override hodimga tegishli, tizim «siz kimsiz»ni bilmasa ishlamaydi.
- **_4 (2026-10-04) — hodimni BUTUNLAY O'CHIRISH + login bog'lash UI'dan**: `hodim_filial_override.ochirilgan` (+at/izoh/by);
  `hodim_ochirilgan(staff)`, `hodim_ochirilganlar()` int[] (klient ro'yxatlari: hodim-dev ovqat, qarzdor-dev picker);
  `hodim_filial_azo`/`hodim_filiallari` o'chirilgan uchun false/'{}' → filialga bog'liq hamma ro'yxat avtomat; `standart_hodim_limitlar`
  (filialsiz rejim), `rbac_staff_royxat`, `ovqat_mening_staff` (nom yo'li) `and not hodim_ochirilgan(s.staff_id)` bilan qayta e'lon
  (eng oxirgi versiyalar SHU faylda). `hodim_filial_ochir(staff, bool, izoh)` — tiklashda override bo'sh va Aros'da filial bo'lsa qator
  o'chiriladi (Aros holatiga qaytadi). `hodim_filial_login_bogla(staff, user)` — `aros_staff.user_id` (ruxsat `hodim_filial_page_ok`,
  `rbac_staff_link_set` admin-only edi). `hodim_filial_royxat()` → `loginlar[]`, qatorda `login_id/login_ism/ochirilgan*`.
  `aros_staff`/`entry`/`entry_ovqat`/ehson tarixi TEGILMAYDI — faqat ro'yxatlardan yo'qoladi.

### «Kimdan» ro'yxatida kassa_scope='all' userlar (2026-10-06, `PROVODKA_SOROV_KIMDAN_ALL.sql`, RUN kutilmoqda)

Asilbek: «Barcha kassalar» berilgan user (Abror aka) «Kimdan» ro'yxatiga tushmasdi (eski qoida: 'all' → biriktirilgan kassa
yo'q). Endi 'all' = HAMMA UZS kassa unga tegishli (hodim 54xx xarajat kassalari emas): `sorov_kassa_of('all')` sukut = markaziy
eng kichik kod; `sorov_kimdan()` kassa_scope sharti yo'q (subtitle «Barcha kassalar»); `sorov_qaror_ctx` hisoblar = hamma UZS
kassa + tur-bolalari; `sorov_tasdiq` oila chegarasi 'all' uchun o'tkaziladi (perm_check_accounts qoladi). Admin (qatorsiz)
avvalgidek chiqmaydi. 🔴 To'rttala funksiyaning ENG OXIRGI versiyasi SHU faylda (avval PROVODKA_SOROVLAR.sql / SOROV_KASSA.sql).
DIAG_SOROV_KIMDAN.sql dagi «2) kassa_scope='list'» sharti ESKIRGAN.

### Aylanma Q2b = Qarz sahifasidagi «JAMI QARZ» (2026-11-20, `PROVODKA_BIZ_QARZ_YAGONA_20261120.sql` + `PROVODKA_Q2B_QARZ_SAHIFA_20261120.sql`, faqat dev)
Asilbek (qaror o'zgardi): «Qarz sahifasiga UMUMAN tegma; Aylanma Q2b Qarz sahifasidan o'qisin». **`qarzdor-dev.html` O'ZGARMAGAN** (n8n `aros-provodka-yuklar`, eng yangi 500, klient formulasi, brutto «JAMI QARZ»).
Q2b 71 mlrd vs Qarz 25,8 mlrd sababi: oyna (365 kun vs eng yangi 500), tarkib (yo'lda/yuk_qolda), ichki yetkazuvchilar. Endi:
- **`_biz_qarz_hisob_impl(p_yuklar, p_kurs_usd, p_opts)`** (ichki) — formula qarzdor-dev AYNAN: narx×kurs + `yuk_tannarx_jami` − `yuk_tolangan_fc`×kurs; posted + yo'lda + `yuk_qolda` (jadvaldan);
  yaroqsiz element o'tkaziladi (`otkazildi`); chegara `q <= lim`. opts: `top_n` (raw massivdan sana desc, id desc eng yangi N — status filtridan OLDIN), `eski_chegara`, `ichki_chiqar`.
- **`biz_qarz_qarz_sahifa(p_yuklar, p_kurs_usd default null)`** = Qarz sahifasi rejimi: top 500, eski chegara (UZS 1 so'm; valyutali min(max(1,1,5%),10$)), ichki CHIQARILMAYDI, brutto. **Aylanma Q2b shuni chaqiradi** (p_kurs_usd berilmaydi).
- `biz_qarz_hisob(jsonb, numeric)` — impl ga yo'naltirilgan (top_n yo'q, `yaxlitlash_chegara` bor bo'lsa ishlatiladi, ichki chiqariladi, `sof_uzs`). `yuk_ichki_yetkazuvchi` jadvali qoladi, Q2b da ishlatilmaydi.
- **`sync_aylanma_snapshot`** [Q2b]: `bolimlar.Q2b.uzs` = BRUTTO jami; `manba:'qarz_sahifa'`, `jami_uzs/avans_uzs/yolda_uzs/top_n`. Avans va «shundan ichki» qatorlari `hisobga=false` (faqat ma'lumot; avans uzs manfiy).
  ⚠️ Payload `yuklar` hamma statusni (jumladan on_way) bermasa yo'lda hujjatlar Q2b ga tushmaydi (Qarz sahifasida bor) — tekshirish: `bolimlar.Q2b.yolda_uzs` ≈ sahifadagi «shundan yo'lda».
- **`aylanma-dev.html`**: Q2b izohi «Qarz sahifasi JAMI QARZ bilan bir xil (eng yangi 500, brutto)», avans/ichki chiplari «ma'lumot», Excel «Hisobga» ustuni + Jami faqat hisobga kiradiganlardan.

### Yaxlitlash chegarasi — to'lovda 45,5 $ → 45 yoki 46 (2026-11-20, `PROVODKA_YAXLITLASH_20261120.sql` + `PROVODKA_YAXLITLASH_KASSA_VALYUTA_20261120.sql`, RUN ✅ 20.11, faqat dev)
Asilbek: qarz/yuk to'lovida kasr qoldiq (45,5 $) butun pul bilan yopilsin, chegaralar Sozlamalarda dinamik.
- **Jadval `yaxlitlash_chegara(valyuta pk, chegara)`** — default USD 1, EUR 1, AED 1, CHY 100 (CNY=CHY), UZS 10 000. RPC `yaxlitlash_chegara(text)` (yo'q valyuta → 0),
  `yaxlitlash_chegara_royxat()` (authenticated), `yaxlitlash_chegara_yoz(valyuta, chegara)` (faqat admin; NaN/0/manfiy/bo'sh valyuta rad; UZS ≤ 100 000, boshqa ≤ 1 000).
  `sozlama-dev.html` «Yaxlitlash chegarasi» kartasi (Tizim guruhi, admin).
- **Qoida `_yaxlit_mos(qoldi, tolov, chegara)`**: to'lov = qoldiqning chegara bo'yicha floor YOKI ceil qiymati bo'lsa (va qoldi o'zi shu emas) → to'liq yopiladi. 45,5 → 45/46 ✓, 47 ✗;
  5 $ → faqat 5 (4 ✗, qisman to'lov yopmaydi); 95 500 so'm → 90 000/100 000. Farq avto yozuv `_yaxlit_yoz` (ext_ref `yaxlit:<entry>`, `provodka.avto_kurs=1` bayrog'i, RBAC/bal_guard
  chetlab o'tadi): hisoblar **9021 «Yaxlitlash foydasi»** / **9451 «Yaxlitlash xarajati»**. Tomon: biz TO'LAYOTGANDA kam = foyda, ko'p = xarajat; biz QABUL qilayotganda teskari.
  Asl yozuv o'chirilsa/tiklansa avto yozuv (va `yuk_yopiq` 'yaxlitlash' qatori) ham (`trg_yaxlit_entry`).
- **Qayta e'lon (imzo bir xil):** `qarz_ob_tolov(jsonb)`, `qarz_tolov(uuid,uuid,numeric,date,text)`, `ehson_qarz_tolov(jsonb)`, `ehson_qarz_olish_qaytar(jsonb)` — javobda `yaxlitlandi:true, farq`.
  Yuk: **`yuk_yaxlitlash_yop(p_ext_ref)`** — Professional 9110 saqlashdan KEYIN fonda (`yukValyutaYoz(...).then(yukYaxlitYop)`, xizmat to'lovida emas; egalik/30 daqiqa):
  qoldiq ≤ chegara → `yuk_yopiq` (sabab `yaxlitlash`, kalit `yaxlit:<entry>:<yuk>`), ortiqcha → avto yozuv.
- 🔴 **KASSA valyutasi bo'yicha** (`…_KASSA_VALYUTA_…`, ENG OXIRGI `yuk_yaxlitlash_yop` shu faylda): hujjat so'mda (650 000), to'lov USD kassadan 54 $ — hujjat valyutasi chegarasi
  (10 000 so'm) bo'yicha 54 $ rad etilardi. Kassa valyutasi (yozuvning eng katta Kt satri hisobi, kursi credit/fc_amount) hujjatnikidan farq qilsa chegara va floor/ceil KASSA
  valyutasida (53,94 $ → 53 yoki 54 $). Klient: `professional-dev` `yukOrtiqLim` = `yukYaxlLimVal(to'lov birligi valyutasi)`; `qarz-oldi-berdi-dev`/`ehson-dev` `*YaxlOk`,
  `qarzdor-dev` TEGILMAGAN (Asilbek: Qarz sahifasiga tegilmasin).

## Avtomatik sinxron (n8n)

`Aros Provodka - Auto Sync` (`7MSHrXnz9cGAFBTh`), har 30 daqiqada:
1. Qabul qilingan transferlar → `Dt markaziy kassa / Kt filial kassa`.
   Summa = `items[].confirmed_total` yig'indisi (**reja emas** — `total_amount` ustuni rejani saqlaydi).
2. Filial balansi o'sgan bo'lsa → `Dt filial kassa / Kt savdo tushumi`.
   **Kamayish e'tiborsiz qoldiriladi** — u transfer bilan yoziladi, ikki marta tushmasin.

Boshqa workflowlar: `aros-filial-live` + `aros-currencies` (`lco21f7pUcKPpNVU`),
`aros-currency-rates` (`VDezk7eRnwktu2AX`), `aros-dollar-rate` (`7VyISbPe0ZJqIH0Z`),
`Aros Provodka - Staff Sync` (`gIPsXToNmSWFWF53`, soatlik — aros_staff/staff_branch_map).

🔴 **aros-staff API RATE-LIMIT saboqi (2026-08-31, "Andijon yo'qolishi"):** `api.staff.aros.uz`
~60 so'rov/daqiqadan keyin HAMMA so'rovga `{"detail":"Request was throttled"}` qaytaradi
(status xatoga o'xshamaydi, `neverError` bilan jimgina "bo'sh" natija bo'lib o'tib ketadi).
Staff Sync 150ms interval bilan urardi → 59-so'rovdan keyin detail/branch ma'lumoti yo'qolar,
faqat list'dagi primary filial qolar edi — primary'siz hodimlar (Andijon, Navoiy yordamchi
filiallar) `branches:[]` bilan saqlanib "hodim topilmadi" berardi ("33 hodimda 404" afsonasi
ham aslida shu). Tuzatish: interval 1100ms (~4 daq sinxron), retry 3x, Build Payload detail'ni
javobning O'Z `id`si bo'yicha juftlaydi va `throttled` hisoblagichini chiqaradi (0 bo'lmasa
yana sekinlatish kerak). Yangi so'rov qo'shganda shu limitni unutma.

## n8n bilan ishlash

- `update_workflow` **har doim** qo'lda ulangan kreditlarni uzadi. "Postgres account 3" o'zi qayta ulanadi,
  HTTP kreditlar (Aros Basic Auth, Supabase API) — yo'q. Update qilishdan oldin ogohlantir.
- Yangi endpoint = **alohida kichik workflow**. Katta ishlab turgan workflowlarni qayta qurma.
- `jsCode` ichida arrow function ishlatma — `function` sintaksisi.
- SDK: `workflow('id','Nom')`, `node({type, version, config:{name, parameters, position}})`, `.add(x).to(y)`.
  `.join()` kabi metodlar taqiqlangan — matnni to'g'ridan-to'g'ri yoz.

## Aros API tuzilishi (o'rganilgan)

- `billing/cachiers/` — ro'yxat. `warehouse` bor = filial, yo'q = markaziy kassa.
- `billing/cachiers/{id}/` — `balances[]`: `cash_balance`, `click_balance`, `payme_balance`, `dollar_balance`.
  **Balanslar filiallar uchun ham qaytadi** (Bugalter Sync ularni olmaydi, faqat kassalar uchun oladi).
- `currencies/` — faqat valyutalar lug'ati (`name`, `is_main`). **Kurs yo'q.**
- `currency-rates/` — kurslar: `base_currency.name`, `target_currency.name`, `rate`, `created_datetime`.
- n8n PG: `cachier_transfers` (`sender_title`, `receiver_title`, `receiver_id` **NULL**, `items` jsonb),
  `cachiers` (`title`, `warehouse_name`, `warehouse_id`, `is_kassa`, `responsible`).
  Vaqtlar naive, Toshkent vaqtida saqlanadi.

### Hodim → Telegram bog'lash (2026-09-12, `PROVODKA_HODIM_TELEGRAM.sql`, faqat dev, RUN kutilmoqda)

Hodim xarajat kassasida (5400 ostidagi 54xx, `kassa_turi='xarajat'`) harakat bo'lsa n8n «Aros
Provodka - Hodim Notify» hodimning o'ziga xabar yuborishi uchun `accounts.taskfix_user_id`
to'ldirilgan bo'lishi kerak (n8n `byKey[String(taskfix_user_id)]`, `users.id` matn shaklida).
Buni to'ldiradigan UI yo'q edi — masalan `xarajat_kassa_yarat` (kassa-dev "Kassa qo'shish")
ataylab bo'sh qoldiradi, bo'sh bo'lsa xabar faqat adminlarga ketadi.
- **`aros_tg_user`** — Aros PG `users` registri (n8n «Aros Provodka - Telegram User Sync», har
  soat, `N8N_TG_USER_SYNC.js` → `sync_aros_tg_user` service_role ONLY, rows≥50 bo'lsagina sweep).
  🔴 Maxfiy ustunlar (`password_hash`/`telegram_id`/`reset_*`) KO'CHIRILMAYDI — bog'lash `users.id`
  (matn) orqali, `telegram_id` kerak emas (n8n Hodim Notify o'zi topadi).
- **`hodim_tg_page_ok()`** — yagona ruxsat qoidasi (admin YOKI `perm_has_page('sozlama')`,
  `standart_page_ok()` naqshi). `hodim_tg_royxat()` / `hodim_tg_bogla()` / `hodim_tg_avto_bogla()`
  hammasi shundan. `sozlama-dev.html` «Hodim → Telegram» kartasi bu bilan **isAdmin'dan
  CHEKLANMAYDI** (boshqa admin-only kartalardan farqi) — sahifaning o'zi allaqachon shu qoidaga gate.
- **Taklif ball** (`hodim_tg_ball`, ICHKI) — 3 = kassa nomi va `users.ism` to'liq teng
  (norm+kirill↔lotin translit, `standart_norm`/`standart_translit` g'oyasi lekin ODAM ISMI uchun
  moslashtirilgan — **containment YO'Q**, standart_ball'dagi "bir-birining ichida = 3" qoidasi
  ism uchun xavfli), 2 = so'zlar to'plami teng (tartib farqi bilan). `aros_staff` ko'prigi
  (kassa nomi ↔ `aros_staff.toliq_nom` TO'LIQ teng bo'lsagina) orqali `worker_id`/telefon mos
  kelsa ball 2→3 ko'tariladi — hech qachon 0→ko'tarilmaydi ("unga tayanib qolma", CLAUDE.md
  ma'lumot manbai eslatmasi).
- **`hodim_tg_avto_bogla()`** — FAQAT ball=3 va yagona nomzod bo'lsa bog'laydi (bog'langan
  kassaga ustidan yozmaydi), ikki nomzod teng bo'lsa `chalkash[]` ga tushadi (`standart_
  branch_avto_bogla()` bilan bir xil naqsh — temp jadval yo'q, sof CTE).
- `entry`/`entry_line` ga tegilmagan — faqat `accounts.taskfix_user_id` yoziladi.

## Ish uslubi

- HTML tahrir qilganda **butun faylni qayta yozma** — kerakli joyini o'zgartir.
- `<script type="module">` ichida `onclick`dan chaqiriladigan funksiya **`window.`ga yozilishi shart** —
  modulda top-level funksiya global bo'lmaydi.
- `innerHTML` bilan qayta chizgandan keyin `icons()` (`lucide.createIcons()`) chaqir,
  aks holda `<i data-lucide>` ikonkalari yo'qoladi.
- Tuzilishni buzmaslik uchun: o'zgartirgandan keyin `<div>` balansini tekshir.
- **JS sintaksisini `node --check` bilan tekshir** (Node o'rnatilgan), brauzer/Edge bilan emas.
  Module skriptni ajratib ol va tekshir:
  ```sh
  sed -n '/<script type="module">/,/<\/script>/p' fayl.html | sed '1d;$d' > /tmp/x.mjs
  node --check /tmp/x.mjs
  ```
  **Diqqat:** bu `sed` faqat BIRINCHI `</script>` gacha o'qiydi — undan keyingi buzilgan qismni
  ko'rmaydi. Shuning uchun `</script>` sonini ham tekshir: **15 navigatsiyali dev faylda 5 ta**
  (`vendor/lucide` + `vendor/supabase` + `perms-dev.js` + `ai-widget-dev.js` + module),
  `ai-dev.html`/`hodim-dev.html` va prod fayllarda **4 ta**. Farq bo'lsa fayl buzilgan.
- **Skript bilan ommaviy tahrir qilganda `str.replace(re, string)` ISHLATMA — `replace(re, () => string)`
  ishlat.** String almashtirishda `$'` "moslikdan keyingi hamma narsa", `$&` "moslikning o'zi",
  `$1` guruh degani. Kodimizda `+' $':money(...)` bor — ya'ni `$'` — va u jimgina faylning butun
  qolgan qismini shablon o'rtasiga qistiradi. `node --check` buni sezmaydi (yuqoridagi sabab).
- Dizaynni bir faylda o'zgartirsang, qolgan 6 tasiga ham tushir (aks holda ular ajralib qoladi).
- SQL DDL'ni Asilbek o'zi RUN qiladi — SQL yozib ber, o'zing bajarma.
- 🔴 **SQL faylning `--` IZOHIDA ham dollar-qavs (`$` + `$` yonma-yon) YOZILMAYDI.**
  Supabase editori juftlikni sanayotganda izohni o'tkazib yubormaydi: izohdagi belgi
  soxta blok ochadi, keyingi `as $$` uni yopadi va funksiya **tanasi top-level SQL**
  bo'lib bajariladi → `ERROR: 42P01: relation "<plpgsql o'zgaruvchisi>" does not exist`.
  Xatodagi nom — ochiq oraliqdagi **birinchi `select … into X`** nishoni, ya'ni u
  faylning o'rtasidagi funksiyada chiqishi mumkin va sabab noto'g'ri joyda izlanadi.
  (2026-08-25: uch fayl bir vaqtda shundan yiqildi.) "Anonim `do` bloki" deb yoz.
  Qo'shimcha himoya: funksiya tanasiga **nomlangan teg** (`$fn$`) ishlat — u holda
  izohdagi belgi parityga ta'sir qilmaydi.
  Tekshiruv: har dollar-teg soni JUFT va funksiya soniga mos bo'lsin — izohlarni
  **hisobga olib** sana (to'g'ri lekser bilan sanasang muammoni ko'rmaysan).

### Yuk to'lovi VALYUTADA (2026-11-03, `PROVODKA_YUK_TOLOV_VALYUTA.sql`, faqat dev, RUN kutilmoqda)
Asilbek: «to'lov paytida to'liq to'landimi — bo'ldi, qaytib kursga cho'qmasin» (130-Do'kon #2969 441 USD 11 850 da to'liq to'langan,
sahifa 12 000 kursida $5.51 «qisman 99%» ko'rsatardi). `entry_yuk` + `summa_fc/kurs/valyuta`; `_yuk_kurs_sanada(cur,sana)` (currency_rate);
`yuk_tolangan_fc(p_rows [{id,valyuta}])` = yuk_tolangan_summa + `tolangan_fc` (yuk valyutasida; eski qatorlar to'lov kuni kursi bilan);
`entry_yuk_valyuta_yoz(ext_ref, rows)` — Professional 9110 saqlashdan keyin fonda (egalik/30 daqiqa/bir marta). qarzdor-dev + professional-dev:
`tolangan = tolangan_fc × joriy kurs`, valyutali hujjatda **1.5% gacha qoldiq = kurs farqi → yopiq**. `yuk_tolangan_summa` o'zgarmagan
(5 kunlik/jurnal/yuklar eski formula). Qarz sahifasi manbasi — n8n `aros-provodka-yuklar` (jonli Aros, eng yangi 500 hujjat; 19.05.2026 gacha
posted hujjat yo'q, lekin ~500 dan oshsa eskisi tushib qoladi — 2 sahifa kerak bo'ladi).

### 5 kunlik — «Kassa» ustuni (2026-11-03, `N8N_5KUNLIK_KASSA.sh`, faqat dev)
Savdo guruhida Fakt oldida **Kassa**: o'sha kuni YOPILGAN kassalar (Aros filial hujjatlari `plan_to_cachier`, kun = `stopped_at` sanasi), USD Fakt
kursi bilan (`kursFor`: muhrlangan kurs → `KURS_DAY`), badge `yopgan/kutilgan`, hover/klik popover (yopgan: summa+vaqt, yopmagan ro'yxati).
Manba — n8n `aros` bazasi, Aros'ga bormaydi: webhook **`aros-provodka-5kunlik-kassa`** (workflow `Prov5KunlikSavdo` ga 5 node nusxa: filial_documents
90 kun + kassa_history_daily `documents` jsonb; kutilgan = oxirgi 30 kunda yopgan kassirlar, is_kassa=false). Jadval hisobiga TA'SIR QILMAYDI.
🔴 `KASSA_MAP` sahifada allaqachon haqiqiy kassa qoldig'i — yangi ustun `YOP_KASSA_MAP/YOP_KASSA_DETAL`. Deploy: skript `bash -s` + Publish (Asilbek).
- **Reja ham Aros keshidan (2026-11-03, Asilbek):** `filial_plan_half` (yarim oylik filial rejasi, kundalik bot manbasi) Aks+Zap yig'indisi —
  shu kassa webhook javobida `reja:{"YYYY-MM":{yarim1_uzs,yarim2_uzs,filiallar}}` (`Get Reja` node, executeOnce). Sahifada `AROS_REJA`/`rejaOf(iso)`:
  kunlik = yarim oy rejasi / yarim oy kunlari (1–15 → 15, 16–oxiri → qolgani), USD kun kursi (`kursFor`) yoki `USD_NOW` (conv_baza_kurs).
  Bor bo'lsa `beshkunlik_reja` o'rniga ishlatiladi va Reja katagi tahrirlanmaydi (`.auto`, toast); yo'q oyda eski qo'lda reja.

### Sahifa qorovullari ROL (RBAC) ruxsatini ham ko'radi (2026-11-30, `PROVODKA_PAGE_OK_ROL_20261130.sql`, RUN ✅ 30.11)

Sherdil Saidov: So'rovlar ochiladi, lekin «Sorovlar sahifasi ruxsatingizda yoq» (42501). `my_perms()` (RBAC) sahifani
user_perms.allowed_pages ∪ rol amallari deb beradi; `sorov_page_ok`/`jurnal_page_ok`/`xm_page_ok`/`ehson_page_ok`/`qarz_ob_page_ok`
esa RBAC'dan oldin yozilgan — FAQAT user_perms.allowed_pages ni tekshirardi (perm_has_page ikkinchi qavatiga yetmasdan false).
Yechim: ichki `_page_ok_rol(uid,key)` (allowed_pages YOKI `rbac_my(uid)->amallar`; rbac_my yo'q bazada faqat allowed_pages), beshala
qorovul shunga o'tdi — imzo/grant/admin/anon qoidalari o'zgarmagan, `qarz_page_ok` (sorov_page_ok qobig'i) avtomat. 🔴 Yangi `*_page_ok`
yozilsa allowed_pages ni to'g'ridan o'qima — `_page_ok_rol` yoki `perm_has_page` ishlat. Lokal PG17 stub bilan sinalgan.
🔴 `PROVODKA_YUK_BOGLASH_QISMAN.sql` (28.10) va `PROVODKA_YUK_BOGLASH_BEKOR.sql` (14.09) 30.11 GACHA RUN QILINMAGAN EDI — 30.11 RUN ✅ (BEKOR → QISMAN → AVANS qayta). (30.11 tekshiruv: yuk_boglash_qisman/_yuk_tannarx_kalit/
yuk_boglash_koplik_qisman PGRST202), lekin `PROVODKA_YUK_AVANS_YETKAZUVCHI.sql` (RUN 07.11) `yuk_kutayotgan_v2` ga `qisman:true`
ni qattiq yozgan → yuklar sahifasi qisman bog'lashni «bor» deb RPC chaqiradi → «SQL RUN qilinmagan» xabari. RUN tartibi:
QISMAN.sql → so'ng AVANS_YETKAZUVCHI.sql QAYTA (QISMAN yuk_kutayotgan_v2 ni `yetkazuvchi`siz eski nusxa bilan bosadi).
