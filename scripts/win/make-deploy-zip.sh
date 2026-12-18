#!/usr/bin/env bash
#
# WERSJA NA WINDOWS (Git Bash). Oryginał dla macOS to scripts/make-deploy-zip.sh — zostaje
# nietknięty, żeby deploy z Maca działał bez zmian. Ta kopia dodaje to,
# czego potrzebuje Windows (WinSCP zamiast lftp, spłaszczanie __next.*,
# brak polecenia zip). Poprawki wspólne dla obu systemów wprowadzaj w obu.
# Buduje out/ i pakuje do zipa gotowego pod menedżer plików DirectAdmin.
#
# Powód istnienia: .htaccess dla wersji testowej NIE MOŻE leżeć w public/,
# bo public/ trafia do KAŻDEGO builda — także produkcyjnego. Wersja testowa
# ma noindex; wysłanie tego samego pliku na airsquad.pl wyrzuciłoby produkcję
# z Google. Dlatego .htaccess powstaje tutaj, zależnie od celu.
#
#   ./scripts/win/make-deploy-zip.sh staging      → new.airsquad.pl (noindex)
#   ./scripts/win/make-deploy-zip.sh production   → airsquad.pl (indeksowana)
#
set -euo pipefail

TARGET="${1:-}"
if [ "$TARGET" != "staging" ] && [ "$TARGET" != "production" ]; then
  echo "Użycie: $0 staging|production" >&2
  exit 1
fi

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

echo "→ Buduję statykę…"
# TARGET trafia do kodu strony (np. staging nie ładuje Cookiebota — app/layout.tsx).
NEXT_PUBLIC_DEPLOY_TARGET="$TARGET" npm run build

if [ ! -f out/index.html ]; then
  echo "✗ Brak out/index.html — build nie wyprodukował statyki." >&2
  exit 1
fi

# Apache działa jako inny użytkownik niż właściciel plików. Plik 600 jest dla
# niego nieczytelny i kończy się odpowiedzią 403, mimo że fizycznie jest na
# serwerze. Kilka plików w public/ miało właśnie takie uprawnienia i po wysyłce
# przez FTP (który je zachowuje) logo oraz zdjęcia nie wczytywały się na stronie.
# Normalizujemy tutaj, żeby nie zależeć od uprawnień w repozytorium.
# Next.js na Windowsie zapisuje pliki prefetchu segmentów jako podkatalogi
# („kontakt/__next.kontakt/__PAGE__.txt"), a przeglądarka prosi o nazwę płaską
# („kontakt/__next.kontakt.__PAGE__.txt"), tak jak wychodzi z builda na macOS.
# Bez tego każdy prefetch dostaje 404 i nawigacja robi pełne przeładowanie
# (sprawdzone na new.airsquad.pl 2026-12-17). Na macOS/Linux to nic nie robi.
echo "→ Spłaszczam katalogi prefetchu __next.* (build z Windowsa)…"
node -e '
  const fs = require("node:fs"), path = require("node:path")
  let moved = 0
  const flatten = (nextDir) => {
    const parent = path.dirname(nextDir), base = path.basename(nextDir)
    const walk = (dir, parts) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name)
        if (e.isDirectory()) walk(p, [...parts, e.name])
        else {
          const target = path.join(parent, [base, ...parts, e.name].join("."))
          if (fs.existsSync(target)) { console.error("   ✗ kolizja: " + target); process.exit(1) }
          fs.renameSync(p, target); moved++
        }
      }
    }
    walk(nextDir, [])
    fs.rmSync(nextDir, { recursive: true })
  }
  const scan = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory()) continue
      const p = path.join(dir, e.name)
      if (e.name.startsWith("__next.")) flatten(p); else scan(p)
    }
  }
  scan("out")
  console.log("   ✓ " + moved + " plików spłaszczonych")
'

echo "→ Normalizuję uprawnienia w out/"
find out -type d -exec chmod 755 {} +
find out -type f -exec chmod 644 {} +
NIECZYTELNE=$(find out -type f ! -perm -o+r | wc -l | tr -d ' ')
if [ "$NIECZYTELNE" != "0" ]; then
  echo "✗ $NIECZYTELNE plików nadal nieczytelnych dla serwera WWW." >&2
  exit 1
fi

STAMP="$(date +%Y%m%d-%H%M)"
OUTZIP="$ROOT/../airsquad-${TARGET}-${STAMP}.zip"

echo "→ Składam .htaccess dla: $TARGET"
{
  echo "# Wygenerowane przez scripts/win/make-deploy-zip.sh — nie edytować ręcznie."
  echo "ErrorDocument 404 /404.html"
  echo ""
  echo "# Strona jest eksportem statycznym z trailingSlash: true — katalogi mają"
  echo "# własny index.html, więc wystarczy domyślne zachowanie Apache."
  echo "DirectoryIndex index.html"
  echo ""
  echo "# Obraz Open Graph generuje Next jako plik BEZ rozszerzenia (app/opengraph-image.tsx"
  echo "# → out/opengraph-image). LiteSpeed nie zna takiego pliku i serwował go bez"
  echo "# Content-Type (sprawdzone na stagingu 2026-09-06) — scrapery Facebooka/WhatsAppa"
  echo "# odrzucają obraz bez typu MIME. ForceType przypina mu image/png."
  echo '<Files "opengraph-image">'
  echo '  ForceType image/png'
  echo '</Files>'
  echo ""
  if [ "$TARGET" = "staging" ]; then
    echo "# WERSJA TESTOWA — nie może trafić do wyszukiwarki obok produkcji."
    echo '<IfModule mod_headers.c>'
    echo '  Header set X-Robots-Tag "noindex, nofollow"'
    echo '</IfModule>'
  else
    echo "# Wersja produkcyjna — indeksowanie włączone, bez nagłówka blokującego roboty."
    echo ""
    echo "# www → bez www. Do dnia podmiany robił to PHP WordPressa (odpowiedź 301"
    echo "# niosła nagłówek x-redirect-by: WordPress), a nie serwer — na statycznym"
    echo "# docroocie www.airsquad.pl serwowałoby drugą kopię całej strony pod 200"
    echo "# (sprawdzone na www.new.airsquad.pl, 2026-09-26). Tylko produkcja: staging"
    echo "# stoi na własnym hoście i nie ma czego sklejać."
    echo '<IfModule mod_rewrite.c>'
    echo '  RewriteEngine On'
    echo '  RewriteCond %{HTTP_HOST} ^www\.(.+)$ [NC]'
    echo '  RewriteRule ^ https://%1%{REQUEST_URI} [R=301,L]'
    echo '</IfModule>'
    echo ""
    echo "# Stare adresy sitemapy Yoasta. Search Console i stary robots.txt znają"
    echo "# /sitemap_index.xml; nowa strona wystawia /sitemap.xml. Bez tego GSC"
    echo "# dostaje 404 na mapie, którą ma zapisaną."
    echo "Redirect 301 /sitemap_index.xml /sitemap.xml"
    echo "Redirect 301 /page-sitemap.xml /sitemap.xml"
  fi
  echo ""
  cat scripts/htaccess-headers.conf
  echo ""
  node scripts/emit-redirects.mjs
} > out/.htaccess

# Pliki Nexta mają hash w nazwie — każda zmiana to nowa nazwa, więc rok +
# immutable. Osobny plik w katalogu zamiast <If> w głównym (LiteSpeed).
cat > out/_next/static/.htaccess <<'EOF'
# Wygenerowane przez make-deploy-zip.sh — pliki z hashem w nazwie.
<IfModule mod_headers.c>
  Header set Cache-Control "public, max-age=31536000, immutable"
</IfModule>
EOF

# Wycofana lokalizacja nie może jednocześnie mieć swojej strony w buildzie —
# to znak, że ktoś dopisał ją do withdrawn-locations.json, ale nie usunął
# rekordu z lib/content/cities.ts. Wysyłka takiej paczki daje sprzeczność:
# 301 obok istniejącego pliku.
echo "→ Sprawdzam spójność wycofanych lokalizacji…"
node -e '
  const fs = require("node:fs")
  const list = JSON.parse(fs.readFileSync("lib/content/withdrawn-locations.json", "utf8"))
  let bad = 0
  for (const loc of list) {
    if (fs.existsSync("out/" + loc.slug + "/index.html")) {
      console.error("   ✗ " + loc.slug + " jest wycofany, ale out/" + loc.slug + "/index.html istnieje.")
      console.error("     Usuń jego rekord z lib/content/cities.ts i zbuduj ponownie.")
      bad++
    }
    if (!fs.existsSync("out/" + (loc.redirectTo.replace(/^\/|\/$/g, "")) + "/index.html")) {
      console.error("   ✗ " + loc.slug + ": cel 301 " + loc.redirectTo + " nie istnieje w buildzie.")
      bad++
    }
  }
  if (bad) process.exit(1)
  console.log("   ✓ " + list.length + " wycofanych, każda z działającym celem 301")

  // Stare adresy WordPressa (lib/content/legacy-redirects.json): cel 301 musi
  // istnieć w buildzie, a źródło nie może mieć własnej strony — inaczej
  // Redirect w .htaccess przykryłby realny plik.
  const legacy = JSON.parse(fs.readFileSync("lib/content/legacy-redirects.json", "utf8"))
  let badLegacy = 0
  for (const rule of legacy) {
    const fromDir = rule.from.replace(/^\/|\/$/g, "")
    const toDir = rule.to.replace(/^\/|\/$/g, "")
    if (fs.existsSync("out/" + fromDir + "/index.html")) {
      console.error("   ✗ " + rule.from + " ma 301 w legacy-redirects.json, ale istnieje out/" + fromDir + "/index.html.")
      badLegacy++
    }
    if (!fs.existsSync("out/" + toDir + "/index.html")) {
      console.error("   ✗ " + rule.from + ": cel 301 " + rule.to + " nie istnieje w buildzie.")
      badLegacy++
    }
  }
  if (badLegacy) process.exit(1)
  console.log("   ✓ " + legacy.length + " starych adresów WordPressa z działającym celem 301")
'

# NO_ZIP=1 ustawia deploy-ftp.sh: wysyłka idzie z out/, zip jest zbędny
# (a na Windowsie w Git Bash nie ma polecenia zip).
if [ "${NO_ZIP:-}" != "1" ]; then
  echo "→ Pakuję (zip zawiera .htaccess, bo -y i kropkowe pliki są uwzględnione)…"
  rm -f "$OUTZIP"
  ( cd out && zip -rq "$OUTZIP" . -x '.DS_Store' )

  echo "→ Kontrola zawartości:"
  unzip -l "$OUTZIP" | grep -E "\.htaccess|index\.html$" | head -3
fi
echo "   stron HTML: $(cd out && find . -name '*.html' | wc -l | tr -d ' ')"
# Szukamy DYREKTYWY, nie słowa: "noindex" pada też w komentarzu wersji
# produkcyjnej, przez co ta kontrola zawsze przerywała paczkę produkcyjną
# (błąd nigdy nie ujawniony, bo ścieżki produkcyjnej nikt nie uruchomił).
if [ "$TARGET" = "staging" ]; then
  grep -q "Header set X-Robots-Tag" out/.htaccess && echo "   ✓ noindex obecny" || { echo "   ✗ BRAK noindex" >&2; exit 1; }
else
  grep -q "Header set X-Robots-Tag" out/.htaccess && { echo "   ✗ noindex w paczce PRODUKCYJNEJ" >&2; exit 1; } || echo "   ✓ bez noindex"
  grep -q "RewriteCond %{HTTP_HOST}" out/.htaccess && echo "   ✓ reguła www → bez www" || { echo "   ✗ BRAK reguły www" >&2; exit 1; }
fi

echo ""
[ "${NO_ZIP:-}" = "1" ] && echo "Gotowe: out/" || echo "Gotowe: $OUTZIP"
