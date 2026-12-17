# /franczyza/ — zajawka franczyzy z zapisem na listę zainteresowanych

Brief dla Claude Code. Repo: `airsquad-web/` (strona publiczna, Next.js 16, statyczny eksport). Plik strony: `app/franczyza/page.tsx`.

## Cel

Podstrona `/franczyza/` ma teraz zapowiadać franczyzę, a nie ją sprzedawać. Pełna oferta jeszcze nie jest gotowa (umowy są u prawnika), więc strona:

1. mówi, że oferta franczyzowa Air Squad startuje wkrótce,
2. pokazuje kilka konkretów, co dostaje trener lub operator, żeby zachęcić,
3. zbiera zapisy na listę zainteresowanych: kto się zapisze, dostanie ofertę jako pierwszy.

Bez liczb finansowych, stawek royalty, warunków umowy i kalkulatora. To wszystko przyjdzie z pełną ofertą.

## Zasady pracy

- Zgodnie z `CLAUDE.md`: `git pull origin main` na start, **bez commitów i pushy bez zgody Gabriela**. Zmiany pokaż na `npm run dev -- -p 2003`.
- URL `/franczyza/` zostaje (jest w `app/sitemap.ts` i linkuje do niego `components/home/cities-section.tsx`). Canonical bez zmian.
- Konwencja fontu display: `fontWeight: 400`, bez `uppercase` i `tracking-tighter` (audyt F56 w `docs/08-audyt-po-podmianie.md`).
- Kolory i komponenty jak w obecnej wersji strony (akcent `emerald`, karty `rounded-3xl border bg-card`, nagłówek z `Header` i stopka `Footer`).
- Po zmianach: `npx tsc --noEmit` (build nie sprawdza typów) i `npm run build`.
- Rozwiązuje to też punkt F40 z audytu: strona obiecywała formularz, a link prowadził na `/kontakt/` bez formularza.

## Struktura strony

### 1. Hero

- Eyebrow: `Wkrótce // Franczyza Air Squad`
- H1: **Otwórz Air Squad w swoim mieście**
- Lead: *Przygotowujemy program franczyzowy dla trenerów i klubów, które chcą prowadzić zajęcia akrobatyki pod marką Air Squad. Zapisz się na listę: dostaniesz ofertę jako pierwszy, zanim pokażemy ją publicznie.*
- Przycisk: **Zapisz się na listę** → przewija do formularza (`#zapis`).
- Pod przyciskiem drobnym tekstem: *Bez zobowiązań. Napiszemy, gdy oferta będzie gotowa.*

### 2. Dla kogo

Trzy krótkie karty:

| Tytuł | Tekst |
|---|---|
| Trener lub absolwent AWF | Prowadzisz zajęcia i chcesz mieć własne grupy we własnym mieście, bez budowania wszystkiego od zera. |
| Klub lub szkoła tańca | Masz salę i uczestników, chcesz dodać akrobatykę z gotowym programem. |
| Inwestor | Myślisz o sali akrobatycznej i szukasz sprawdzonego modelu oraz marki. |

### 3. Co dostajesz od Air Squad

Sekcja-zajawka, 8 kafli z ikonami `lucide-react`. Krótkie teksty, bez kwot:

| Ikona | Tytuł | Tekst |
|---|---|---|
| `BookOpen` | Program i know-how | Program treningowy, konspekty zajęć i podręcznik prowadzenia grup. |
| `GraduationCap` | Szkolenie | Szkolenie dla Ciebie i Twoich trenerów przed startem i w trakcie sezonu. |
| `Sparkles` | Marka i materiały | Marka Air Squad, materiały naborowe i strona Twojego miasta na airsquad.pl. |
| `Users` | Wsparcie naboru | Pomagamy zebrać pierwsze grupy, żebyś startował z pełnymi zajęciami. |
| `Smartphone` | System AIPAX | Zapisy, płatności i obecności w jednym systemie, bez arkuszy i gotówki. |
| `Headset` | Obsługa rodziców | Część kontaktu z rodzicami bierzemy na siebie. |
| `FileText` | Umowy i regulaminy | Gotowe wzory dla rodziców, sal i kadry. |
| `Tent` | Obozy i wydarzenia | Twoi uczestnicy jeżdżą na obozy i wydarzenia Air Squad, a Ty zarabiasz na tym dodatkowo. |

### 4. Jak rośniesz z Air Squad

Krótka sekcja o poziomach operatora, bez procentów:

- Nagłówek: **Rośniesz razem z siecią**
- Tekst: *Operator zaczyna jako Rookie. Kolejne dni zajęć i udział w zawodach Air Squad otwierają poziomy Player i Pro: niższe opłaty dla sieci, pierwszeństwo do sąsiednich miast i do własnej sali.*
- Trzy znaczniki w rzędzie: `Rookie` → `Player` → `Pro` (styl: pigułki, gradient akcentu tylko na `Pro`).

### 5. Start bez dużego wkładu

Jedna karta z wyróżnieniem:

- Nagłówek: **Możesz zacząć bez własnego sprzętu**
- Tekst: *Planujemy wariant, w którym sieć zapewnia AirTracki i materace, a Ty spłacasz je z obrotu. Szczegóły pokażemy w ofercie.*

### 6. Formularz zapisu (`id="zapis"`)

- Nagłówek: **Zapisz się na listę zainteresowanych**
- Tekst: *Zostaw kontakt, a wyślemy Ci ofertę, gdy będzie gotowa. Zwykle odzywamy się też wcześniej, żeby porozmawiać o Twoim mieście.*
- Pola:
  - Imię i nazwisko (wymagane)
  - E-mail (wymagany)
  - Telefon (opcjonalny)
  - Miasto (wymagane)
  - Kim jesteś (wymagane, select): Trener / absolwent AWF · Klub lub szkoła tańca · Inwestor · Inne
  - Wiadomość (opcjonalna, textarea, max 1000 znaków)
  - Zgoda RODO (wymagany checkbox): *Wyrażam zgodę na kontakt w sprawie franczyzy Air Squad. Administratorem danych jest Air Squad, szczegóły w [polityce prywatności](/polityka-prywatnosci/).* Projekt polityki (`docs/08b-polityka-prywatnosci-projekt.md`) mówi dziś wprost: „Na stronie nie ma formularza kontaktowego”. Trzeba go zaktualizować: dopisz cel „lista zainteresowanych franczyzą” (dane z formularza, Supabase jako odbiorca, podstawa: zgoda, art. 6 ust. 1 lit. a RODO) i oznacz `[DO POTWIERDZENIA]`. Administratorem jest tam Stowarzyszenie Air Squad; podmiot franczyzowy nie jest jeszcze ustalony, więc zostaw to Gabrielowi do decyzji.
- Przycisk: **Zapisz się**
- Po wysłaniu: komunikat w miejscu formularza: *Dziękujemy! Jesteś na liście. Odezwiemy się, gdy oferta będzie gotowa.*
- Błąd: *Nie udało się wysłać. Spróbuj ponownie albo zadzwoń: 728 559 101.*
- Pod formularzem, jak dziś: telefon `728 559 101` jako zwykły tekst z linkiem `tel:`.

### 7. FAQ (krótkie, 3–4 pytania, element `<details>`)

- **Kiedy będzie oferta?** — *Pracujemy nad umowami i programem. Osoby z listy dostaną ją jako pierwsze.*
- **Czy muszę mieć własną salę?** — *Nie. Zaczynamy od zajęć w wynajmowanych salach, np. szkolnych. Własna sala to kolejny etap.*
- **Czy zapis do czegoś zobowiązuje?** — *Nie. To tylko lista osób, którym wyślemy ofertę.*
- **W jakich miastach?** — *W całej Polsce, z pierwszeństwem dla miast bez grup Air Squad.*

## Zapis danych z formularza

Strona jest statycznym eksportem, więc nie ma API routes. W repo jest już wzorzec zapisu z przeglądarki do Supabase: `app/sklep/store-client.tsx` (insert do `orders` przez `lib/supabase/client.ts`). Zrób tak samo:

1. Migracja w `scripts/` (kolejny numer, nie ruszaj istniejących): tabela `franchise_leads`:
   - `id uuid primary key default gen_random_uuid()`
   - `created_at timestamptz default now()`
   - `name text not null`, `email text not null`, `phone text`, `city text not null`
   - `role text not null check (role in ('trener','klub','inwestor','inne'))`
   - `message text`, `consent boolean not null`, `source text default 'franczyza'`
2. RLS: włączone; polityka **tylko INSERT dla `anon`**, bez SELECT/UPDATE/DELETE dla `anon`. Odczyt tylko dla zalogowanych w panelu (jak `orders`).
3. Insert bez `.select()` po zapisie (anon nie może czytać).
4. Typy: dopisz tabelę do `lib/types/database.ts`, potem `npm run sync-types` w `admin-app/`.
5. Walidacja po stronie klienta: wymagane pola, poprawny e-mail, zgoda zaznaczona, przycisk zablokowany na czas wysyłki. Dodaj ukryte pole-pułapkę (honeypot) przeciw botom: jeśli wypełnione, udaj sukces i nic nie zapisuj.
6. **Migracji nie uruchamiaj na produkcyjnym Supabase sam** — przygotuj plik SQL i opisz Gabrielowi, co uruchomić. Według `docs/00-status.md` prod Supabase bywa niezseedowany; sprawdź, czy klient ma tam env.
7. Opcjonalnie (zapytaj Gabriela): w panelu `admin-app` prosty widok listy zgłoszeń. Nie rób tego bez zgody, bo panel ma świadomie okrojony zakres.

Jeśli zapis do Supabase okaże się niemożliwy na produkcji przed startem, wariant awaryjny: przycisk `mailto:` z tematem „Franczyza Air Squad — lista zainteresowanych" (rekomendacja F40) plus widoczny adres e-mail (`klub.airsquad@gmail.com`, ten z polityki prywatności, chyba że Gabriel wskaże inny) i telefon jako tekst.

## SEO i meta

- `title`: `Franczyza Air Squad — wkrótce, zapisz się na listę`
- `description`: `Otwórz Air Squad w swoim mieście. Program, szkolenie, marka i system zapisów od sieci. Zapisz się na listę zainteresowanych i dostań ofertę jako pierwszy.`
- Canonical `/franczyza/` bez zmian. Strona zostaje w sitemapie.
- Jeden H1, sekcje jako H2.

## Analityka

`lib/analytics.ts` ma funkcje per zdarzenie (np. `trackEnrolOpen`). Dodaj analogiczne `trackFranchiseCta()` (przycisk w hero) i `trackFranchiseLead({ role })` (po udanym zapisie, bez danych osobowych). Respektuj zgodę tak jak istniejące funkcje.

## Czego NIE pokazywać na tej wersji strony

- Żadnych kwot: zarobków trenera, royalty, licencji, wpisowego, rat za sprzęt, kosztów sali.
- Nazw procentowych poziomów (12 / 10 / 8%) i progów uczestników.
- Zapisów o zakazie konkurencji, karach i zabezpieczeniach.
- „Gwarancji 50 osób" jako obietnicy — na stronie tylko „wsparcie naboru", dopóki warunki gwarancji nie są ustalone w umowie.
- Zdjęć dzieci, na których wykorzystanie w materiałach franczyzowych nie ma zgody (do potwierdzenia u Gabriela; bezpiecznie: zdjęcia sal i sprzętu, kadry).

## Przed publikacją do potwierdzenia przez Gabriela

- [ ] Czy można już wspomnieć o wariancie „start bez własnego sprzętu" (sekcja 5).
- [ ] Czy zostaje sekcja o poziomach Rookie / Player / Pro (sekcja 4).
- [ ] Czy „dodatkowe wynagrodzenie z obozów" może być na stronie (ostatni kafel w sekcji 3).
- [ ] Telefon `728 559 101` jako kontakt dla franczyzy.
- [ ] Adres e-mail do wariantu awaryjnego i do komunikatów.
- [ ] Zgoda na uruchomienie migracji `franchise_leads` na produkcyjnym Supabase.

## Gotowe, gdy

- `/franczyza/` na `localhost:2003` ma sekcje 1–7, działa na telefonie (375 px) i w trybie jasnym i ciemnym.
- Formularz zapisuje rekord w `franchise_leads` (sprawdzone na staging/dev), pokazuje komunikat sukcesu i błędu, honeypot działa.
- `npx tsc --noEmit` bez błędów, `npm run build` przechodzi, `/franczyza/index.html` jest w `out/`.
- Nic nie jest commitowane bez zgody Gabriela.
