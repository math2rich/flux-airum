#!/bin/bash
echo "Verification de securite Fluxairum..."

PASS=0
FAIL=0

check() {
  if eval "$2" > /dev/null 2>&1; then
    echo "OK  $1"
    PASS=$((PASS+1))
  else
    echo "FAIL $1"
    FAIL=$((FAIL+1))
  fi
}

fail_if_found() {
  if eval "$2" > /dev/null 2>&1; then
    echo "FAIL $1"
    FAIL=$((FAIL+1))
  else
    echo "OK  $1"
    PASS=$((PASS+1))
  fi
}

echo ""
echo "=== Secrets hardcodes ==="
fail_if_found "Pas de cle sk-ant- hardcodee" "grep -r 'sk-ant-' --include='*.js' --include='*.html' ."
fail_if_found "Pas de SERVICE_ROLE_KEY hardcodee" "grep -r 'SERVICE_ROLE_KEY\s*=' --include='*.html' ."
fail_if_found "Pas de META_APP_SECRET hardcode" "grep -r \"APP_SECRET\s*=\s*['\"]\" --include='*.js' --include='*.html' ."

echo ""
echo "=== Fichiers de configuration ==="
check ".gitignore present" "test -f .gitignore"
check "netlify.toml present" "test -f netlify.toml"
check "SETUP_ENV.md present" "test -f SETUP_ENV.md"

echo ""
echo "=== Headers securite netlify.toml ==="
check "HSTS configure" "grep -q 'Strict-Transport-Security' netlify.toml"
check "X-Frame-Options configure" "grep -q 'X-Frame-Options' netlify.toml"
check "X-Content-Type-Options configure" "grep -q 'X-Content-Type-Options' netlify.toml"
check "CSP configure" "grep -q 'Content-Security-Policy' netlify.toml"
check "X-XSS-Protection configure" "grep -q 'X-XSS-Protection' netlify.toml"
check "Referrer-Policy configure" "grep -q 'Referrer-Policy' netlify.toml"

echo ""
echo "=== Auth dans les fonctions ==="
check "admin-create-client: auth obligatoire" "grep -q \"if (!token)\" netlify/functions/admin-create-client.js"
check "test-webhook: auth obligatoire" "grep -q \"if (!token)\" netlify/functions/test-webhook.js"

echo ""
echo "=== CORS restreint ==="
fail_if_found "send-message: pas de CORS wildcard" "grep -q \"Allow-Origin.*'\\*'\" netlify/functions/send-message.js"
fail_if_found "webhook: pas de CORS wildcard" "grep -q \"Allow-Origin.*'\\*'\" netlify/functions/webhook.js"

echo ""
echo "=== .gitignore ==="
check ".env ignore" "grep -q '\.env' .gitignore"
check "*.key ignore" "grep -q '\*.key' .gitignore"

echo ""
echo "=========================="
echo "Resultat : $PASS OK / $FAIL echecs"
if [ $FAIL -eq 0 ]; then
  echo "Audit passe avec succes !"
else
  echo "Corriger les $FAIL problemes ci-dessus."
  exit 1
fi
