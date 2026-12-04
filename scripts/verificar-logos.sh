#!/usr/bin/env bash
# Verifica, en una URL base (local o de preview), la migracion de logos v2:
#   1. Ninguna pagina publica referencia ya los ficheros de logo antiguos.
#   2. Todas las rutas /assets/brand/v2/... usadas en el sitio resuelven (200).
#   3. Toda pagina publica expone favicon.ico + apple-touch-icon + manifest
#      del kit v2.
#   4. El JSON-LD de cada pagina es valido y, si declara "logo", apunta a
#      archon-logo-vertical-oscuro.png.
#
# hiram-acacia-777.html y assets/archive-777 quedan fuera a proposito: el
# brief pide no tocarlos, así que tampoco se auditan aqui.
#
# Uso:
#   scripts/verificar-logos.sh [URL_BASE]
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

# Descubre las paginas publicas a partir de los .html del repo (mapeo
# cleanUrls de Vercel), excluyendo la camara oculta protegida.
PAGES_FILE="$(mktemp)"
find . -name "*.html" \
  | sed 's|^\./||' \
  | grep -v '^hiram-acacia-777\.html$' \
  | sed -E 's/^index\.html$/__ROOT__/; s/\.html$//' \
  | sed 's/^__ROOT__$//' \
  | sed 's/^/\//' \
  | sort > "$PAGES_FILE"

PAGE_COUNT="$(wc -l < "$PAGES_FILE" | tr -d ' ')"
echo "Paginas a comprobar: $PAGE_COUNT"
echo

OLD_LOGO_PATTERNS=(
  "logo-ac-star.png" "logo-ac-star.webp"
  "logo-ac-star-white.png" "logo-ac-star-white.webp"
  "archon-ac-outline-gold.png" "archon-ac-outline-gold.webp"
  "archon-ac-solid-gold.png" "archon-ac-solid-gold.webp"
  "ac-33-logo.png" "archon-symbol.png"
  "archon-wordmark.jpg" "archon-wordmark.png"
  "isotipo-arch-star.png"
  "logo-arch-archon.png" "logo-arch-full.png" "logo-arch-outline-star.png"
  "recurso19.png" "recurso6.png"
  "favicon-192.png"
)

ASSET_PATHS_FILE="$(mktemp)"

while IFS= read -r page; do
  html="$(fetch "$page")"
  label="$page"
  [ -z "$label" ] && label="/"

  # 1. Sin referencias a logos antiguos.
  found_old=""
  for pat in "${OLD_LOGO_PATTERNS[@]}"; do
    if grep -qF "$pat" <<<"$html"; then
      found_old="$found_old $pat"
    fi
  done
  if [ -z "$found_old" ]; then
    ok "$label: sin referencias a logos antiguos"
  else
    bad "$label: referencia(s) a logo antiguo:$found_old"
  fi

  # 2. favicon.ico + apple-touch-icon + manifest del kit v2.
  python3 -I -c "
import re, sys
html = sys.stdin.read()
has_ico = bool(re.search(r'<link rel=\"icon\" href=\"[^\"]*favicon\.ico\"', html))
has_apple = 'brand/v2/favicon/apple-touch-icon.png' in html
has_manifest = 'brand/v2/favicon/site.webmanifest' in html
sys.exit(0 if has_ico and has_apple and has_manifest else 1)
" <<<"$html"
  if [ "$?" = "0" ]; then
    ok "$label: favicon.ico + apple-touch-icon + manifest (kit v2) presentes"
  else
    bad "$label: falta favicon.ico, apple-touch-icon o manifest del kit v2"
  fi

  # 3. JSON-LD valido; si declara "logo", debe ser vertical-oscuro.
  json_result="$(python3 -I -c "
import json, re, sys
html = sys.stdin.read()
blocks = re.findall(r'<script type=\"application/ld\+json\">(.*?)</script>', html, re.S)
if not blocks:
    print('sin-json-ld')
    sys.exit(0)
ok_logo = True
any_logo = False
for b in blocks:
    try:
        json.loads(b)
    except Exception as e:
        print('json-invalido:' + str(e)[:60])
        sys.exit(1)
    for m in re.finditer(r'\"logo\"\s*:\s*(\{[^}]*\}|\"[^\"]*\")', b):
        any_logo = True
        if 'archon-logo-vertical-oscuro.png' not in m.group(1):
            ok_logo = False
print('logo-ok' if (not any_logo or ok_logo) else 'logo-incorrecto')
sys.exit(0 if (not any_logo or ok_logo) else 1)
" <<<"$html")"
  case "$json_result" in
    sin-json-ld) ok "$label: sin JSON-LD en la pagina (no aplica)" ;;
    logo-ok) ok "$label: JSON-LD valido y \"logo\" -> archon-logo-vertical-oscuro.png" ;;
    logo-incorrecto) bad "$label: JSON-LD valido pero \"logo\" no apunta a vertical-oscuro" ;;
    json-invalido:*) bad "$label: JSON-LD invalido (${json_result#json-invalido:})" ;;
    *) bad "$label: no se pudo evaluar el JSON-LD ($json_result)" ;;
  esac

  # Recolecta rutas /assets/brand/v2/... para comprobarlas una sola vez.
  grep -oE '/assets/brand/v2/[A-Za-z0-9_./-]+' <<<"$html" >> "$ASSET_PATHS_FILE"
done < "$PAGES_FILE"

sort -u "$ASSET_PATHS_FILE" -o "$ASSET_PATHS_FILE"
ASSET_COUNT="$(wc -l < "$ASSET_PATHS_FILE" | tr -d ' ')"
echo
echo "Rutas /assets/brand/v2/... distintas referenciadas: $ASSET_COUNT"
while IFS= read -r p; do
  [ -z "$p" ] && continue
  code="$(status "$p")"
  if [ "$code" = "200" ]; then
    ok "asset $p -> 200"
  else
    bad "asset $p -> $code (se esperaba 200)"
  fi
done < "$ASSET_PATHS_FILE"
rm -f "$PAGES_FILE" "$ASSET_PATHS_FILE"

echo
echo "================================================"
echo "Total: $PASS OK / $FAIL fallos"
[ "$FAIL" = "0" ]
