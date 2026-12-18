import type { Metadata } from 'next'
import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { CookieSettingsButton } from '@/components/cookie-settings-button'
import { generateSEOMetadata } from '@/lib/seo/metadata'

// Historyczny URL WordPressa (był w sitemapie starej strony) + wymóg prawny:
// stopka linkuje do tej strony z każdej podstrony. Stara strona miała pod tym
// adresem pustą treść, więc tekst poniżej powstał od zera — przy zmianie
// zakresu przetwarzania (analityka, piksele, nowy system zapisów) zaktualizuj
// odpowiednią sekcję.
export const metadata: Metadata = generateSEOMetadata({
  // Bez „| Air Squad" — szablon title w app/layout.tsx dokleja sufiks sam;
  // z nim strona miała w <title> „… | Air Squad | Air Squad" (audyt 2026-09-06).
  title: 'Polityka prywatności',
  description:
    'Polityka prywatności airsquad.pl — administrator danych, zapisy, sklep, czat AI, pliki cookies i prawa użytkownika wynikające z RODO.',
  canonical: '/polityka-prywatnosci/',
})

// Każda zmiana zakresu przetwarzania = aktualizacja odpowiedniej sekcji i daty niżej.
// Okresy w sekcji o czacie pilnuje kod: sprzątanie w public/api/chat.php.
const SECTIONS: { heading: string; body: string[]; cookieButton?: boolean }[] = [
  {
    heading: '1. Administrator danych',
    body: [
      'Administratorem danych osobowych jest Stowarzyszenie Air Squad z siedzibą przy ul. Wojtyły 227b/6, 35-304 Rzeszów („Klub", „my"). W sprawach dotyczących danych osobowych możesz się z nami skontaktować e-mailem na adres klub.airsquad@gmail.com lub telefonicznie pod numerem 728 559 101.',
    ],
  },
  {
    heading: '2. Jakie dane przetwarzamy i po co',
    body: [
      'Zapisy na zajęcia, obozy i wydarzenia: imię i nazwisko uczestnika oraz rodzica/opiekuna, wiek uczestnika, numer telefonu i adres e-mail, wybrana lokalizacja i grupa. Dane podajesz w formularzu zapisów obsługiwanym przez zewnętrzny system rezerwacyjny AIPAX (aipax.pro). Podstawa: niezbędność do zawarcia i wykonania umowy o udział w zajęciach (art. 6 ust. 1 lit. b RODO).',
      'Zamówienia w sklepie klubowym: imię i nazwisko, adres e-mail, numer telefonu, zamówione produkty i Twoje uwagi do zamówienia. Służą do potwierdzenia i przekazania zamówienia — płatność następuje przy odbiorze u trenera, strona nie zbiera danych płatniczych. Podstawa: wykonanie umowy sprzedaży (art. 6 ust. 1 lit. b RODO).',
      'Czat z asystentem AI: treść pytań, które wpisujesz lub dyktujesz w okienku „Zapytaj Air Squad". Szczegóły w sekcji 3. Podstawa: nasz prawnie uzasadniony interes, czyli udzielanie odpowiedzi na pytania o zajęcia (art. 6 ust. 1 lit. f RODO).',
      'Lista zainteresowanych franczyzą (formularz na stronie /franczyza/): imię i nazwisko, adres e-mail, opcjonalnie numer telefonu, miasto, informacja, kim jesteś (np. trener, klub, inwestor) i opcjonalna wiadomość. Dane z formularza wysyłamy e-mailem na skrzynkę Klubu (klub.airsquad@gmail.com) i używamy ich wyłącznie do kontaktu w sprawie oferty franczyzowej Air Squad — nie zapisujemy ich w bazie na stronie. Żeby chronić formularz przed nadużyciami, przez 1 dzień przechowujemy skrót kryptograficzny Twojego adresu IP. Podstawa: zgoda (art. 6 ust. 1 lit. a RODO), którą możesz wycofać w każdej chwili, pisząc na adres Klubu.',
      'Kontakt e-mailowy i telefoniczny: dane, które sam podasz w wiadomości. Podstawa: nasz prawnie uzasadniony interes, czyli obsługa korespondencji (art. 6 ust. 1 lit. f RODO).',
      'Statystyki odwiedzin, analiza korzystania ze strony i skuteczność reklam (Google Analytics, Microsoft Clarity, Meta Pixel): wyłącznie po wyrażeniu zgody w banerze cookies. Szczegóły w sekcji 7. Podstawa: zgoda (art. 6 ust. 1 lit. a RODO).',
      'Rozliczenia składek i opłat: dane niezbędne do wystawienia dokumentów księgowych. Podstawa: obowiązek prawny (art. 6 ust. 1 lit. c RODO).',
      'Wizerunek uczestników (zdjęcia i nagrania z zajęć, obozów i wydarzeń publikowane na stronie i w social mediach): wyłącznie na podstawie odrębnej zgody rodzica/opiekuna (art. 6 ust. 1 lit. a RODO). Zgodę można wycofać w każdej chwili.',
    ],
  },
  {
    heading: '3. Czat z asystentem AI',
    body: [
      'Asystent odpowiada na pytania o zajęcia, grafik, ceny, zapisy i obozy na podstawie treści tej strony i formularzy AIPAX. Odpowiedzi generuje model językowy Claude firmy Anthropic PBC (USA): treść Twojego pytania wraz z wcześniejszymi wiadomościami z bieżącej rozmowy jest wysyłana do Anthropic, które przetwarza ją w naszym imieniu jako podmiot przetwarzający. Anthropic nie wykorzystuje tych danych do trenowania swoich modeli.',
      'Nie zapisujemy treści rozmów na naszym serwerze. Zapisujemy wyłącznie statystyki techniczne bez treści (czas odpowiedzi, liczba przetworzonych znaków, ewentualny kod błędu) — przechowujemy je do 12 miesięcy. Żeby chronić czat przed nadużyciami, ograniczamy liczbę pytań z jednego adresu IP: adres zapisujemy wyłącznie w postaci skrótu kryptograficznego (bez możliwości odczytania), a ślad usuwamy po 1 dniu.',
      'Historia rozmowy jest przechowywana tylko w pamięci Twojej przeglądarki (sessionStorage) i znika po zamknięciu karty. Czat nie używa plików cookies.',
      'Pytanie możesz też podyktować. Rozpoznawanie mowy wykonuje Twoja przeglądarka, a nie nasza strona — w Chrome i Edge nagranie jest przetwarzane przez serwery Google lub Microsoft, w Safari przez Apple, zgodnie z ich politykami prywatności. Do nas i do Anthropic trafia wyłącznie rozpoznany tekst.',
      'Nie wpisuj do czatu danych wrażliwych, np. informacji o zdrowiu dziecka, numerów PESEL ani danych innych osób. Czat nie służy do zapisów — zapis zawsze odbywa się w formularzu AIPAX, a przydział do grupy potwierdza biuro Klubu. Asystent AI może się pomylić; w ważnych sprawach zadzwoń: 728 559 101.',
    ],
  },
  {
    heading: '4. Komu przekazujemy dane',
    body: [
      'Dane trafiają wyłącznie do podmiotów, które pomagają nam prowadzić Klub i działają na nasze zlecenie: operatora systemu zapisów AIPAX, dostawcy hostingu strony i poczty (cyber_Folks S.A.), dostawcy skrzynki e-mail Klubu (Google — Gmail), dostawcy bazy danych sklepu (Supabase), dostawcy modelu AI obsługującego czat (Anthropic PBC), dostawcy narzędzia do zarządzania zgodami (Usercentrics A/S — Cookiebot), biura księgowego oraz — w zakresie e-maili — dostawcy skrzynki pocztowej (Google). Po wyrażeniu zgody na cookies dane o korzystaniu ze strony otrzymują także Google (Google Analytics, Google Tag Manager), Microsoft (Microsoft Clarity) i Meta Platforms (Meta Pixel).',
      'Nie sprzedajemy danych i nie udostępniamy ich w celach marketingowych podmiotom trzecim.',
    ],
  },
  {
    heading: '5. Przekazywanie danych poza Europejski Obszar Gospodarczy',
    body: [
      'Część naszych dostawców (Anthropic, Google, Meta, Microsoft, Supabase) ma siedzibę lub serwery w Stanach Zjednoczonych. Przekazanie danych odbywa się na podstawie mechanizmów przewidzianych w rozdziale V RODO — decyzji Komisji Europejskiej w sprawie EU-US Data Privacy Framework (wobec certyfikowanych firm) lub standardowych klauzul umownych zatwierdzonych przez Komisję Europejską. Możesz poprosić nas o kopię stosowanych zabezpieczeń.',
    ],
  },
  {
    heading: '6. Jak długo przechowujemy dane',
    body: [
      'Dane z zapisów — przez czas udziału w zajęciach oraz okres przedawnienia ewentualnych roszczeń. Zamówienia ze sklepu — przez czas realizacji zamówienia oraz okres przedawnienia roszczeń, a dane potrzebne do rozliczeń — przez okres wymagany przepisami podatkowymi (5 lat). Korespondencję — do zakończenia sprawy, nie dłużej niż 2 lata. Zgłoszenia z listy zainteresowanych franczyzą — do wycofania zgody, nie dłużej niż 2 lata od ostatniego kontaktu. Statystyki techniczne czatu — do 12 miesięcy, skrót adresu IP — 1 dzień. Dane statystyczne Google Analytics — zgodnie z okresem ustawionym w usłudze, nie dłużej niż 14 miesięcy. Dane Microsoft Clarity — odtworzenia wizyt do 30 dni, pozostałe statystyki do 13 miesięcy. Wizerunek — do wycofania zgody.',
    ],
  },
  {
    heading: '7. Pliki cookies i usługi zewnętrzne',
    body: [
      'Przy pierwszej wizycie pokazujemy baner Cookiebot, w którym decydujesz, na co się zgadzasz. Pliki niezbędne (zapamiętanie Twojego wyboru w banerze) działają zawsze. Google Analytics, Microsoft Clarity i Meta Pixel uruchamiamy dopiero wtedy, gdy zaakceptujesz odpowiednią kategorię — bez zgody nie ładujemy ich wcale.',
      'Microsoft Clarity pokazuje nam, jak odwiedzający korzystają ze strony: zapisuje ruchy myszy, kliknięcia i przewijanie, z których powstają mapy cieplne i odtworzenia wizyt. Treść wpisywana w formularze jest maskowana i nie trafia do Microsoftu. Używamy tych danych wyłącznie do poprawiania strony. Szczegóły: privacy.microsoft.com.',
      'Filmy w tle i odtwarzacze YouTube ładujemy z domeny youtube-nocookie.com, w trybie ograniczonego śledzenia. Elementy dostarczane przez podmioty zewnętrzne — widget zapisów AIPAX oraz osadzone treści z serwisów społecznościowych (Instagram, TikTok, Facebook) — mogą zapisywać własne pliki cookies zgodnie z politykami tych serwisów.',
      'Swoją decyzję możesz w każdej chwili zmienić lub wycofać — link „Ustawienia cookies" znajduje się w stopce każdej podstrony i poniżej. Plikami cookies możesz też zarządzać w ustawieniach przeglądarki.',
    ],
    cookieButton: true,
  },
  {
    heading: '8. Twoje prawa',
    body: [
      'Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia oraz sprzeciwu wobec przetwarzania opartego na naszym prawnie uzasadnionym interesie (np. czat, korespondencja). Zgodę (np. na cookies statystyczne czy wizerunek) możesz wycofać w każdej chwili — bez wpływu na zgodność z prawem przetwarzania sprzed wycofania. Przysługuje Ci też skarga do Prezesa Urzędu Ochrony Danych Osobowych (uodo.gov.pl).',
      'Podanie danych jest dobrowolne, ale bez danych w formularzu zapisów lub zamówienia nie możemy przyjąć zapisu ani zrealizować zamówienia. Nie podejmujemy wobec Ciebie decyzji opartych wyłącznie na zautomatyzowanym przetwarzaniu — asystent AI tylko odpowiada na pytania, nie decyduje o zapisach ani przydziale do grup.',
    ],
  },
  {
    heading: '9. Zmiany polityki',
    body: [
      'Politykę aktualizujemy, gdy zmienia się zakres przetwarzania danych (np. nowe narzędzia analityczne albo nowy system zapisów). Obowiązująca wersja jest zawsze publikowana pod tym adresem.',
    ],
  },
]

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-background pt-24">
        <section className="mx-auto max-w-3xl px-6 py-16 md:py-24">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-cyan">
            Dokumenty klubu
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-normal leading-none tracking-[0.025em] text-foreground md:text-6xl">
            Polityka prywatności
          </h1>
          <p className="mt-4 text-sm text-muted-foreground">
            Ostatnia aktualizacja: 5 grudnia 2026
          </p>

          <div className="mt-12 space-y-10">
            {SECTIONS.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-bold text-foreground">
                  {section.heading}
                </h2>
                {section.body.map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 40)}
                    className="mt-3 leading-relaxed text-muted-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.cookieButton && (
                  <CookieSettingsButton className="mt-4 cursor-pointer rounded-full border border-border px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-cyan transition-colors hover:border-cyan" />
                )}
              </section>
            ))}
          </div>

          <p className="mt-14 text-sm text-muted-foreground">
            Pytania o dane osobowe? Napisz:{' '}
            <a
              href="mailto:klub.airsquad@gmail.com"
              className="text-cyan underline underline-offset-4"
            >
              klub.airsquad@gmail.com
            </a>{' '}
            albo odwiedź stronę{' '}
            <Link href="/kontakt/" className="text-cyan underline underline-offset-4">
              kontaktu
            </Link>
            .
          </p>
        </section>
      </main>
      <Footer />
    </div>
  )
}
