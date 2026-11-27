#!/usr/bin/env bash
# COMPOSITOR_OPENAI_KREDIT_20261127.sh — aros-compositor: OpenAI KREDIT TUGAGANINI aniq aytish + AI ishlamasa RASM YUBORMASLIK.
# Sabab (27.11.2026, KP58 @e8519): OpenAI 429 «You have no credits remaining. Add credits ... billing» qaytardi. Kod bu matnni
# bilmasdi (faqat Gemini «spending cap»/402 «depleted» tekshirilardi) → 3 marta qayta urindi, adminga «server/tarmoq, balans EMAS»
# deb YOLG'ON yozdi, keyin badge («Oddiy») shabloniga tushib 0 generatsiyali rasmni userga yubordi (Rasm tayyorlandi · $0.000).
# Tuzatish:
#   1) ai_full_design_openai: 429 «no credits»/«insufficient_quota»/«exceeded your current quota» yoki 402 → OpenAIBudgetExhausted
#      (GeminiBudgetExhausted avlodi — app.py handler o'zgarishsiz ushlaydi) → qayta urinish YO'Q, user+admin aniq xabar, HTTP 402.
#   2) AI hech qanday rasm bermasa (server/tarmoq) → AiRasmBermadi → badge shabloni YUBORILMAYDI, user «AI javob bermadi, qayta
#      yuboring» xabari, HTTP 503 (n8n Compose v2 error chiqishi → Send Error tugmalari). .env AI_FAIL_NO_IMAGE=0 eski holatni qaytaradi.
#   3) gemini_budget_handler: tur bo'yicha xabar (Gemini byudjet / OpenAI kredit / AI rasm bermadi); admin xabari bir turga 30 daqiqada
#      bir marta (kredit tugaganda har ishda chaqirmasin).
# Ishga tushirish (Asilbek, lokal mashinadan):
#   ssh root@37.27.15.184 'bash -s' < COMPOSITOR_OPENAI_KREDIT_20261127.sh
# Orqaga qaytarish:
#   ssh root@37.27.15.184 'bash -s' -- --rollback < COMPOSITOR_OPENAI_KREDIT_20261127.sh
set -euo pipefail
D=/var/www/n8n/aros-compositor
F=$D/create_v2.py
B=$D/create_v2.py.bak_20261127_openai_kredit
cd /var/www/n8n
if [ "${1:-}" = "--rollback" ]; then
  [ -f "$B" ] || { echo "zaxira yo'q: $B"; exit 1; }
  cp "$B" "$F" && echo "qaytarildi: $F"
  docker compose build aros-compositor && docker compose up -d aros-compositor
  exit 0
fi
if grep -q "OPENAI_KREDIT_20261127" "$F"; then echo "allaqachon patchlangan — faqat qayta quriladi"; else
  cp -n "$F" "$B" && echo "zaxira: $B"
  cat > /tmp/patch_openai_kredit.py <<'PY'
# create_v2.py ga 6 ta aniq almashtirish. Har anchor AYNAN 1 marta uchrashi shart, aks holda hech narsa yozilmaydi.
import sys, io, re
p = sys.argv[1]
s = io.open(p, encoding="utf-8").read()
R = []

# 1) .env bayrog'i
R.append((
'OPENAI_FALLBACK_GEMINI = os.getenv("OPENAI_FALLBACK_GEMINI", "0") == "1"',
'OPENAI_FALLBACK_GEMINI = os.getenv("OPENAI_FALLBACK_GEMINI", "0") == "1"\n'
'AI_FAIL_NO_IMAGE = os.getenv("AI_FAIL_NO_IMAGE", "1") == "1"   # OPENAI_KREDIT_20261127 (Asilbek): AI rasm bermasa badge/oddiy shablon YUBORILMAYDI',
))

# 2) istisno turlari
R.append((
'GEN_COST = {"gemini-1K"',
'class OpenAIBudgetExhausted(GeminiBudgetExhausted):\n'
'    """OPENAI_KREDIT_20261127: OpenAI 429 «You have no credits remaining» / insufficient_quota / 402 — kredit tugadi.\n'
'    GeminiBudgetExhausted AVLODI: app.py dagi add_exception_handler(GeminiBudgetExhausted, gemini_budget_handler) o\'zgarishsiz\n'
'    ushlaydi, xabar matni handler ichida tur bo\'yicha farqlanadi. Qayta urinish/zaxira YO\'Q."""\n'
'\n'
'\n'
'class AiRasmBermadi(GeminiBudgetExhausted):\n'
'    """OPENAI_KREDIT_20261127 (Asilbek: «openai ishlamagan payt rasm ham kelmasin»): AI hech qanday rasm bermasa\n'
'    (server/tarmoq, 3 urinish) badge («Oddiy») shabloni YUBORILMAYDI — userga aniq xabar, HTTP 503."""\n'
'\n'
'\n'
'GEN_COST = {"gemini-1K"',
))

# 3) OpenAI HTTP xatosi — kredit tugaganini ajratish
R.append((
'        if r.status_code != 200:\n'
'            print(f"[v2 design] HTTP {r.status_code}: {r.text[:300]}", flush=True)\n'
'            return None\n',
'        if r.status_code != 200:\n'
'            print(f"[v2 design] HTTP {r.status_code}: {r.text[:300]}", flush=True)\n'
'            # OPENAI_KREDIT_20261127: kredit tugagan — qayta urinish behuda, aniq xabar (avval «balans EMAS» deb yozilardi)\n'
'            _lt = r.text.lower()\n'
'            if r.status_code == 402 or (r.status_code == 429 and (\n'
'                    "no credits" in _lt or "insufficient_quota" in _lt or "exceeded your current quota" in _lt)):\n'
'                raise OpenAIBudgetExhausted(\' \'.join(r.text.split())[:200])\n'
'            return None\n',
))

# 4) ai_full_design_openai oxiridagi umumiy except kredit istisnosini yutmasin
R.append((
'    except Exception as e:  # noqa\n'
'        print("[v2 design] xato:", repr(e), flush=True)\n'
'        return None\n',
'    except GeminiBudgetExhausted:          # OPENAI_KREDIT_20261127: OpenAIBudgetExhausted yuqoriga\n'
'        raise\n'
'    except Exception as e:  # noqa\n'
'        print("[v2 design] xato:", repr(e), flush=True)\n'
'        return None\n',
))

# 5) badge shabloniga tushish o'rniga — rasm yuborilmaydi
R.append((
'            print("[v2 full] DIQQAT: AI hech qanday rasm qaytarmadi (har ikkala backend ham) "\n'
'                  "-> badge shabloniga tushildi", flush=True)\n',
'            if AI_FAIL_NO_IMAGE:\n'
'                # OPENAI_KREDIT_20261127 (Asilbek): AI ishlamagan payt «Oddiy» (badge) rasm KELMASIN — user aniq xabar oladi\n'
'                print("[v2 full] DIQQAT: AI hech qanday rasm qaytarmadi -> rasm YUBORILMAYDI (AI_FAIL_NO_IMAGE=1)", flush=True)\n'
'                raise AiRasmBermadi("AI hech qanday rasm qaytarmadi (3 urinish)")\n'
'            print("[v2 full] DIQQAT: AI hech qanday rasm qaytarmadi (har ikkala backend ham) "\n'
'                  "-> badge shabloniga tushildi", flush=True)\n',
))

# 6) handler — tur bo'yicha xabar + admin xabari 30 daqiqada bir marta
HANDLER_RE = r'async def gemini_budget_handler\(request, exc\):.*?return JSONResponse\(status_code=402, content=\{"ok": False, "error": "gemini_budget", "message": BUDGET_MSG_USER\}\)\n'
if len(re.findall(HANDLER_RE, s, re.S)) != 1:
    sys.exit("ANCHOR handler topilmadi (yoki 1 dan ko'p)")
NEW6 = (
'OPENAI_BUDGET_MSG_USER = ("💸 Rasm ishlanmadi: AI (OpenAI) hisobida kredit tugadi.\\n"\n'
'                          "Admin kreditni to\'ldirgach rasmni QAYTADAN yuboring (saqlanib qolmaydi).")\n'
'AI_NOIMG_MSG_USER = ("⚠️ Rasm ishlanmadi: AI serveri javob bermadi (3 urinish).\\n"\n'
'                     "Bu balans muammosi emas — 5-10 daqiqa kutib rasmni qaytadan yuboring.")\n'
'_budget_admin_last: dict = {}        # OPENAI_KREDIT_20261127: admin xabari tur bo\'yicha 30 daqiqada bir marta\n'
'\n'
'\n'
'async def gemini_budget_handler(request, exc):   # app.py da add_exception_handler bilan ulanadi\n'
'    # OPENAI_KREDIT_20261127: BITTA handler, uch tur — Gemini byudjet (402) / OpenAI kredit (402) / AI rasm bermadi (503).\n'
'    #    Rasm (badge/oddiy shablon) YUBORILMAYDI; n8n «Compose v2» xato chiqishi → «Send Error» (qayta yaratish tugmalari).\n'
'    ctx = _job_ctx.get() or {}\n'
'    chat = str(ctx.get("chat_id") or "").strip()\n'
'    _kim = f"Kim: {ctx.get(\'user\') or \'-\'} · Mahsulot: {ctx.get(\'name\') or \'-\'}"\n'
'    if isinstance(exc, AiRasmBermadi):\n'
'        kind, status, code, user_msg = "norasm", 503, "ai_no_image", AI_NOIMG_MSG_USER\n'
'        admin_msg = None if ctx.get("openai_notified") else (   # ai_full_design allaqachon adminga yozgan bo\'lsa takrorlamaymiz\n'
'            "⚠️ <b>AI rasm bermadi</b> — rasm YUBORILMADI (server/tarmoq).\\n" + _kim + "\\nHolat: https://status.openai.com")\n'
'    elif isinstance(exc, OpenAIBudgetExhausted):\n'
'        kind, status, code, user_msg = "openai", 402, "openai_budget", OPENAI_BUDGET_MSG_USER\n'
'        admin_msg = ("💸 <b>OpenAI krediti tugadi</b> — rasm ishlanmadi.\\n" + _kim +\n'
'                     "\\nTo\'ldirish: https://platform.openai.com/settings/organization/billing/\\n"\n'
'                     f"<code>{str(exc)[:160]}</code>")\n'
'    else:\n'
'        kind, status, code, user_msg = "gemini", 402, "gemini_budget", BUDGET_MSG_USER\n'
'        admin_msg = "💸 <b>Gemini byudjeti tugadi</b> — rasm ishlanmadi.\\n" + _kim + "\\nOshirish: https://ai.studio/spend"\n'
'    print(f"[v2 budget] {kind}: user={ctx.get(\'user\')} chat={chat} name={ctx.get(\'name\')}: {exc}", flush=True)\n'
'    if chat and TG_TOKEN:\n'
'        try:\n'
'            async with httpx.AsyncClient(timeout=20) as client:\n'
'                await client.post(f"https://api.telegram.org/bot{TG_TOKEN}/sendMessage",\n'
'                                  json={"chat_id": chat, "text": user_msg})\n'
'        except Exception as _e:  # noqa\n'
'            print("[v2 budget] userga xabar xato:", repr(_e), flush=True)\n'
'    if admin_msg and time.time() - _budget_admin_last.get(kind, 0) > 1800:\n'
'        _budget_admin_last[kind] = time.time()\n'
'        try:\n'
'            await notify_admin(admin_msg)\n'
'        except Exception as _e:  # noqa\n'
'            print("[v2 budget] admin xabar xato:", repr(_e), flush=True)\n'
'    return JSONResponse(status_code=status, content={"ok": False, "error": code, "message": user_msg})\n'
)

for old, new in R:
    n = s.count(old)
    if n != 1:
        sys.exit(f"ANCHOR {n} marta topildi (1 kerak): {old[:90]!r}")
for old, new in R:
    s = s.replace(old, new)
m = re.search(HANDLER_RE, s, re.S)     # almashtirishlardan KEYIN qidiriladi (offsetlar siljiydi)
s = s[:m.start()] + NEW6 + s[m.end():]
io.open(p, "w", encoding="utf-8").write(s)
print("patch OK:", p)
PY
  python3 -I /tmp/patch_openai_kredit.py "$F"
  python3 -m py_compile "$F" && echo "py_compile OK"
fi
grep -n "OPENAI_KREDIT_20261127" "$F" | head -4
docker compose build aros-compositor 2>&1 | tail -3
docker compose up -d aros-compositor
sleep 4
docker ps --filter name=aros-compositor --format '{{.Names}} {{.Status}}'
docker logs --since 20s aros-compositor 2>&1 | tail -5
echo "TAYYOR. Kredit tugagan holatda user «OpenAI hisobida kredit tugadi» xabarini oladi, rasm kelmaydi; admin xabari 30 daqiqada 1 marta."
