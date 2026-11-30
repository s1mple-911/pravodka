-- ============================================================================
--  PROVODKA_PAGE_OK_ROL_20261130.sql — 2026-11-30 — sahifa qorovullari ROL (RBAC) ruxsatini ham ko'rsin
--
--  HOLAT (Sherdil Saidov, So'rovlar sahifasi, 29.11): sahifa ochiladi (sidebar/dashboard ko'rsatadi), lekin
--  «So'rovlar yuklanmadi — Sorovlar sahifasi ruxsatingizda yoq» (sorov_royxat 42501).
--  SABAB: `my_perms()` (PROVODKA_RBAC.sql) sahifa ruxsatini UNION qiladi — user_perms.allowed_pages + rol amallari
--  (rbac_role_amal). Sherdilda «Moliya bo'limi» roli bor (sorovlar shu rolda), user_perms da esa 'sorovlar' yo'q.
--  `sorov_page_ok` / `jurnal_page_ok` / `xm_page_ok` / `ehson_page_ok` / `qarz_ob_page_ok` esa RBAC'dan OLDIN yozilgan —
--  FAQAT user_perms.allowed_pages ni tekshiradi (perm_has_page ikkinchi qavat, lekin unga yetmasdan false qaytadi).
--  Natija: klient sahifani ochadi, server rad etadi. 30.11 tekshiruvi: Sherdil (sorovlar), Sardor Baxodirov (jurnal),
--  Abror Aka (qarzdor — qarz_page_ok sorov_page_ok('qarzdor') qobig'i).
--
--  YECHIM: bitta ichki yordamchi `_page_ok_rol(uid, key)` = key ∈ user_perms.allowed_pages YOKI key ∈ rbac_my(uid)->amallar
--  (rbac_my yo'q bazada faqat allowed_pages). Beshta qorovul shu yordamchiga o'tadi; imzo/return/grant O'ZGARMAGAN,
--  admin va auth.uid() null qoidalari AYNAN saqlanadi, perm_has_page ikkinchi qavati ham qoladi. Additive, idempotent.
--  Asilbek RUN qiladi.
-- ============================================================================

-- ######## 1) Ichki yordamchi ########
create or replace function _page_ok_rol(p_uid uuid, p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  v_pages text[];
  v_rbac  jsonb;
begin
  if p_uid is null or p_key is null then return false; end if;
  select allowed_pages into v_pages from user_perms where user_id = p_uid;
  if found and p_key = any(coalesce(v_pages, '{}'::text[])) then return true; end if;
  -- Rol manbai (PROVODKA_RBAC.sql): rbac_my(uid) -> {amallar:[...]}. Funksiya yo'q bazada — faqat allowed_pages.
  if to_regprocedure('public.rbac_my(uuid)') is not null then
    execute 'select public.rbac_my($1)' into v_rbac using p_uid;
    if v_rbac is not null and (v_rbac -> 'amallar') ? p_key then return true; end if;
  end if;
  return false;
end $fn$;
revoke all on function _page_ok_rol(uuid, text) from public, anon, authenticated;
comment on function _page_ok_rol(uuid, text) is
  'ICHKI: sahifa kaliti user_perms.allowed_pages YOKI rol amallari (rbac_my) ichida bormi. my_perms() UNION qoidasi bilan bir xil. '
  'Faqat *_page_ok DEFINER funksiyalar ichidan.';

-- ######## 2) sorov_page_ok(text) — imzo/grant o'zgarmagan (qarz_page_ok ham shu orqali) ########
create or replace function sorov_page_ok(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  v_uid uuid;
  v_ok  boolean;
begin
  v_uid := auth.uid();
  if v_uid is null then return false; end if;
  if is_admin()     then return true;  end if;
  if not _page_ok_rol(v_uid, p_key) then return false; end if;      -- 2026-11-30: allowed_pages YOKI rol
  if to_regprocedure('public.perm_has_page(text)') is not null then
    execute 'select public.perm_has_page($1)' into v_ok using p_key;
    return coalesce(v_ok, false);
  end if;
  return true;
end $fn$;
revoke all on function sorov_page_ok(text) from public, anon, authenticated;
comment on function sorov_page_ok(text) is
  'ICHKI: sorovlar sahifasi qorovuli (fail-closed). allowed_pages YOKI rol (rbac) — PROVODKA_PAGE_OK_ROL_20261130.sql. Faqat DEFINER funksiyalar ichidan.';

-- ######## 3) jurnal_page_ok(text) ########
create or replace function jurnal_page_ok(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  v_uid uuid;
  v_ok  boolean;
begin
  v_uid := auth.uid();
  if v_uid is null then return false; end if;
  if is_admin()     then return true;  end if;
  if not _page_ok_rol(v_uid, p_key) then return false; end if;      -- 2026-11-30: allowed_pages YOKI rol
  if to_regprocedure('public.perm_has_page(text)') is not null then
    execute 'select public.perm_has_page($1)' into v_ok using p_key;
    return coalesce(v_ok, false);
  end if;
  return true;
end $fn$;
revoke all on function jurnal_page_ok(text) from public, anon, authenticated;
comment on function jurnal_page_ok(text) is
  'ICHKI: jurnal v2 RPClari uchun sahifa qorovuli (fail-closed). allowed_pages YOKI rol — PROVODKA_PAGE_OK_ROL_20261130.sql.';

-- ######## 4) xm_page_ok(text) ########
create or replace function xm_page_ok(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  v_uid uuid;
  v_ok  boolean;
begin
  v_uid := auth.uid();
  if v_uid is null then return false; end if;
  if is_admin()     then return true;  end if;
  if not _page_ok_rol(v_uid, p_key) then return false; end if;      -- 2026-11-30: allowed_pages YOKI rol
  if to_regprocedure('public.perm_has_page(text)') is not null then
    execute 'select public.perm_has_page($1)' into v_ok using p_key;
    return coalesce(v_ok, false);
  end if;
  return true;
end $fn$;
revoke all on function xm_page_ok(text) from public, anon, authenticated;
comment on function xm_page_ok(text) is
  'ICHKI: xarajat maydon RPClari uchun sahifa qorovuli (fail-closed). allowed_pages YOKI rol — PROVODKA_PAGE_OK_ROL_20261130.sql.';

-- ######## 5) ehson_page_ok() — _ehson_is_admin saqlanadi (storage policy'da ham ishlatiladi) ########
do $e$
begin
  if to_regprocedure('public._ehson_is_admin()') is null then
    raise notice 'ehson_page_ok o''tkazildi: PROVODKA_EHSON.sql RUN qilinmagan (_ehson_is_admin yo''q)';
    return;
  end if;
  execute $f$
    create or replace function ehson_page_ok()
    returns boolean
    language sql
    stable
    security definer
    set search_path = public
    as $fn$
      select _ehson_is_admin() or _page_ok_rol(auth.uid(), 'ehson');
    $fn$;
  $f$;
  execute 'revoke all on function ehson_page_ok() from public, anon';
  execute 'grant execute on function ehson_page_ok() to authenticated';
  execute $c$comment on function ehson_page_ok() is
    'RLS qorovuli: admin YOKI ehson sahifasi ruxsati (allowed_pages YOKI rol — PROVODKA_PAGE_OK_ROL_20261130.sql). auth.uid() null -> false.'$c$;
end $e$;

-- ######## 6) qarz_ob_page_ok() ########
create or replace function qarz_ob_page_ok()
returns boolean
language sql
stable
security definer
set search_path = public
as $fn$
  select coalesce(is_admin(), false) or _page_ok_rol(auth.uid(), 'qarz_ob');
$fn$;
revoke all on function qarz_ob_page_ok() from public, anon;
grant execute on function qarz_ob_page_ok() to authenticated;
comment on function qarz_ob_page_ok() is
  'RLS qorovuli: admin YOKI qarz_ob sahifasi ruxsati (allowed_pages YOKI rol — PROVODKA_PAGE_OK_ROL_20261130.sql). Fail-closed.';

-- ######## TEKSHIRUV ########
select 'sorov_page_ok'  as obyekt, case when pg_get_functiondef('public.sorov_page_ok(text)'::regprocedure)  like '%_page_ok_rol%' then '✅' else '❌' end as holat
union all select 'jurnal_page_ok', case when pg_get_functiondef('public.jurnal_page_ok(text)'::regprocedure) like '%_page_ok_rol%' then '✅' else '❌' end
union all select 'xm_page_ok',     case when pg_get_functiondef('public.xm_page_ok(text)'::regprocedure)     like '%_page_ok_rol%' then '✅' else '❌' end
union all select 'ehson_page_ok',  case when to_regprocedure('public.ehson_page_ok()') is not null and pg_get_functiondef('public.ehson_page_ok()'::regprocedure) like '%_page_ok_rol%' then '✅' else '⚠️ (ehson yoq)' end
union all select 'qarz_ob_page_ok',case when pg_get_functiondef('public.qarz_ob_page_ok()'::regprocedure) like '%_page_ok_rol%' then '✅' else '❌' end;
-- Rol orqali ruxsat olgan, user_perms da yo'q userlar (RUN dan keyin bu ro'yxat uchun sahifa ochiladi):
select p.full_name, a.amal
  from rbac_user_role u join rbac_role r on r.id = u.role_id and r.is_active
  join rbac_role_amal a on a.role_id = r.id
  join profiles p on p.id = u.user_id and p.role <> 'admin'
  left join user_perms up on up.user_id = u.user_id
 where a.amal in ('sorovlar','jurnal','ehson','qarz_ob','qarzdor')
   and not (a.amal = any(coalesce(up.allowed_pages, '{}'::text[])))
 order by 1, 2;
