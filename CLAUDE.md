# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Projekt

Air Squad (airsquad.pl) — redesign strony klubu akrobatyki/trickingu, Next.js 16 (App Router, Turbopack) + Tailwind CSS v4 + Supabase + shadcn/ui. Sąsiednie foldery workspace (`../_referencje/`, `../wizualizacje/`) to materiały pomocnicze, nie kod.

**To repo trzyma dwie osobne aplikacje** (git root = `airsquad-web/`):

| Katalog | Co to | Build | Hosting |
|---|---|---|---|
| `airsquad-web/` (root) | publiczna strona, **w pełni statyczna** (`output: 'export'`) | `npm run build` → `out/` | cyber-folks (Apache/LiteSpeed), wdrożenie przez FTPS — `./scripts/deploy-ftp.sh staging`. Wersja testowa: **new.airsquad.pl** |
| `airsquad-web/admin-app/` | panel `/admin/*`, aplikacja serwerowa (SSR + proxy auth) | `npm run build` w `admin-app/` | Vercel, osobny projekt `airsquad-admin` (deploy: `cd admin-app && vercel --prod`; dev na `--webpack`, patrz niżej) |

**Panel w dev musi chodzić na webpacku** (`npm run dev` w `admin-app/` ma już `--webpack`). Turbopack panikuje przy kompilacji `/admin/(panel)/page`, bo tnie nazwę zawierającą `TWÓRCZOŚĆ` w środku znaku UTF-8. Nie przełączaj z powrotem — szczegóły i trwałe rozwiązanie w `docs/04-architektura.md`. Produkcji to nie dotyczy.

Obie czytają tę samą bazę Supabase. Typy bazy mają jedno źródło — `lib/types/database.ts` w aplikacji publicznej; `admin-app/lib/types/database.ts` to jego **kopia** (panel wdrażany z CLI nie może importować spoza swojego katalogu), pilnowana przez `prebuild`. Po zmianie pól: `npm run sync-types` w `admin-app/`. Uzasadnienie podziału: `docs/04-architektura.md`, sekcja „Dwie aplikacje".

## Zasady pracy (obowiązkowe)

### NIGDY nie commituj bez instrukcji użytkownika
Nie wolno tworzyć commita, pushować ani mergować bez wyraźnej akceptacji i polecenia od użytkownika. Każda zmiana musi być najpierw pokazana użytkownikowi do zatwierdzenia.

### Na starcie KAŻDEGO promptu: sprawdź zmiany na repo
Nad tym repo pracuje kilka osób (m.in. Gabriel na Macu), więc zanim zaczniesz
cokolwiek robić po nowej wiadomości użytkownika — także drobną poprawkę — sprawdź,
czy na GitHubie nie ma nowych commitów:

```bash
git fetch origin
git status -sb                 # na której gałęzi, ile do przodu/do tyłu
git log --oneline HEAD..@{u}   # co przyszło z serwera na bieżącą gałąź
```

- Są nowe commity → `git pull --ff-only` i powiedz użytkownikowi w jednym zdaniu,
  co przyszło (kto, czego dotyczy). Gdy fast-forward się nie da (rozjazd z lokalnymi
  commitami) albo pull zderzyłby się z niezacommitowanymi zmianami — zatrzymaj się
  i zapytaj.
- Pulluj **bieżącą gałąź**. Od 2026-12-18 `main` i `static-export` wskazują ten sam
  stan (`main` przesunięty fast-forwardem), ale pracuje się dalej na `static-export`.
  Gdy na niej powstaną nowe commity, `main` zostaje w tyle aż do kolejnego
  wyrównania — wtedy `git pull origin main` wciągnąłby stary stan. `main`
  wyrównuj tylko fast-forwardem (`git push origin static-export:main`) i tylko na
  polecenie użytkownika.
- Przed każdym wdrożeniem (staging/produkcja) sprawdź to jeszcze raz, nawet jeśli
  było sprawdzone na początku rozmowy.

## Komendy

Strona publiczna (katalog główny repo):

```bash
npm run dev -- -p 2003   # dev server (konfiguracja „airsquad-web" w ../.claude/launch.json)
npm run build             # eksport statyczny → out/ (uwaga: typescript.ignoreBuildErrors=true — build NIE wychwytuje błędów typów)
npx tsc --noEmit             # jedyny sposób realnej weryfikacji typów, bo build ich nie sprawdza
npx serve out                 # podgląd gotowego out/ (konfiguracja „airsquad-out" na :2004)
./scripts/deploy-ftp.sh staging --dry-run   # pokazuje, co poszłoby na serwer
./scripts/deploy-ftp.sh staging             # build + synchronizacja FTPS na new.airsquad.pl
# scripts/deploy.sh (rsync/SSH) NIE DZIAŁA — port 22 na hostingu jest zamknięty
```

**Build jest zablokowany na lokalnym/placeholderowym env.** Hook `prebuild`
(`scripts/check-build-env.mjs`) przerywa, gdy `NEXT_PUBLIC_SITE_URL` wskazuje
localhost albo `NEXT_PUBLIC_SUPABASE_URL` to zaślepka — inaczej `out/` wygląda
poprawnie, a ma canonicale i sitemapę na localhost oraz puste `/sklep` i `/media`.
Do buildów podglądowych: `ALLOW_PLACEHOLDER_BUILD=1 npm run build`.

`npm run start` nie ma zastosowania przy `output: 'export'` — nie ma czego serwować Nodem.

Panel admina (`admin-app/`, własny `package.json` i `node_modules`):

```bash
cd admin-app && npm install    # jednorazowo — root npm install NIE instaluje zależności panelu
cd admin-app && npm run dev    # konfiguracja „airsquad-admin" na :2005
cd admin-app && npm run build  # build sprawdza typy (panel nie ma ignoreBuildErrors)
cd admin-app && npx tsc --noEmit
```

Panel wymaga własnego `admin-app/.env.local` — bez `NEXT_PUBLIC_SUPABASE_*` strona logowania rzuca 500 (`createServerClient` nie przyjmuje pustego URL-a). Rootowy `tsconfig.json` wyklucza `admin-app`, więc każdą aplikację typuje się osobno.

Brak testów automatycznych (brak frameworku testowego w `package.json`, brak katalogu `__tests__`/`*.test.*`) i **brak lintera** — `eslint` nie jest zainstalowany ani skonfigurowany, więc dawny skrypt `npm run lint` tylko wywalał się na „command not found" i został usunięty. Weryfikacja poprawności = `tsc --noEmit` + `npm run build` + ręczne sprawdzenie w przeglądarce (`npx serve out` / preview).

Migracje bazy to surowe pliki SQL w `scripts/001..005_*.sql` — nie ma narzędzia migracyjnego (Prisma/Drizzle); wklejane ręcznie w Supabase SQL editor w kolejności numerycznej.

## Zmienne środowiskowe

`.env.local` (nie commitować), wzorzec w `.env.local.example`:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — jeśli brakuje lub URL zawiera `placeholder`, `getPublicSupabaseClient()` (`lib/supabase/public.ts`) zwraca `null` i cała treść renderuje się z fallbacków w kodzie (patrz niżej) zamiast wisieć na próbie połączenia z martwym hostem.
- `NEXT_PUBLIC_SITE_URL`

## Architektura

### Model treści: jedna tabela = jeden typ strony
Bez hierarchii, bez wspólnej abstrakcji SEO — pola `slug`/`meta_title`/`meta_description`/`h1_title` są duplikowane w każdej tabeli (`locations`/`city_pages`, `disciplines`, `events`, `static_pages`, ...), bo to prostsze niż osobna tabela SEO. Typy w `lib/types/database.ts`.

### Eksport statyczny — czego NIE wolno dodawać do strony publicznej
`next.config.mjs` ma `output: 'export'`. Nie ma serwera, więc **nie działają**: route handlery `/api/*`, Server Actions, middleware/proxy, `cookies()`/`headers()` w komponentach serwerowych, ISR i render on-demand. Każdy URL musi być znany w czasie builda przez `generateStaticParams` — slug dodany w bazie po buildzie daje 404 aż do przebudowy. Wszystko, co ma być świeże bez rebuildu, pobiera dane **w przeglądarce** (`lib/supabase/client.ts`) — wzorzec: `/sklep` i `/media`.

Sklep nie ma płatności online i nie będzie ich miał w tej fazie: klient płaci trenerowi przy odbiorze. Teksty o tym żyją w `lib/content/shop.ts` (jedno miejsce, bez literałów w JSX), a `admin-app` ma ich kopię, bo nie może importować spoza swojego katalogu. Sposób płatności to stała modelu biznesowego — **nie** kolumna w `orders`.

`NEXT_PUBLIC_*` są wkompilowane w JS w momencie builda — build z placeholderowym `.env.local` wypuszcza sitemapę i canonicale z `http://localhost:3000`.

### Routing: jeden catch-all rozwiązuje kaskadę typów
`app/[slug]/page.tsx` (`revalidate = 3600` — martwe przy eksporcie statycznym, zostaje na wypadek powrotu na Vercela) woła `resolveRootSlug(slug)` z `lib/seo/queries.ts`, które sprawdza po kolei: **miasto → dyscyplina → wydarzenie → strona statyczna**, i renderuje pierwszy trafiony typ. To pozwala trzymać historyczne, płaskie URL-e WordPressa (`/rzeszow/`, `/akrobatyka/`, `/airmeeting/`) bez przenoszenia ich pod nowe huby typu `/lokalizacje/rzeszow/`. `generateStaticParams` zbiera sloty ze wszystkich 4 getterów naraz.

### Fallback content pattern (krytyczne — baza jest celowo w większości pusta)
Część treści istnieje jako statyczne fallbacki w `lib/content/*.ts` (`cities.ts`, `akrobatyka.ts`, `letni.ts`). Query zawsze wygląda tak: `data ?? FALLBACK[slug] ?? null` — dane z Supabase, jeśli są, zawsze nadpisują fallback; fallback nie jest tymczasowy: seedy `003`/`005` są **świadomie pominięte**, bo wstawiają treść uboższą od tej w kodzie, więc tabele treści zostają puste i to fallback jest realnym źródłem. Wypełniona jest tylko tabela `products`. Przy dodawaniu nowego typu treści z fallbackiem trzymaj się tego wzorca (patrz `getCityPage`/`getCityPages` w `lib/seo/queries.ts` jako referencja).

### Dwa klienty Supabase — nie mieszać
- `lib/supabase/public.ts` (`getPublicSupabaseClient`) — bez cookies, do treści zapiekanej w buildzie (strony `[slug]`, strona główna, huby, sitemapa). **Jedyny** klient serwerowy dozwolony w aplikacji publicznej: `cookies()` wywala eksport statyczny.
- `lib/supabase/client.ts` (`getBrowserSupabaseClient`) — klient przeglądarki, do danych świeżych bez rebuildu (`/sklep`, `/media`). Ma ten sam guard na placeholder co `public.ts` i **zwraca `null`**, więc każdy wołający musi pokazać stan pusty; bez tego fetch leci na martwy host i komponent wisi na „Ładowanie…".
- `admin-app/lib/supabase/server.ts` i `admin-app/lib/supabase/proxy.ts` — cookie-based, żyją **wyłącznie** w aplikacji panelu (auth przez Supabase Auth, sprawdzane w proxy i w layoucie panelu).

### SEO — nie ruszać istniejących URL-i bez analizy
- `next.config.mjs`: `trailingSlash: true` — WordPress miał URL-e ze slashem; bez tego stare linki dostają 308 i tracą część SEO equity.
- Kontrakt chronionych URL-i (nie zmieniać slugów, nie przenosić pod nowe huby, nie masowo przekierowywać): `docs/03-mapa-url.md`. Głębsze analizy strategiczne: `../_referencje/analizy-seo/`.
- `app/sitemap.ts` czyta bezpośrednio z gettery `lib/seo/queries.ts` (nie z surowych zapytań) — wiersze fallbackowe mają puste `updated_at`, więc każdy mapper musi mieć guard (`updated_at ? new Date(updated_at) : new Date()`), inaczej `Invalid Date` wysypuje serializację.
- Schema.org (`lib/seo/metadata.tsx`): union typów `StructuredData` (LocalBusiness/SportsActivityLocation, Event, Course, FAQPage, BreadcrumbList) — rozszerzaj union zamiast pisać JSON-LD ad-hoc w widoku.

### Integracja AIPAX (zapisy/grafik/płatności — świadomie NIE budowane w tym repo)
Zapisy, grafik zajęć, płatności za zajęcia, portal rodzica i frekwencja to domena zewnętrznego systemu AIPAX — embedowanego jako lazy iframe facade (wzorzec: `components/akrobatyka/city-enrolment.tsx`, `components/seo/city-aipax-calendar.tsx`: nic się nie montuje, dopóki użytkownik nie kliknie). Nie dodawać własnego systemu zapisów/kalendarza — to świadoma decyzja architektoniczna (`docs/04-architektura.md`).

### Typografia display (konwencja — decyzja użytkownika 2026-07-11)
Nagłówki ozdobne używają klasy `display-bold` (font odręczny „Covered By Your Grace"; klasa ustawia font-weight 800 = sztuczne pogrubienie jednowagowego fontu). Przy tworzeniu NOWYCH treści duże nagłówki (hero H1, tytuły sekcji) zawsze ściągaj do wagi **400**: `style={{ fontWeight: 400 }}` na elemencie albo `titleFontWeight={400}` + `gradientFontWeight={400}` na `SectionHeader`. Mniejsze tytuły kart bywają na 500 (wzorzec: `components/home/pricing-section.tsx`).

**Dlaczego trzeba to robić ręcznie za każdym razem:** sama klasa `.display-bold` ma w `app/globals.css` `font-weight: 800`, a `.display-italic` 900. Każdy nagłówek bez jawnego `style={{ fontWeight }}` renderuje się więc faux-boldem — to nie jest wybór autora, tylko domyślne zachowanie klasy.

### Panel admina — osobna aplikacja
`admin-app/` — pod `/admin/*`: **produkty, zamówienia, posty IG** plus dwa podglądy (`/admin/podglad-sklepu`, `/admin/podglad-zamowienia`), chroniony przez `admin-app/proxy.ts` (konwencja proxy Next 16, dawne middleware). Autoryzacja to **Supabase Auth** — `signInWithPassword` na stronie logowania, `supabase.auth.getUser()` w proxy i w layoucie panelu. Loginu ani hasła nie ma w repo: to użytkownik z tabeli Auth w projekcie Supabase, zakładany w jego panelu. **Nie ma sprawdzania roli** — wystarczy dowolne konto w tym projekcie Supabase, więc rejestracja własna musi zostać w Supabase wyłączona. Panel **musi** zostać aplikacją serwerową: w eksporcie statycznym proxy nie istnieje, więc `out/admin/*/index.html` byłyby publicznymi plikami dostępnymi bez logowania.

Panel ma własną kopię prymitywów `components/ui/*` (vendorowany shadcn — normalny model tego narzędzia, każda aplikacja ma swój rejestr). Współdzielone są tylko typy bazy. Zmiana w `components/ui/*` po stronie publicznej **nie** propaguje się do panelu i odwrotnie.

## Dokumentacja projektu

`docs/00-status.md` jest źródłem prawdy o tym, co zrobione / co blokuje launch — czytaj go zamiast zgadywać stan projektu. `docs/04-architektura.md` opisuje decyzje i ich uzasadnienia (w tym czego świadomie brakuje: ORM, state manager, headless CMS, GraphQL — patrz tabela „Co nie jest częścią architektury"). Nie twórz nowych kategorii dokumentacji w katalogu głównym repo ani w `docs/` — cała strategia ma żyć w istniejących plikach `docs/`.
