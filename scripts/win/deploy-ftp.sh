#!/usr/bin/env bash
#
# WERSJA NA WINDOWS (Git Bash). Oryginał dla macOS to scripts/deploy-ftp.sh — zostaje
# nietknięty, żeby deploy z Maca działał bez zmian. Ta kopia dodaje to,
# czego potrzebuje Windows (WinSCP zamiast lftp, spłaszczanie __next.*,
# brak polecenia zip). Poprawki wspólne dla obu systemów wprowadzaj w obu.
# Wysyła zbudowaną statykę na serwer przez FTPS, przyrostowo.
#
#   ./scripts/win/deploy-ftp.sh staging --dry-run   → pokazuje, co by zrobił
#   ./scripts/win/deploy-ftp.sh staging             → wysyła
#   ./scripts/win/deploy-ftp.sh staging --check     → (Windows) tylko loguje się i listuje cel
#   ./scripts/win/deploy-ftp.sh staging --backup    → (Windows) ściąga kopię celu obok repo
#
# macOS/Linux wysyła przez lftp, Windows (Git Bash) przez WinSCP — reszta wspólna.
#
# DLACZEGO FTPS, A NIE RSYNC/SSH
# Serwer (ProFTPD na cyber-folks) ma zamknięty port 22, więc scripts/deploy.sh
# oparty na rsync nie ma jak zadziałać. Port 21 odpowiada „234 AUTH TLS
# successful", certyfikat to *.cyber-folks.pl od Certum.
#
# TRZY RZECZY, KTÓRE NIE SĄ OCZYWISTE
# 1. lftp NIE czyta ~/.netrc, gdy nie poda mu się nazwy użytkownika — próbuje
#    wtedy logowania anonimowego i dostaje „530 Login incorrect", co wygląda
#    jak złe hasło. Dlatego czytamy netrc sami.
# 2. Hasła nie da się podać w linii poleceń, bo byłoby widoczne w `ps` dla
#    każdego procesu. Idzie do pliku poleceń o uprawnieniach 600, kasowanego
#    przez trap nawet przy przerwaniu skryptu.
# 3. Serwer wysyła NIEKOMPLETNY łańcuch certyfikatów — bez pośredniego CA.
#    curl to nadrabia, lftp nie. Dlatego budujemy własny magazyn, dociągając
#    brakujące ogniwo z adresu w rozszerzeniu AIA certyfikatu serwera.
#
# HASŁO w ~/.netrc, w jednej linii, chmod 600:
#   machine s176.cyber-folks.pl login LOGIN password HASLO

set -euo pipefail

TARGET="${1:-}"
DRY="${2:-}"
[ "$TARGET" = "staging" ] || [ "$TARGET" = "production" ] || {
  echo "Użycie: $0 staging|production [--dry-run]" >&2; exit 1; }

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

[ -f "$ROOT/.deploy-target" ] || { echo "✗ Brak .deploy-target" >&2; exit 1; }
# shellcheck disable=SC1090
source "$ROOT/.deploy-target"
: "${FTP_HOST:?Brak FTP_HOST}"

if [ "$TARGET" = "staging" ]; then REMOTE="${REMOTE_STAGING:-}"; else REMOTE="${REMOTE_PRODUCTION:-}"; fi
[ -n "$REMOTE" ] || { echo "✗ Brak ścieżki dla '$TARGET' w .deploy-target." >&2; exit 1; }

case "$FTP_HOST" in *.cyber-folks.pl) ;; *)
  echo "✗ FTP_HOST musi być z domeny cyber-folks.pl — na inną nazwę certyfikat się nie zweryfikuje." >&2
  exit 1 ;; esac

# Cel staging MUSI kończyć się na "new". Katalog produkcyjny airsquad.pl
# zawiera żywego WordPressa, a mirror --delete skasowałby go bez pytania.
# Ten warunek sprawia, że pomyłka w .deploy-target zatrzyma się tutaj,
# zamiast na serwerze.
#
# Wyjątek: STAGING_CHROOT=1 w .deploy-target — konto FTP jest zamknięte
# (chroot) w katalogu new/, więc dla niego „/" TO JEST staging, a produkcji
# nie widzi wcale. Wtedy cel to „/", a zamiast nazwy katalogu sprawdzamy
# zawartość: przed wysyłką lista „/" nie może mieć śladów produkcji (niżej).
if [ "$TARGET" = "staging" ]; then
  case "$REMOTE" in
    *new|*new/) ;;
    /) [ "${STAGING_CHROOT:-}" = "1" ] || {
         echo "✗ Cel staging '/' bez STAGING_CHROOT=1 w .deploy-target — przerywam." >&2; exit 1; } ;;
    *) echo "✗ Cel staging to '$REMOTE' — spodziewam się katalogu 'new'." >&2
       echo "  Odmawiam synchronizacji: pod airsquad.pl/public_html stoi produkcja." >&2
       exit 1 ;;
  esac
  # Sama nazwa katalogu to za mało: staging („…/public_html/new") leży WEWNĄTRZ
  # docrootu produkcji, więc literówka w .deploy-target albo zmiana docrootu
  # potrafi wycelować „staging" prosto w airsquad.pl — a paczka stagingowa ma
  # noindex i leci z --delete. Dlatego odmawiamy też, gdy cel jest tym samym
  # katalogiem co produkcja. Kropka „." (katalog domowy) nie jest już dozwolona.
  if [ -n "${REMOTE_PRODUCTION:-}" ]; then
    case "${REMOTE%/}" in
      "${REMOTE_PRODUCTION%/}")
        echo "✗ Cel staging '$REMOTE' jest równy REMOTE_PRODUCTION — przerywam." >&2
        exit 1 ;;
    esac
  fi
fi

# WINDOWS (Git Bash): lftp nie istnieje, więc wysyłkę robi WinSCP (winscp.com).
# Strażniki powyżej i build poniżej są wspólne dla obu systemów — różni się
# tylko ostatni krok. WinSCP weryfikuje certyfikat przez magazyn Windows, który
# sam dociąga brakujące pośrednie CA, więc magazyn .certs/ nie jest potrzebny.
WIN=""
case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*) WIN=1 ;; esac
# Na Windowsie „python3" to często atrapa ze Sklepu Microsoft, która nic nie robi.
PY=python3
"$PY" -c '' >/dev/null 2>&1 || PY=python
"$PY" -c '' >/dev/null 2>&1 || { echo "✗ Brak Pythona (python3/python)" >&2; exit 1; }

[ -f "$HOME/.netrc" ] || { echo "✗ Brak ~/.netrc" >&2; exit 1; }
grep -q "WPISZ_" "$HOME/.netrc" && { echo "✗ ~/.netrc ma jeszcze szablonowe WPISZ_… — uzupełnij login i hasło." >&2; exit 1; }
if [ -n "$WIN" ]; then
  # Git Bash nie odwzorowuje chmod na ACL Windows (zawsze pokazuje 644), więc
  # kontrola 600 nie ma tu sensu; plik leży w profilu użytkownika.
  WINSCP=""
  for c in "$(command -v winscp.com 2>/dev/null)" \
           "${LOCALAPPDATA:-}/Programs/WinSCP/WinSCP.com" \
           "/c/Program Files (x86)/WinSCP/WinSCP.com" \
           "/c/Program Files/WinSCP/WinSCP.com"; do
    [ -n "$c" ] && [ -f "$c" ] && { WINSCP="$c"; break; }
  done
  [ -n "$WINSCP" ] || { echo "✗ Brak WinSCP: winget install WinSCP.WinSCP" >&2; exit 1; }
else
  [ "${STAGING_CHROOT:-}" = "1" ] && [ "$TARGET" = "staging" ] && {
    echo "✗ STAGING_CHROOT obsługuje na razie tylko ścieżka WinSCP (Windows)." >&2; exit 1; }
  PERMS="$(stat -f '%A' "$HOME/.netrc" 2>/dev/null || stat -c '%a' "$HOME/.netrc")"
  [ "$PERMS" = "600" ] || { echo "✗ ~/.netrc ma uprawnienia $PERMS — napraw: chmod 600 ~/.netrc" >&2; exit 1; }
  command -v lftp >/dev/null || { echo "✗ Brak lftp: brew install lftp" >&2; exit 1; }
fi

# Zapisuje skrypt WinSCP (z hasłem) do $CMDFILE i go uruchamia, maskując hasło
# w wyjściu. Argumenty: linie poleceń wykonywane po zalogowaniu.
winscp_run() {
  CMDFILE="$(mktemp)"; chmod 600 "$CMDFILE"
  trap 'rm -f "$CMDFILE"' EXIT INT TERM
  "$PY" - "$CMDFILE" "$FTP_HOST" "$@" <<'PY'
import os, sys
cmdfile, host, *cmds = sys.argv[1:]
t = open(os.path.expanduser('~/.netrc'), encoding='utf-8').read().split()
s = lambda v: v[1:-1] if len(v) > 1 and v[0] == v[-1] and v[0] in "\"'" else v
user, pw = s(t[t.index('login')+1]), s(t[t.index('password')+1])
q = lambda v: '"' + v.replace('"', '""') + '"'
open(cmdfile, 'w', encoding='utf-8').write(
    "option batch abort\noption confirm off\n"
    f"open ftpes://{host}/ -username={q(user)} -password={q(pw)} -timeout=25\n"
    + "".join(c + "\n" for c in cmds) + "exit\n")
PY
  PW="$("$PY" -c "
import os
t=open(os.path.expanduser('~/.netrc'),encoding='utf-8').read().split()
print(t[t.index('password')+1])
")"
  set +e
  # Maskowanie w Pythonie, nie sedem: hasło ze znakami typu | / & rozbija wyrażenie sed.
  # MSYS2_ARG_CONV_EXCL: bez tego Git Bash zamienia „/ini=nul" na ścieżkę
  # „C:/Program Files/Git/ini=nul" i WinSCP bierze „C" za nazwę hosta.
  MSYS2_ARG_CONV_EXCL='*' "$WINSCP" /ini=nul /script="$(cygpath -w "$CMDFILE")" 2>&1 \
    | PW="$PW" PYTHONIOENCODING=utf-8 "$PY" -c "
import os, sys
p = os.environ['PW']
for line in sys.stdin:
    sys.stdout.write(line.replace(p, '<ukryte>') if p else line)
    sys.stdout.flush()
"
  STATUS=${PIPESTATUS[0]}
  set -e
  rm -f "$CMDFILE"
  [ "$STATUS" -eq 0 ] || { echo "✗ WinSCP zakończył się kodem $STATUS" >&2; exit "$STATUS"; }
}

# --check: tylko logowanie i pokazanie, gdzie ląduje konto i co widzi.
# --backup: ściąga obecną zawartość celu na dysk, obok repo. Nic nie wysyła.
if [ -n "$WIN" ] && { [ "$DRY" = "--check" ] || [ "$DRY" = "--backup" ]; }; then
  if [ "$DRY" = "--check" ]; then
    echo "→ Sprawdzam logowanie i katalog na $FTP_HOST"
    winscp_run "pwd" "ls" "cd \"$REMOTE\"" "pwd" "ls"
  else
    DEST="$ROOT/../airsquad-backup-${TARGET}-$(date +%Y%m%d-%H%M)"
    mkdir -p "$DEST"
    echo "→ Kopia zapasowa $FTP_HOST:$REMOTE → $DEST"
    winscp_run "synchronize local \"$(cygpath -w "$DEST")\" \"$REMOTE\""
    echo "   ✓ $(find "$DEST" -type f | wc -l | tr -d ' ') plików w $DEST"
  fi
  exit 0
fi

# --- magazyn CA: dociąga pośredni certyfikat, jeśli go nie ma ---
CA_DIR="$ROOT/.certs"
CA_BUNDLE="$CA_DIR/ftp-ca-bundle.pem"
if [ -z "$WIN" ] && [ ! -f "$CA_BUNDLE" ]; then
  echo "→ Buduję magazyn CA (serwer nie wysyła pełnego łańcucha)…"
  mkdir -p "$CA_DIR"
  SYS_CA=""
  for c in /opt/homebrew/etc/ca-certificates/cert.pem /etc/ssl/cert.pem; do
    [ -f "$c" ] && { SYS_CA="$c"; break; }
  done
  [ -n "$SYS_CA" ] || { echo "✗ Nie znajduję systemowego magazynu CA." >&2; exit 1; }
  AIA="$(openssl s_client -connect "$FTP_HOST:21" -starttls ftp </dev/null 2>/dev/null \
        | openssl x509 -noout -text 2>/dev/null \
        | grep -o 'URI:http[^ ]*' | sed 's/URI://' | grep -iE '\.(cer|crt|pem)$' | head -1)"
  [ -n "$AIA" ] || { echo "✗ Nie znajduję adresu pośredniego CA w certyfikacie serwera." >&2; exit 1; }
  curl -sS --max-time 20 -o "$CA_DIR/intermediate.der" "$AIA"
  openssl x509 -inform DER -in "$CA_DIR/intermediate.der" -out "$CA_DIR/intermediate.pem" 2>/dev/null \
    || cp "$CA_DIR/intermediate.der" "$CA_DIR/intermediate.pem"
  cat "$SYS_CA" "$CA_DIR/intermediate.pem" > "$CA_BUNDLE"
  echo "   ✓ $(grep -c 'BEGIN CERTIFICATE' "$CA_BUNDLE") certyfikatów"
fi

echo "→ Buduję statykę i .htaccess dla: $TARGET"
NO_ZIP=1 "$ROOT/scripts/win/make-deploy-zip.sh" "$TARGET" >/dev/null
[ -f out/.htaccess ] || { echo "✗ Brak out/.htaccess — przerywam." >&2; exit 1; }
echo "   ✓ $(find out -name '*.html' | wc -l | tr -d ' ') stron HTML"

if [ "$TARGET" = "production" ] && [ "$DRY" != "--dry-run" ]; then
  grep -q "Header set X-Robots-Tag" out/.htaccess && { echo "✗ Paczka produkcyjna ma noindex — przerywam." >&2; exit 1; }
  grep -q "RewriteCond %{HTTP_HOST}" out/.htaccess || { echo "✗ Paczka produkcyjna bez reguły www → bez www — przerywam." >&2; exit 1; }
  echo ""; echo "!! PRODUKCJA: $FTP_HOST:$REMOTE — --delete skasuje pliki spoza out/"
  printf "   Wpisz 'produkcja', żeby potwierdzić: "; read -r A
  [ "$A" = "produkcja" ] || { echo "Przerwane."; exit 1; }
fi

# --perms przenosi uprawnienia na serwer. Bez tego pliki wgrane wcześniej
# z uprawnieniami 600 zostawałyby nieczytelne dla Apache (403), bo mirror
# pomija pliki o niezmienionej treści i nigdy by ich nie poprawił.
# wp-content/uploads/ zostaje na serwerze także po podmianie produkcji: nowa strona
# ładuje stamtąd 103 pliki (filmy „Nasze zajawki" i galerie na landingach miast
# i /letni/ — lib/content/cities.ts, letni.ts). Bez tego wykluczenia `--delete`
# skasowałoby je razem z WordPressem w dniu podmiany. Wykluczony wzorzec nie jest
# ani wysyłany, ani kasowany. Docelowo pliki mają trafić do public/media/ albo
# Supabase Storage (docs/zamiana_strony.md, sekcja 1 pkt 8).
# Co NIE jest ani wysyłane, ani kasowane przez --delete (ustalone audytem 2026-10-02):
#  wp-content/   — stąd nowa strona ładuje 54 pliki (8 filmów, 46 zdjęć, ~310 MB)
#                  galerii i „Nasze zajawki" na /letni/ i landingach miast, plus
#                  271 obrazów ze starej sitemapy, które zna Google Images.
#                  Docelowo do public/media/ albo Supabase Storage.
#  new/          — katalog stagingu leży FIZYCZNIE w public_html produkcji
#                  (ten sam ETag pod airsquad.pl/new/ i new.airsquad.pl).
#                  Bez tego pierwszy deploy produkcyjny skasowałby staging.
#  public_html_wp/ — katalog, do którego w dniu podmiany trafia stary WordPress.
#  _chat/        — prywatny katalog czatu AI (klucz API, wiedza, limity); wysyła go
#                  scripts/deploy-chat-private.sh, nie ten mirror.
#  .well-known/  — walidacja ACME przy odnawianiu certyfikatu Let's Encrypt.
#  *.html w korzeniu o losowej nazwie — pliki weryfikacji domeny (zastane na
#                  serwerze 2026-10-02); skasowanie unieważnia weryfikację.
MIRROR="--reverse --delete --perms --verbose --parallel=4 \
  --exclude-glob .DS_Store \
  --exclude-glob cgi-bin/ \
  --exclude-glob wp-content/ \
  --exclude-glob new/ \
  --exclude-glob public_html_wp/ \
  --exclude-glob .well-known/ \
  --exclude-glob _chat/ \
  --exclude-glob qqo1u10feqoy353e9bs3hjimex4ek7.html \
  --exclude-glob 5x9t82plju2orf9n5cozmu7uzvozh5.html"
[ "$DRY" = "--dry-run" ] && MIRROR="$MIRROR --dry-run"

if [ -n "$WIN" ]; then
  if [ "$TARGET" = "staging" ] && [ "${STAGING_CHROOT:-}" = "1" ]; then
    # Strażnik chroota: gdyby konto jednak lądowało w docroocie produkcji,
    # „/" zawierałby katalog new/ albo WordPressa. Wtedy nic nie wysyłamy.
    echo "→ Sprawdzam, że „/” konta to staging, nie produkcja…"
    LISTING="$(curl -sS --ssl-reqd --netrc-file "$HOME/.netrc" --list-only --max-time 30 "ftp://$FTP_HOST/")" \
      || { echo "✗ Nie mogę wylistować „/” — przerywam." >&2; exit 1; }
    [ -n "$LISTING" ] && echo "$LISTING" | tr -d '\r' | grep -qx "index.html" \
      || { echo "✗ W „/” nie ma index.html — to nie wygląda na staging, przerywam." >&2; exit 1; }
    if echo "$LISTING" | tr -d '\r' | grep -qxE "new|wp-content|wp-config.php|wp-admin|public_html|domains"; then
      echo "✗ „/” konta zawiera ślady produkcji (new/ lub WordPress) — przerywam." >&2; exit 1
    fi
    echo "   ✓ tylko staging"
  fi
  # Te same wykluczenia co w MIRROR wyżej — wykluczone ani nie lecą, ani nie są
  # kasowane przez -delete. -permissions=644: Apache musi móc czytać pliki
  # (katalogi dostają +x automatycznie).
  MASK='|.DS_Store; cgi-bin/; wp-content/; new/; public_html_wp/; .well-known/; _chat/; qqo1u10feqoy353e9bs3hjimex4ek7.html; 5x9t82plju2orf9n5cozmu7uzvozh5.html'
  SYNC="synchronize remote -delete -permissions=644 -filemask=\"$MASK\""
  [ "$DRY" = "--dry-run" ] && SYNC="$SYNC -preview"
  echo "→ Synchronizuję z $FTP_HOST:$REMOTE (WinSCP)"
  winscp_run "$SYNC \"$(cygpath -w "$ROOT/out")\" \"$REMOTE\""
  echo ""
  [ "$DRY" = "--dry-run" ] && echo "Próba zakończona — nic nie wysłano." || echo "Wysłane."
  exit 0
fi

CMDFILE="$(mktemp)"; chmod 600 "$CMDFILE"
trap 'rm -f "$CMDFILE"' EXIT INT TERM

PW="$(python3 -c "
import os
t=open(os.path.expanduser('~/.netrc'),encoding='utf-8').read().split()
print(t[t.index('password')+1])
")"

python3 - "$CMDFILE" "$CA_BUNDLE" "$FTP_HOST" "$REMOTE" "$MIRROR" <<'PY'
import os, sys
cmdfile, ca, host, remote, mirror = sys.argv[1:6]
t = open(os.path.expanduser('~/.netrc'), encoding='utf-8').read().split()
s = lambda v: v[1:-1] if len(v) > 1 and v[0] == v[-1] and v[0] in "\"'" else v
user, pw = s(t[t.index('login')+1]), s(t[t.index('password')+1])
esc = lambda v: "'" + v.replace("'", "''") + "'"
open(cmdfile, 'w', encoding='utf-8').write(
    f"set ssl:ca-file {ca}\n"
    "set ftp:ssl-force true\nset ftp:ssl-protect-data true\n"
    "set ssl:verify-certificate yes\nset net:timeout 25\nset net:max-retries 3\n"
    f"open ftp://{host}\n"
    f"user {esc(user)} {esc(pw)}\n"
    f"mirror {mirror} out/ {remote}/\n"
    "bye\n"
)
PY

echo "→ Synchronizuję z $FTP_HOST:$REMOTE"
# lftp potrafi wypisać hasło w komunikacie błędu — filtrujemy KAŻDĄ linię wyjścia.
set +e
lftp -f "$CMDFILE" 2>&1 | sed "s|${PW}|<ukryte>|g"
STATUS=${PIPESTATUS[0]}
set -e
[ "$STATUS" -eq 0 ] || { echo "✗ lftp zakończył się kodem $STATUS" >&2; exit "$STATUS"; }

echo ""
[ "$DRY" = "--dry-run" ] && echo "Próba zakończona — nic nie wysłano." || echo "Wysłane."
