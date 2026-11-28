#!/usr/bin/env bash
# Checks the live site after a deploy: page and metadata, security headers, redirects, the 404 page,
# cache rules and the API's CORS. Exits non-zero on the first failure.
set -euo pipefail

URL=${1:-https://frio.composytex.com}
API=${VITE_API_URL:-https://1n413k7xr4.execute-api.us-east-1.amazonaws.com}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

fail() { echo "FAIL: $*" >&2; exit 1; }
ok() { echo "ok:   $*"; }
# fetch <path> <name>: body to $tmp/<name>, headers to $tmp/<name>.h, prints the status code
fetch() { curl -sS -o "$tmp/$2" -D "$tmp/$2.h" -w '%{http_code}' "$URL$1"; }
header() { grep -i "^$2:" "$tmp/$1.h" | head -1 | cut -d' ' -f2- | tr -d '\r'; }

[[ $(fetch / home) == 200 ]] || fail "/ is not 200"
grep -q '<html lang="es-MX"' "$tmp/home" || fail "/ has no lang=es-MX"
grep -q 'Cadena fría reutilizable, <span>de ida y vuelta.</span>' "$tmp/home" || fail "/ is not the prerendered landing"
ok "home page prerendered (200)"

[[ $(header home strict-transport-security) == *max-age=63072000* ]] || fail "missing HSTS"
csp=$(header home content-security-policy)
[[ $csp == *"default-src 'none'"* && $csp == *"connect-src 'self' $API"* ]] || fail "unexpected CSP: $csp"
[[ $(header home x-content-type-options) == nosniff ]] || fail "missing nosniff"
[[ $(header home cache-control) == no-cache ]] || fail "index.html must be no-cache"
ok "security headers and HTML cache"

redirect=$(curl -sS -o /dev/null -w '%{http_code} %{redirect_url}' "http://${URL#https://}/")
[[ $redirect == "301 $URL/" ]] || fail "http does not redirect to https ($redirect)"
ok "http -> https"

[[ $(fetch /no-existe missing) == 404 ]] || fail "unknown path is not 404"
grep -q 'Página no encontrada' "$tmp/missing" || fail "404 page not served"
ok "404 page"

js=$(grep -o '/assets/index-[A-Za-z0-9_-]*\.js' "$tmp/home" | head -1)
[[ -n $js && $(fetch "$js" js) == 200 ]] || fail "app bundle not served ($js)"
[[ $(header js cache-control) == *immutable* ]] || fail "hashed assets must be immutable"
[[ $(header js content-type) == *javascript* ]] || fail "bundle content-type: $(header js content-type)"
font=$(grep -o '/assets/inter-latin-wght-normal-[A-Za-z0-9_-]*\.woff2' "$tmp/home" | head -1)
[[ -n $font && $(fetch "$font" font) == 200 && $(header font content-type) == font/woff2 ]] || fail "font not served as font/woff2"
ok "assets: immutable cache and content types"

[[ $(fetch /aviso-de-privacidad.html privacy) == 200 ]] || fail "privacy notice is not 200"
grep -q 'Composytex SAS de CV' "$tmp/privacy" || fail "privacy notice has no responsible party"
ok "privacy notice"

for path in /robots.txt /sitemap.xml /og-image.png /favicon.svg; do
  [[ $(fetch "$path" static) == 200 ]] || fail "$path is not 200"
done
ok "robots.txt, sitemap.xml, og-image.png, favicon.svg"

allowed=$(curl -sS -o /dev/null -D - -X OPTIONS "$API/registros" -H "Origin: $URL" \
  -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: content-type' |
  grep -i '^access-control-allow-origin:' | cut -d' ' -f2- | tr -d '\r')
[[ $allowed == "$URL" ]] || fail "API does not allow $URL (got '$allowed')"
ok "registration API accepts the site's origin"

echo "Smoke test passed for $URL"
