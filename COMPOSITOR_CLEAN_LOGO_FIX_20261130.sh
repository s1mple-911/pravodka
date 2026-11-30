#!/usr/bin/env bash
# COMPOSITOR_CLEAN_LOGO_FIX_20261130.sh — CLEAN_LOGO_20261120 patchining qimmat yon ta'sirini to'g'rilash.
# Sabab (Asilbek 30.11: «har rasm 3 generatsiya, 0.35 $ (oldin 0.22)»): 20.11 patchi fix_logo2 ning «cluster» natijasini ham
# brend deb olardi. «cluster» = chap-yuqoridagi istalgan keng matn bloki — CLEAN rejimda mahsulot nomi («Honor X8A») aynan shu
# joyda turadi → HAR ishda «brend chizilgan» deb 1-urinish qayta chizdirilardi (+$0.14, +40 s), 2-urinishda yana shu → foyda yo'q.
# 10 kunlik logda haqiqiy logo mosligi (logo=match, score ≥ 0.55) 0 marta, «cluster» har ishda.
# Tuzatish: CLEAN rejimda brend FAQAT logo=match (template mosligi) bo'lsa; cluster faqat logga yoziladi. Logo/shior baribir
# bosilmaydi (20.11 asosiy tuzatishi saqlanadi). Natija: 2 generatsiya ≈ $0.21–0.22, avvalgidek.
# Ishga tushirish: ssh root@37.27.15.184 'bash -s' < COMPOSITOR_CLEAN_LOGO_FIX_20261130.sh
# Orqaga:           ssh root@37.27.15.184 'bash -s' -- --rollback < COMPOSITOR_CLEAN_LOGO_FIX_20261130.sh
set -euo pipefail
D=/var/www/n8n/aros-compositor
F=$D/create_v2.py
B=$D/create_v2.py.bak_20261130_clean_logo_fix
cd /var/www/n8n
if [ "${1:-}" = "--rollback" ]; then
  [ -f "$B" ] || { echo "zaxira yo'q: $B"; exit 1; }
  cp "$B" "$F" && echo "qaytarildi: $F"
  docker compose build aros-compositor && docker compose up -d aros-compositor
  exit 0
fi
if grep -q "CLEAN_LOGO_FIX_20261130" "$F"; then echo "allaqachon patchlangan — faqat qayta quriladi"; else
  cp -n "$F" "$B" && echo "zaxira: $B"
  cat > /tmp/patch_clean_logo_fix.py <<'PY'
import sys, io
p = sys.argv[1]
s = io.open(p, encoding="utf-8").read()
OLD = '                    brand_found = finfo.get("logo") in ("match", "cluster")\n'
NEW = ('                    # CLEAN_LOGO_FIX_20261130: "cluster" = chap-yuqoridagi istalgan keng matn (CLEAN da mahsulot nomi shu yerda)\n'
       '                    #    -> har ishda yolg\'on brend, 1-urinish bekorga qayta chizilardi (+$0.14). Faqat template mosligi.\n'
       '                    brand_found = finfo.get("logo") == "match"\n'
       '                    if finfo.get("logo") == "cluster":\n'
       '                        print(f"[v2 clean] chap-yuqorida matn klasteri (score={finfo.get(\'score\')}) — brend emas, qayta chizilmaydi", flush=True)\n')
n = s.count(OLD)
if n != 1:
    sys.exit(f"ANCHOR {n} marta topildi (1 kerak)")
s = s.replace(OLD, NEW)
io.open(p, "w", encoding="utf-8").write(s)
print("patch OK:", p)
PY
  python3 -I /tmp/patch_clean_logo_fix.py "$F"
  python3 -m py_compile "$F" && echo "py_compile OK"
fi
grep -n "CLEAN_LOGO_FIX_20261130" "$F" | head -2
docker compose build aros-compositor 2>&1 | tail -2
docker compose up -d aros-compositor
sleep 4
docker ps --filter name=aros-compositor --format '{{.Names}} {{.Status}}'
echo "TAYYOR. Keyingi ishlarda '[v2] done ... 2 generatsiya \$0.2x' bo'lishi kerak."
