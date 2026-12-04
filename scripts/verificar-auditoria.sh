#!/usr/bin/env bash
# Verifica en una URL base (local o de preview) los puntos de la auditoria
# de Fase 1-6 que un crawler sin JS puede comprobar en el HTML servido.
#
# Uso:
#   scripts/verificar-auditoria.sh [URL_BASE]
#
# Por defecto usa http://localhost:3000 (scripts/local-server.py).

set -u

BASE="${1:-http://localhost:3000}"
BASE="${BASE%/}"

PASS=0
FAIL=0

ok()   { echo "✓ $1"; PASS=$((PASS + 1)); }
bad()  { echo "✗ $1"; FAIL=$((FAIL + 1)); }

fetch() {
  curl -s -L "$BASE$1"
}

status() {
  curl -s -o /dev/null -w "%{http_code}" -L "$BASE$1"
}

echo "Comprobando $BASE"
echo "================================================"

HOME_HTML="$(fetch /)"
CONTACTO_HTML="$(fetch /contacto)"
SERVICIOS_HTML="$(fetch /servicios)"
COOKIES_HTML="$(fetch /politica-de-cookies)"
SITEMAP="$(fetch /sitemap.xml)"

# 1. GA4, Clarity, Meta Pixel y cookieconsent presentes en el HTML servido
#    (sin JS) de las 4 paginas clave.
check_strings_present() {
  local html="$1"
  local label="$2"
  local missing=""
  for needle in "G-1DEHH0QHZ5" "znem090iaj" "3716841085145067" "cookieconsent"; do
    if ! grep -q -- "$needle" <<<"$html"; then
      missing="$missing $needle"
    fi
  done
  if [ -z "$missing" ]; then
    ok "$label: GA4 + Clarity + Meta Pixel + cookieconsent presentes en el HTML"
  else
    bad "$label: faltan en el HTML:$missing"
  fi
}
check_strings_present "$HOME_HTML" "/"
check_strings_present "$CONTACTO_HTML" "/contacto"
check_strings_present "$SERVICIOS_HTML" "/servicios"
check_strings_present "$COOKIES_HTML" "/politica-de-cookies"

# 2. Boton de WhatsApp (wa.me) presente en las 4 paginas.
check_whatsapp() {
  local html="$1"
  local label="$2"
  if grep -q "https://wa.me/34693500740" <<<"$html"; then
    ok "$label: enlace wa.me presente"
  else
    bad "$label: no se encuentra el enlace wa.me"
  fi
}
check_whatsapp "$HOME_HTML" "/"
check_whatsapp "$CONTACTO_HTML" "/contacto"
check_whatsapp "$SERVICIOS_HTML" "/servicios"
check_whatsapp "$COOKIES_HTML" "/politica-de-cookies"

# 3. Ningun <nav> enlaza a "#contacto": todos usan /contacto real.
check_nav_link() {
  local html="$1"
  local label="$2"
  python3 -I -c "
import re, sys
html = sys.stdin.read()
nav = re.search(r'<nav[^>]*>.*?</nav>', html, re.S)
nav_html = nav.group(0) if nav else ''
if 'href=\"#contacto\"' in nav_html:
    sys.exit(1)
if 'href=\"/contacto\"' not in nav_html:
    sys.exit(2)
" <<<"$html"
  case $? in
    0) ok "$label: la navegación enlaza a /contacto real (sin #contacto)" ;;
    1) bad "$label: el <nav> todavía enlaza a #contacto" ;;
    *) bad "$label: el <nav> no tiene un enlace a /contacto" ;;
  esac
}
check_nav_link "$HOME_HTML" "/"
check_nav_link "$CONTACTO_HTML" "/contacto"
check_nav_link "$SERVICIOS_HTML" "/servicios"

# 4. /contacto: 200, exactamente un H1, tiene <form>, y telefono/email/horario.
CONTACTO_STATUS="$(status /contacto)"
if [ "$CONTACTO_STATUS" = "200" ]; then
  ok "/contacto responde 200"
else
  bad "/contacto responde $CONTACTO_STATUS (se esperaba 200)"
fi

CONTACTO_DETAIL="$(python3 -I -c "
import re, sys
html = sys.stdin.read()
h1 = len(re.findall(r'<h1[ >]', html))
has_form = '<form' in html
has_tel = 'tel:+34' in html or 'tel:34' in html
has_mail = 'mailto:' in html
has_hours = ('09:00' in html or '9:00' in html) and ('17:00' in html)
ok = h1 == 1 and has_form and has_tel and has_mail and has_hours
print(f'h1={h1} form={has_form} tel={has_tel} mail={has_mail} horario={has_hours}')
sys.exit(0 if ok else 1)
" <<<"$CONTACTO_HTML")"
if [ "$?" = "0" ]; then
  ok "/contacto tiene un único H1, formulario, teléfono/email y horario ($CONTACTO_DETAIL)"
else
  bad "/contacto no cumple único H1 + form + tel + email + horario ($CONTACTO_DETAIL)"
fi

# 5. /contacto esta listada en sitemap.xml
if grep -q "archonconsultancies.com/contacto<" <<<"$SITEMAP"; then
  ok "/contacto está en sitemap.xml"
else
  bad "/contacto no está en sitemap.xml"
fi

# 6. /politica-de-cookies: 200 y en sitemap.xml
COOKIES_STATUS="$(status /politica-de-cookies)"
if [ "$COOKIES_STATUS" = "200" ]; then
  ok "/politica-de-cookies responde 200"
else
  bad "/politica-de-cookies responde $COOKIES_STATUS (se esperaba 200)"
fi
if grep -q "archonconsultancies.com/politica-de-cookies<" <<<"$SITEMAP"; then
  ok "/politica-de-cookies está en sitemap.xml"
else
  bad "/politica-de-cookies no está en sitemap.xml"
fi

# 7. Longitud de title y meta description de cada pagina (informativo + check
#    de rango: title 30-65, description 70-160).
check_lengths() {
  local html="$1"
  local label="$2"
  python3 -I -c "
import re, sys
html = sys.stdin.read()
t = re.search(r'<title>(.*?)</title>', html, re.S)
d = re.search(r'<meta name=\"description\" content=\"(.*?)\">', html, re.S)
title = t.group(1).strip() if t else ''
desc = d.group(1).strip() if d else ''
tlen, dlen = len(title), len(desc)
print(f'{tlen}|{dlen}')
ok = 30 <= tlen <= 65 and 70 <= dlen <= 160
sys.exit(0 if ok else 1)
" <<<"$html" > /tmp/_lens.$$ 2>/dev/null
  local rc=$?
  local lens
  lens="$(cat /tmp/_lens.$$ 2>/dev/null)"
  rm -f /tmp/_lens.$$
  local tlen="${lens%%|*}"
  local dlen="${lens##*|}"
  if [ "$rc" = "0" ]; then
    ok "$label: title=$tlen caracteres, description=$dlen caracteres (dentro de rango)"
  else
    bad "$label: title=$tlen caracteres, description=$dlen caracteres (fuera de 30-65 / 70-160)"
  fi
}
check_lengths "$HOME_HTML" "/"
check_lengths "$CONTACTO_HTML" "/contacto"
check_lengths "$SERVICIOS_HTML" "/servicios"
check_lengths "$COOKIES_HTML" "/politica-de-cookies"

# 8. Cada pagina: un unico H1 y ningun <img> sin alt.
check_h1_alt() {
  local html="$1"
  local label="$2"
  python3 -I -c "
import re, sys
html = sys.stdin.read()
h1 = len(re.findall(r'<h1[ >]', html))
imgs = re.findall(r'<img\b[^>]*>', html)
no_alt = [i for i in imgs if not re.search(r'\balt=\"', i)]
print(f'{h1}|{len(no_alt)}')
sys.exit(0 if h1 == 1 and not no_alt else 1)
" <<<"$html" > /tmp/_h1a.$$ 2>/dev/null
  local rc=$?
  local vals
  vals="$(cat /tmp/_h1a.$$ 2>/dev/null)"
  rm -f /tmp/_h1a.$$
  local h1="${vals%%|*}"
  local noalt="${vals##*|}"
  if [ "$rc" = "0" ]; then
    ok "$label: un único H1 y todas las imágenes tienen alt"
  else
    bad "$label: H1=$h1 (se espera 1), imágenes sin alt=$noalt"
  fi
}
check_h1_alt "$HOME_HTML" "/"
check_h1_alt "$CONTACTO_HTML" "/contacto"
check_h1_alt "$SERVICIOS_HTML" "/servicios"
check_h1_alt "$COOKIES_HTML" "/politica-de-cookies"

# 9. Ningun <script src="..."> de analitica/marketing (GA4, Clarity, Meta
#    Pixel) sin type="text/plain": la libreria de consentimiento en si
#    (cdn.jsdelivr.net/.../cookieconsent) SI debe cargar normal, porque es
#    la que pide el consentimiento, no un rastreador.
check_no_live_third_party_script() {
  local html="$1"
  local label="$2"
  python3 -I -c "
import re, sys
html = sys.stdin.read()
trackers = ('googletagmanager.com', 'clarity.ms', 'connect.facebook.net')
bad = []
for tag in re.findall(r'<script\b[^>]*\bsrc=\"https://[^\"]+\"[^>]*>', html):
    if any(t in tag for t in trackers) and 'type=\"text/plain\"' not in tag:
        bad.append(tag[:90])
print(len(bad))
for b in bad:
    print('   ', b)
sys.exit(0 if not bad else 1)
" <<<"$html" > /tmp/_tp.$$ 2>/dev/null
  local rc=$?
  local n
  n="$(head -1 /tmp/_tp.$$ 2>/dev/null)"
  if [ "$rc" = "0" ]; then
    ok "$label: GA4/Clarity/Meta Pixel no se ejecutan sin consentimiento"
  else
    bad "$label: hay $n script(s) de analítica/marketing cargando sin type=\"text/plain\""
    tail -n +2 /tmp/_tp.$$
  fi
  rm -f /tmp/_tp.$$
}
check_no_live_third_party_script "$HOME_HTML" "/"
check_no_live_third_party_script "$CONTACTO_HTML" "/contacto"
check_no_live_third_party_script "$SERVICIOS_HTML" "/servicios"
check_no_live_third_party_script "$COOKIES_HTML" "/politica-de-cookies"

python3 -I -c "
import json, re, sys
html = sys.stdin.read()
blocks = re.findall(r'<script type=\"application/ld\+json\">(.*?)</script>', html, re.S)
found_hours = False
parsed_ok = False
for b in blocks:
    try:
        data = json.loads(b)
    except Exception:
        continue
    parsed_ok = True
    if 'openingHoursSpecification' in json.dumps(data):
        found_hours = True
sys.exit(0 if parsed_ok and found_hours else 1)
" <<<"$HOME_HTML"
if [ "$?" = "0" ]; then
  ok "/: el JSON-LD es válido e incluye openingHoursSpecification"
else
  bad "/: el JSON-LD no es válido o no incluye openingHoursSpecification"
fi

echo "================================================"
echo "Total: $PASS OK / $FAIL fallos"
[ "$FAIL" = "0" ]
