#!/usr/bin/env bash
# Wysyła prywatny katalog czatu AI na serwer: <korzeń strony>/_chat/. Czyta go
# public/api/chat.php. Musi leżeć wewnątrz katalogu strony, bo hosting ogranicza
# PHP (open_basedir) do docrootu; `.htaccess` w środku blokuje dostęp z sieci.
#
#   ./scripts/deploy-chat-private.sh staging             → new.airsquad.pl
#   ./scripts/deploy-chat-private.sh staging --dry-run   → tylko pokazuje, co by wysłał
#   ./scripts/deploy-chat-private.sh production          → airsquad.pl
#
# Źródła (poza repo, w folderze obok):
#   ../chatbot-prototyp/.env           ANTHROPIC_API_KEY, opcjonalnie CHAT_MODEL / CHAT_EFFORT
#   ../chatbot-prototyp/knowledge/     instructions.md, site.md (npm run knowledge), aipax.md
#
# Klucz nigdy nie jest wypisywany: trafia tylko do pliku tymczasowego (600),
# który jest wysyłany szyfrowanym FTPS i od razu kasowany.
# Katalog data/ na serwerze (limity, log) nie jest ani wysyłany, ani kasowany.
set -euo pipefail

TARGET="${1:-}"
DRY="${2:-}"
[ "$TARGET" = "staging" ] || [ "$TARGET" = "production" ] || { echo "Użycie: $0 staging|production [--dry-run]" >&2; exit 1; }
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROTO="$ROOT/../chatbot-prototyp"
cd "$ROOT"

# shellcheck disable=SC1091
source "$ROOT/.deploy-target"
: "${FTP_HOST:?Brak FTP_HOST}"
if [ "$TARGET" = "staging" ]; then REMOTE="${REMOTE_STAGING:?}"; else REMOTE="${REMOTE_PRODUCTION:?}"; fi
CA_BUNDLE="$ROOT/.certs/ftp-ca-bundle.pem"
[ -f "$CA_BUNDLE" ] || { echo "✗ Brak $CA_BUNDLE — uruchom raz ./scripts/deploy-ftp.sh staging" >&2; exit 1; }

for f in instructions.md site.md aipax.md; do
  [ -s "$PROTO/knowledge/$f" ] || { echo "✗ Brak $PROTO/knowledge/$f" >&2; exit 1; }
done

STAGE="$(mktemp -d)"; chmod 700 "$STAGE"
CMDFILE="$(mktemp)"; chmod 600 "$CMDFILE"
trap 'rm -rf "$STAGE" "$CMDFILE"' EXIT INT TERM

mkdir -p "$STAGE/airsquad-chat/knowledge"
cp "$PROTO/knowledge/"{instructions,site,aipax}.md "$STAGE/airsquad-chat/knowledge/"
# Katalog leży w docroot — serwer nie może wydać z niego niczego.
printf 'Require all denied\nDeny from all\n' > "$STAGE/airsquad-chat/.htaccess"

python3 - "$PROTO/.env" "$STAGE/airsquad-chat/config.php" <<'PY'
import sys, json
env = {}
for line in open(sys.argv[1], encoding='utf-8'):
    line = line.strip()
    if line and not line.startswith('#') and '=' in line:
        k, v = line.split('=', 1)
        env[k.strip()] = v.strip().strip('"').strip("'")
key = env.get('ANTHROPIC_API_KEY', '')
if not key.startswith('sk-ant-'):
    sys.exit('✗ Brak poprawnego ANTHROPIC_API_KEY w chatbot-prototyp/.env')
php = lambda v: json.dumps(v)  # bezpieczny literał stringa (bez $ i ' w kluczu)
cfg = (
    "<?php\n// Wygenerowane przez scripts/deploy-chat-private.sh — nie edytować na serwerze.\n"
    "return [\n"
    f"  'api_key' => {php(key)},\n"
    f"  'model' => {php(env.get('CHAT_MODEL', 'claude-sonnet-5-5'))},\n"
    f"  'effort' => {php(env.get('CHAT_EFFORT', 'low'))},\n"
    "  'daily_cap' => 300, // maks. pytań dziennie w całym czacie (ochrona kosztów)\n"
    "];\n"
)
open(sys.argv[2], 'w', encoding='utf-8').write(cfg)
print(f"   ✓ config.php (model {env.get('CHAT_MODEL', 'claude-sonnet-5-5')}, klucz: jest)")
PY
chmod 700 "$STAGE/airsquad-chat" "$STAGE/airsquad-chat/knowledge"
chmod 600 "$STAGE/airsquad-chat/config.php"
chmod 644 "$STAGE/airsquad-chat/.htaccess" "$STAGE/airsquad-chat/knowledge/"*.md

MIRROR="--reverse --perms --verbose --exclude-glob data/"
[ "$DRY" = "--dry-run" ] && MIRROR="$MIRROR --dry-run"

PW="$(python3 -c "
import os
t=open(os.path.expanduser('~/.netrc'),encoding='utf-8').read().split()
print(t[t.index('password')+1])
")"

python3 - "$CMDFILE" "$CA_BUNDLE" "$FTP_HOST" "$STAGE/airsquad-chat" "$MIRROR" "$REMOTE" <<'PY'
import os, sys
cmdfile, ca, host, src, mirror, remote = sys.argv[1:7]
t = open(os.path.expanduser('~/.netrc'), encoding='utf-8').read().split()
user, pw = t[t.index('login')+1], t[t.index('password')+1]
esc = lambda v: "'" + v.replace("'", "''") + "'"
open(cmdfile, 'w', encoding='utf-8').write(
    f"set ssl:ca-file {ca}\n"
    "set ftp:ssl-force true\nset ftp:ssl-protect-data true\n"
    "set ssl:verify-certificate yes\nset net:timeout 25\nset net:max-retries 3\n"
    f"open ftp://{host}\n"
    f"user {esc(user)} {esc(pw)}\n"
    f"mirror {mirror} {src}/ {remote}/_chat/\n"
    "bye\n"
)
PY

echo "→ Wysyłam _chat/ na $FTP_HOST:$REMOTE/_chat"
set +e
lftp -f "$CMDFILE" 2>&1 | sed "s|${PW}|<ukryte>|g"
STATUS=${PIPESTATUS[0]}
set -e
[ "$STATUS" -eq 0 ] || { echo "✗ lftp zakończył się kodem $STATUS" >&2; exit "$STATUS"; }
[ "$DRY" = "--dry-run" ] && echo "Próba — nic nie wysłano." || echo "Wysłane."
