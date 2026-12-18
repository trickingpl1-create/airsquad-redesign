import Link from 'next/link'
import { TrackedEnrolLink } from '@/components/tracked-enrol-link'
import { StructuredData, Breadcrumb } from '@/lib/seo/metadata'
import { SITE_URL } from '@/lib/seo/site'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { SectionHeader } from '@/components/home/section-header'
import { PricingSection } from '@/components/home/pricing-section'
import { CityAipaxCalendar } from '@/components/seo/city-aipax-calendar'
import { CityVideo } from '@/components/seo/city-video'
import { BackgroundVideo } from '@/components/background-video'
import { LoopVideo } from '@/components/loop-video'
import { CoverImage } from '@/components/cover-image'
import { LevelChip, LevelDetails, LevelLegend } from '@/components/seo/level-legend'
import { GROUP_LEVELS, TIER_ORDER, isGroupTier, type GroupTier } from '@/lib/content/levels'
import { CLUB_CONTACT, PAYMENT_INFO } from '@/lib/content/cities'
import { cn } from '@/lib/utils'
import type { CityPage } from '@/lib/types/database'

// Landing miasta (chroniony URL SEO, np. /rzeszow/ — docs/03-mapa-url.md).
// Renderuje wyłącznie przekazane dane (fallback z lib/content/cities.ts albo
// wiersz z DB) — zero zapytań i zero cookies(), żeby strona była statyczna.

const AIPAX_ENROLMENT_BASE = 'https://aipax.pro/pl/external/enrolment-form-v2'

// Własne pętle wideo zamiast YouTube w hero miast — klucz to hero_youtube_id,
// więc gdy ktoś w bazie podmieni film na inny, strona wraca do odtwarzacza
// YouTube zamiast grać nieaktualny plik. Źródło: pionowe shorty 1080×1920
// (18 s); wersja desktopowa to środkowy pas 1080×608 — dokładnie ten kadr,
// który pokazywał powiększony player (330vw), mobilna to cały kadr 720×1280.
// Powód: player YouTube na starcie zmieniał rozmiar (CLS 0,35 na /rzeszow/)
// i ciągnął ~1 MB skryptów; tu jest poster WebP i <video> bez skryptów.
const CITY_HERO_LOOPS: Record<string, string> = {
  yrYqJvyhZLA: 'rzeszow',
  x3iyx0UW76w: 'debica',
  cVqSuMi2WEc: 'jaslo',
}

interface BreadcrumbItem {
  name: string
  url: string
}

interface CityViewProps {
  data: CityPage
  /** Ścieżka, pod którą strona jest renderowana, np. `/rzeszow` */
  currentPath: string
  /** Okruszki nadrzędne (bez strony głównej i bez strony bieżącej) */
  parents?: BreadcrumbItem[]
}

interface CityGroup {
  name: string
  days?: string
  hours?: string
  schedule?: string
  age?: string
  level?: string
  enrolling?: boolean
  /** Nabór bez wolnych miejsc — zapis trafia na listę rezerwową (szary badge) */
  waitlist?: boolean
  /** Poziom z legendy (lib/content/levels.ts) — znaczek na karcie i legenda pod siatką */
  tier?: GroupTier
  /** Własny link zapisu grupy (zamiast formularza naboru/kontynuacji miasta) */
  enrol_url?: string
  /** ID kursu w AIPAX (`eventId`) — link z karty otwiera formularz od razu na
   *  kroku płatności z tą grupą zamiast listy wszystkich zajęć. Musi należeć do
   *  formularza, do którego karta linkuje (nabór vs kontynuacja). */
  aipax_event_id?: string
  /** Link do podstrony grupy (np. landing dla dorosłych) pod kartą */
  more_href?: string
  more_label?: string
}

// Akceptuje nowy kształt fallbacków ({name, days, hours, age, level, enrolling})
// ORAZ stary adminowy ({name, age, schedule, price, trainer}) — wiersze z DB
// edytowane w panelu nie mogą renderować pustych kart.
function normalizeGroups(raw: Record<string, unknown>[] = []): CityGroup[] {
  return raw
    .map((g) => ({
      name: String(g.name ?? ''),
      days: g.days ? String(g.days) : undefined,
      hours: g.hours ? String(g.hours) : undefined,
      schedule: g.schedule ? String(g.schedule) : undefined,
      age: g.age ? String(g.age) : undefined,
      level: g.level ? String(g.level) : undefined,
      enrolling: Boolean(g.enrolling),
      waitlist: Boolean(g.waitlist),
      tier: isGroupTier(g.tier) ? g.tier : undefined,
      enrol_url: g.enrol_url ? String(g.enrol_url) : undefined,
      aipax_event_id: g.aipax_event_id ? String(g.aipax_event_id) : undefined,
      more_href: g.more_href ? String(g.more_href) : undefined,
      more_label: g.more_label ? String(g.more_label) : undefined,
    }))
    .filter((g) => g.name)
}

const CROSS_LINKS = [
  { href: '/akrobatyka/', label: 'Akrobatyka' },
  { href: '/tricking-akademia/', label: 'Tricking' },
  { href: '/tumbling/', label: 'Tumbling' },
  { href: '/letni/', label: 'Air Camp — obozy' },
  { href: '/grafik/', label: 'Grafik zajęć' },
  { href: '/trenerzy/', label: 'Trenerzy' },
] as const

// Krótka forma dni na kartę „Treningi" (np. „pon – pt", „pon · śr · pt") jako
// wartość, a pełny `training_days_label` zostaje szczegółem pod spodem. Dane mają
// tylko długą formę, więc skracamy w locie. Gdy wzorca nie rozpoznamy → null,
// wtedy karta pokazuje samą długą formę (bez rozjazdu z resztą pasków).
function abbrevDay(word: string): string | null {
  const s = word.trim().toLowerCase()
  if (s.startsWith('poniedział')) return 'pon'
  if (s.startsWith('wtor')) return 'wt'
  if (s.startsWith('środ') || s.startsWith('srod')) return 'śr'
  if (s.startsWith('czwart')) return 'czw'
  if (s.startsWith('piąt') || s.startsWith('piat')) return 'pt'
  if (s.startsWith('sobot') || s.startsWith('sobó')) return 'sob'
  if (s.startsWith('niedziel')) return 'niedz'
  return null
}

function shortTrainingDays(label: string): string | null {
  const range = label.match(/od\s+(\p{L}+)\s+do\s+(\p{L}+)/iu)
  if (range) {
    const a = abbrevDay(range[1])
    const b = abbrevDay(range[2])
    if (a && b) return `${a} – ${b}`
  }
  const parts = label
    .split(/,|\bi\b/iu)
    .map((p) => abbrevDay(p))
    .filter((x): x is string => Boolean(x))
  return parts.length ? parts.join(' · ') : null
}

export function CityPageView({ data: city, currentPath, parents = [] }: CityViewProps) {
  const cityName = city.city_name ?? city.h1_title.replace(/^Akrobatyka\s+/i, '')
  const cityLocative = city.city_locative ?? cityName
  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Strona główna', url: '/' },
    ...parents,
    { name: cityName, url: currentPath },
  ]

  const groups = normalizeGroups(city.groups_info)
  // Poziomy obecne w tym mieście, w kolejności legendy — legenda pokazuje tylko je.
  const groupTiers = TIER_ORDER.filter((t) => groups.some((g) => g.tier === t))
  const faqItems = (city.faq ?? [])
    .map((item) => ({
      question: String(item.question ?? ''),
      answer: String(item.answer ?? ''),
    }))
    .filter((f) => f.question && f.answer)
  const trainingDays = city.training_days_label ?? [...new Set(groups.map((g) => g.days).filter(Boolean))].join(', ')
  // Wiersz szczegółu pod wartością „Treningi": własny `training_days_detail`
  // (np. Dębica: „otwarte od poniedziałku do piątku"), a gdy go brak — pełny
  // `trainingDays`, ale tylko jeśli wartość główną skrócono (inaczej dublowałby
  // ten sam tekst pod spodem).
  const trainingDaysDetail =
    city.training_days_detail ?? (shortTrainingDays(trainingDays) ? trainingDays : null)

  // Treść hero wyniesiona, bo używają jej dwa układy: pełne tło (miasta z
  // wideo YT — jak hero na stronie głównej) oraz obramowany kafelek (reszta).
  const heroBody = (
    <div className="relative z-10 max-w-2xl px-8 py-14 md:px-14 md:py-16">
      {/* whitespace-nowrap + mniejszy font na mobile: długie nazwy sal
          (np. "Podkarpackie Centrum Sportów Walki") mieszczą się w jednej linii */}
      <span className="inline-block whitespace-nowrap rounded-full bg-primary px-3 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.06em] text-primary-foreground md:px-4 md:text-[11px] md:tracking-[0.1em]">
        {city.hall?.name ?? `Air Squad · ${cityName}`}
      </span>
      <h1 className="display-bold mt-6 text-5xl text-foreground md:text-7xl" style={{ fontWeight: 400 }}>
        {city.h1_title}
      </h1>
      {city.hero_content && (
        <div
          className="mt-4 max-w-xl text-base leading-relaxed text-foreground/80 md:text-lg [&_strong]:text-foreground"
          dangerouslySetInnerHTML={{ __html: city.hero_content }}
        />
      )}
      <div className="mt-7 flex flex-wrap gap-3">
        <a
          href="#zapisy"
          className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition-transform hover:-translate-y-0.5"
          style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)' }}
        >
          Zapisz dziecko {cityLocative} <span aria-hidden>→</span>
        </a>
        <Link
          href="/grafik/"
          className="inline-flex items-center gap-2 rounded-full border border-foreground/35 px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-cyan hover:text-cyan"
        >
          Sprawdź grafik
        </Link>
      </div>
      <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em] text-foreground/65">
        {city.hall && <span>◆ {city.hall.address}</span>}
        <span>◆ profesjonalna sala</span>
        <span>◆ 2 trenerów na grupie</span>
      </div>
    </div>
  )

  // Pasek info też wyniesiony: w miastach z wideo YT renderuje się WEWNĄTRZ
  // hero (wideo jest tłem także pod kafelkami — jak na stronie głównej),
  // w pozostałych jako osobna sekcja pod kafelkiem hero.
  // Pasek info w stylu „pigułka kategorii + wartość + szczegół" (wariant 3b,
  // akceptacja użytkownika 2026-09-22). Kolor niesie znaczenie: fioletowa
  // pigułka = informacja (Sala/Treningi/Grupy), cyjan = jedyna akcja w pasku
  // (Kontakt/telefon) — karta kontaktu ma też cyjanową ramkę. Pigułka zastępuje
  // ikonę i pełni rolę etykiety, więc z nazwy sali zdejmujemy wiodące „Sala "
  // — inaczej wychodzi „SALA · Sala AIR SPACE…". `min-h` + justify-center
  // wyrównuje karty niezależnie od liczby linii (długa nazwa sali w Bieczu vs
  // krótkie sąsiadki). Na mobile jedna kolumna — przy dwóch zostaje za mało
  // miejsca na tekst obok pigułki.
  const hallTitle = city.hall?.name.replace(/^Sala\s+/i, '')
  const infoBar = (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {city.hall && (
        <div className="flex min-h-[74px] flex-col justify-center rounded-2xl border border-border bg-card px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="shrink-0 rounded-full bg-primary/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-violet-soft">
              Sala
            </span>
            <p className="min-w-0 text-sm font-medium text-foreground">{hallTitle}</p>
          </div>
          <p className="mt-1.5 break-words font-mono text-[11px] text-muted-foreground">{city.hall.address}</p>
        </div>
      )}
      {trainingDays && (
        <div className="flex min-h-[74px] flex-col justify-center rounded-2xl border border-border bg-card px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="shrink-0 rounded-full bg-primary/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-violet-soft">
              Treningi
            </span>
            <p className="min-w-0 text-sm font-medium text-foreground">
              {shortTrainingDays(trainingDays) ?? trainingDays}
            </p>
          </div>
          {trainingDaysDetail && (
            <p className="mt-1.5 break-words font-mono text-[11px] text-muted-foreground">{trainingDaysDetail}</p>
          )}
        </div>
      )}
      <div className="flex min-h-[74px] flex-col justify-center rounded-2xl border border-border bg-card px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="shrink-0 rounded-full bg-primary/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-violet-soft">
            Grupy
          </span>
          <p className="min-w-0 text-sm font-medium text-foreground">Małe grupy</p>
        </div>
        <p className="mt-1.5 break-words font-mono text-[11px] text-muted-foreground">
          {city.group_ratio_label ?? 'dzieci · młodzież · dorośli'}
        </p>
      </div>
      <div className="flex min-h-[74px] flex-col justify-center rounded-2xl border border-cyan/35 bg-card px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="shrink-0 rounded-full bg-cyan/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-cyan">
            Kontakt
          </span>
          <p className="min-w-0 text-sm font-medium text-foreground">
            <a href={`tel:+48${CLUB_CONTACT.phone.replace(/\s/g, '')}`} className="text-cyan hover:underline">
              {CLUB_CONTACT.phone}
            </a>
          </p>
        </div>
        <p className="mt-1.5 break-words font-mono text-[11px] text-muted-foreground">{CLUB_CONTACT.email}</p>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-background pt-24">
        <StructuredData
          type="SportsActivityLocation"
          data={{
            name: city.h1_title,
            description: city.meta_description,
            url: `${SITE_URL}${currentPath}/`,
            image: city.hero_image_url ? `${SITE_URL}${city.hero_image_url}` : undefined,
            telephone: CLUB_CONTACT.phoneSchema,
            email: CLUB_CONTACT.email,
            address: city.hall
              ? {
                  '@type': 'PostalAddress',
                  streetAddress: city.hall.address,
                  addressLocality: city.hall.city,
                  addressCountry: 'PL',
                }
              : undefined,
            sport: 'Akrobatyka',
            parentOrganization: {
              '@type': 'SportsOrganization',
              name: 'Air Squad',
              url: SITE_URL,
            },
          }}
        />
        {faqItems.length > 0 && (
          <StructuredData
            type="FAQPage"
            data={{
              mainEntity: faqItems.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            }}
          />
        )}

        {/* relative z-10: przy przypiętym wideo (miasta z YT) okruszki muszą
            malować się NAD filmem — statyczny element wpadłby pod fixed z-0. */}
        <div className="container relative z-10 mx-auto px-4 pt-6">
          <Breadcrumb items={breadcrumbs} />
        </div>

        {/* Hero — z wideo YT renderuje się jak na stronie głównej: wideo jako
            pełne tło na całą szerokość viewportu, bez obramowanej karty, treść
            w kontenerze na wierzchu. Pozostałe miasta: kafelek jak dotąd. */}
        <section className={city.hero_youtube_id ? 'relative overflow-hidden bg-background' : 'container mx-auto px-4'}>
          <div className={city.hero_youtube_id ? 'relative' : 'relative overflow-hidden rounded-3xl border border-primary/40'}>
            {city.hero_youtube_id ? (
              <>
                {/* Wideo jak na stronie głównej: FIXED do viewportu (paralaksa).
                    Podczas przewijania film stoi w miejscu i prześwituje za
                    przezroczystymi sekcjami (pasek info, grupy), aż zakryje go
                    wrapper bg-background zaczynający się od „Gdzie trenujemy".
                    Rozmiar w jednostkach viewportu: 330vw → środkowa pionowa
                    rolka (9:16) playera 16:9 kryje szerokość ekranu, 178vh →
                    wysokość na wąskich/wysokich ekranach (playerW·9/16 ≥ 100vh).
                    Kierunkowy gradient z --hero-scrim daje czytelność treści
                    w obu motywach. */}
                <div aria-hidden className="fixed inset-0 z-0 overflow-hidden">
                  {CITY_HERO_LOOPS[city.hero_youtube_id] ? (
                    <LoopVideo
                      src={`/video/city-${CITY_HERO_LOOPS[city.hero_youtube_id]}`}
                      mobileSrc={`/video/city-${CITY_HERO_LOOPS[city.hero_youtube_id]}-mobile`}
                      poster={`/video/city-${CITY_HERO_LOOPS[city.hero_youtube_id]}-poster.webp`}
                      mobilePoster={`/video/city-${CITY_HERO_LOOPS[city.hero_youtube_id]}-poster-mobile.webp`}
                      className="absolute inset-0"
                    />
                  ) : (
                    <>
                      {/* Poster pod iframe'em na czas ładowania playera */}
                      {city.hero_image_url && (
                        <CoverImage src={city.hero_image_url} sizes="100vw" priority />
                      )}
                      <BackgroundVideo
                        youtubeId={city.hero_youtube_id}
                        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border-0"
                        style={{ width: 'max(330vw, 178vh)', aspectRatio: '16 / 9' }}
                      />
                    </>
                  )}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(90deg, var(--hero-scrim) 0%, color-mix(in oklch, var(--hero-scrim) 82%, transparent) 44%, color-mix(in oklch, var(--hero-scrim) 14%, transparent) 100%), linear-gradient(180deg, transparent 58%, color-mix(in oklch, var(--hero-scrim) 55%, transparent) 100%)',
                    }}
                  />
                </div>
              </>
            ) : city.hero_video_url ? (
              <>
                <div aria-hidden className="absolute inset-0" style={{ backgroundColor: 'var(--hero-scrim)' }} />
                <video
                  aria-hidden
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster={city.hero_image_url ?? undefined}
                  src={city.hero_video_url}
                  className="hero-media-fade absolute inset-y-0 right-0 h-full w-full object-cover md:w-3/4"
                />
              </>
            ) : (
              city.hero_image_url && (
                <>
                  <div aria-hidden className="absolute inset-0" style={{ backgroundColor: 'var(--hero-scrim)' }} />
                  <div
                    aria-hidden
                    className="hero-media-fade absolute inset-y-0 right-0 w-full overflow-hidden md:w-3/4"
                  >
                    <CoverImage
                      src={city.hero_image_url}
                      position={city.hero_image_position ?? 'center'}
                      fit={city.hero_image_size === 'contain' ? 'contain' : 'cover'}
                      priority
                    />
                  </div>
                </>
              )
            )}
            {city.hero_youtube_id ? (
              <div className="container relative z-10 mx-auto px-4">
                {heroBody}
                {/* Kafelki info nad wideo — film jest tłem od góry hero aż
                    pod ten pasek, jak na stronie głównej. */}
                <div className="pb-12">{infoBar}</div>
              </div>
            ) : (
              heroBody
            )}
          </div>
        </section>

        {/* Pasek info — tylko dla miast bez wideo YT; z wideo renderuje się
            wewnątrz hero (patrz `infoBar` wyżej). */}
        {!city.hero_youtube_id && (
          <section className="container mx-auto px-4 pt-4">{infoBar}</section>
        )}

        {/* Grupy treningowe — `relative`: sekcja jest przezroczysta (film
            prześwituje pod kartami), ale jej treść musi malować się nad
            fixed z-0 — jak CitiesSection na stronie głównej. */}
        {groups.length > 0 && (
          <section className="container relative mx-auto px-4 pt-16">
            <SectionHeader
              kicker={`Grafik zajęć · ${cityName}`}
              kickerColorClass="text-cyan"
              title="Którą grupę"
              gradientPart="wybrać?"
              titleFontWeight={400}
              gradientFontWeight={400}
              className="mb-8 md:mb-10"
            />
            <div id="grupy-siatka" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {groups.map((group) => {
                // Grupy kontynuujące (bez `enrolling`) zapisują się przez osobny
                // formularz kontynuacji, jeśli miasto go ma.
                const groupFormId = group.enrolling
                  ? city.aipax_form_id
                  : (city.aipax_form_id_continuation ?? city.aipax_form_id)
                // Z `aipax_event_id` formularz startuje od razu na kroku płatności
                // z wybraną grupą; bez niego (karty zwijające warianty 2x/3x w tyg.)
                // — na liście zajęć formularza.
                const enrolUrl = group.enrol_url
                  ?? (groupFormId
                    ? `${AIPAX_ENROLMENT_BASE}/${groupFormId}${group.aipax_event_id ? `?eventId=${group.aipax_event_id}` : ''}`
                    : '#zapisy')
                const isExternal = Boolean(group.enrol_url || groupFormId)
                const T = group.tier ? GROUP_LEVELS[group.tier] : null
                // Karta = obudowa (podświetlenie z legendy) + link do AIPAX + osobne
                // „Co ćwiczymy”. <details> nie może siedzieć w <a> — klik w podsumowanie
                // otwierałby formularz zamiast rozwijać listę.
                return (
                  <div
                    key={group.name}
                    data-tier={group.tier}
                    className={cn(
                      'flex flex-col rounded-3xl border transition-[transform,opacity,box-shadow] duration-200 hover:-translate-y-1 data-[dim=true]:opacity-30 data-[hl=true]:ring-2',
                      T?.tone.ring,
                      group.enrolling && !group.waitlist ? 'border-emerald/45 bg-emerald/5' : 'border-border bg-card'
                    )}
                  >
                  <TrackedEnrolLink
                    href={enrolUrl}
                    {...(isExternal
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {})}
                    tracking={
                      isExternal
                        ? {
                            city: city.slug,
                            type: group.enrolling ? 'nabor' : 'kontynuacja',
                            source: 'city_group',
                          }
                        : undefined
                    }
                    className="group block p-6 pb-4"
                  >
                    <span className="flex flex-wrap items-center gap-2">
                      {group.enrolling && group.waitlist ? (
                        <span className="rounded-full bg-muted px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                          Zapisy na listy rezerwowe
                        </span>
                      ) : group.enrolling ? (
                        <span className="rounded-full bg-emerald px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-950">
                          Nabór — wolne miejsca
                        </span>
                      ) : (
                        <span className="py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                          Kontynuacja
                        </span>
                      )}
                      {group.tier && <LevelChip tier={group.tier} />}
                    </span>
                    <p className="display-bold mt-4 text-xl text-foreground" style={{ fontWeight: 500 }}>
                      {group.name}
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {group.schedule ?? [group.days, group.hours].filter(Boolean).join(' — ')}
                    </p>
                    {(group.age || group.level) && (
                      <p className="mt-1 font-mono text-xs text-cyan/80">
                        {[group.age, group.level].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p className="mt-3 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-primary transition-colors group-hover:text-primary/80">
                      Zapisz się <span aria-hidden>→</span>
                    </p>
                  </TrackedEnrolLink>
                  {group.more_href && (
                    <a
                      href={group.more_href}
                      className="mx-6 mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-blue-deep hover:underline"
                    >
                      {group.more_label ?? 'Więcej o grupie'} <span aria-hidden>→</span>
                    </a>
                  )}
                  {group.tier && <LevelDetails tier={group.tier} />}
                  </div>
                )
              })}
            </div>
            {/* text-accent zamiast text-muted-foreground — notka ginęła.
                Spośród akcentów tylko `accent` (królewski błękit) trzyma
                kontrast WCAG AA w obu motywach (≈6.4:1 ciemny, ≈4.9:1 jasny);
                cyan/pink/emerald padają w jasnym, primary w ciemnym. */}
            <p className="mt-4 font-sans text-[13px] leading-snug text-accent">
              ↳ O przydziale do grupy ostatecznie decyduje trener · tel. {CLUB_CONTACT.phoneTrainer}
            </p>
            {city.promo && (
              <a
                href={city.promo.href}
                className="group mt-8 flex flex-col gap-4 rounded-3xl border border-blue-deep/40 bg-gradient-to-br from-blue-deep/20 to-violet-soft/10 p-6 transition-transform hover:-translate-y-1 md:flex-row md:items-center md:justify-between md:p-8"
              >
                <span>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blue-deep">
                    {city.promo.kicker}
                  </span>
                  <span className="display-bold mt-1 block text-3xl text-foreground" style={{ fontWeight: 400 }}>
                    {city.promo.title}
                  </span>
                  <span className="mt-1 block text-muted-foreground">{city.promo.text}</span>
                </span>
                <span className="shrink-0 self-start rounded-full bg-gradient-to-r from-blue-deep to-violet-soft px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white md:self-center">
                  {city.promo.cta} <span aria-hidden>→</span>
                </span>
              </a>
            )}
            {groupTiers.length > 0 && <LevelLegend tiers={groupTiers} gridId="grupy-siatka" />}
          </section>
        )}

        {/* Od tej sekcji w dół pełne, kryjące tło: w miastach z wideo YT
            zasłania ono przypięty (fixed) film z hero — dokładnie tu kończy
            się paralaksa, jak na stronie głównej. */}
        <div className={city.hero_youtube_id ? 'relative bg-background' : undefined}>
        {/* Sala + trenerzy */}
        {(city.hall || city.trainers?.length) && (
          <section className="container mx-auto grid gap-4 px-4 pt-14 md:grid-cols-2">
            {city.hall && (
              <div className="overflow-hidden rounded-3xl border border-border bg-card">
                {city.hall.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={city.hall.image_url}
                    alt={`${city.hall.name} — sala treningowa`}
                    loading="lazy"
                    decoding="async"
                    className="h-56 w-full object-cover"
                  />
                )}
                <div className="p-6">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-amber">
                    Gdzie trenujemy
                  </p>
                  <h2 className="display-bold mt-2 text-2xl text-foreground" style={{ fontWeight: 500 }}>
                    {city.hall.name}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {city.hall.address}, {city.hall.city}
                  </p>
                  {city.hall.note && (
                    <p className="mt-2 text-sm text-muted-foreground">{city.hall.note}</p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-3">
                    {city.hall.routes && city.hall.routes.length > 0 ? (
                      city.hall.routes.map((route) => (
                        <a
                          key={route.label}
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(route.mapQuery)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            'inline-flex items-center gap-2 rounded-full border px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] transition-colors',
                            route.color === 'primary'
                              ? 'border-primary/40 text-primary hover:bg-primary/10'
                              : 'border-amber/40 text-amber hover:bg-amber/10',
                          )}
                        >
                          Wyznacz trasę — {route.label} <span aria-hidden>↗</span>
                        </a>
                      ))
                    ) : (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city.hall.mapQuery)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-amber/40 px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-amber transition-colors hover:bg-amber/10"
                      >
                        Wyznacz trasę (Google Maps) <span aria-hidden>↗</span>
                      </a>
                    )}
                  </div>
                  {city.hall.mapQuery && !city.hall.hideMap && (
                    <div className="mt-4 overflow-hidden rounded-2xl border border-border">
                      <iframe
                        src={`https://www.google.com/maps?q=${encodeURIComponent(city.hall.mapQuery)}&output=embed`}
                        title={`Mapa — ${city.hall.name}`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="h-48 w-full border-0"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
            {city.trainers && city.trainers.length > 0 && (
              <div className="overflow-hidden rounded-3xl border border-border bg-card">
                {city.trainers_image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={city.trainers_image_url}
                    alt={`Trenerzy Air Squad — ${cityName}`}
                    loading="lazy"
                    decoding="async"
                    className="h-56 w-full object-cover object-top"
                  />
                )}
                <div className="p-6">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-pink">
                    Trenerzy sekcji
                  </p>
                  <h2 className="display-bold mt-2 text-2xl text-foreground" style={{ fontWeight: 500 }}>
                    Kadra {cityName}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {city.trainers.map((t) => t.name).join(' · ')}
                  </p>
                  <Link
                    href="/trenerzy/"
                    className="mt-4 inline-block font-mono text-xs text-cyan hover:underline"
                  >
                    Poznaj całą kadrę → /trenerzy/
                  </Link>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Opis dyscyplin (oryginalna treść) */}
        {city.main_content && (
          <section className="container mx-auto px-4 pt-10">
            {/* `rich-text` (globals.css) zamiast `prose` — wtyczka typografii nie
                jest zainstalowana, więc klasy prose nic nie robiły. */}
            <div
              className="rich-text max-w-3xl text-foreground/80"
              dangerouslySetInnerHTML={{ __html: city.main_content }}
            />
          </section>
        )}

        {/* Pierwszy trening + FAQ */}
        <section className="container mx-auto grid gap-4 px-4 pt-10 md:grid-cols-2">
          {city.first_training && city.first_training.length > 0 && (
            <div className="rounded-3xl border border-border bg-card p-6">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-emerald">
                Jak wygląda pierwszy trening
              </p>
              <ol className="mt-4 space-y-3">
                {city.first_training.map((step, i) => (
                  <li key={step.title} className="flex gap-3 text-sm text-foreground/80">
                    <span className="font-mono text-xs font-bold text-emerald">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>
                      <strong className="font-medium text-foreground">{step.title}</strong>{' '}
                      — {step.desc}
                    </span>
                  </li>
                ))}
              </ol>
              {city.benefits && city.benefits.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {city.benefits.map((benefit) => (
                    <span
                      key={benefit}
                      className="rounded-full border border-cyan/30 px-3 py-1 font-mono text-[11px] text-cyan"
                    >
                      {benefit}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
          {faqItems.length > 0 && (
            <div className="rounded-3xl border border-border bg-card p-6">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-pink">
                Najczęstsze pytania rodziców
              </p>
              <div className="mt-3 divide-y divide-border">
                {faqItems.map((faq) => (
                  <details key={faq.question} className="group py-3">
                    <summary className="cursor-pointer list-none text-sm font-medium text-foreground transition-colors hover:text-cyan [&::-webkit-details-marker]:hidden">
                      <span aria-hidden className="mr-2 inline-block transition-transform group-open:rotate-90">
                        ▸
                      </span>
                      {faq.question}
                    </summary>
                    <p className="mt-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          )}
        </section>


        {/* Cennik */}
        <PricingSection
          hidePlans={city.pricing_hide_plans}
          hideDropIns={city.pricing_hide_drop_ins}
          featureOverrides={city.pricing_feature_overrides}
          popularPlan={city.pricing_popular_plan}
        />

        {/* Zajawki + zapisy */}
        <section id="zapisy" className="container mx-auto grid gap-4 px-4 pt-12 md:grid-cols-2">
          {city.videos && city.videos.length > 0 && (
            <div>
              <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-cyan">
                Nasze zajawki
              </p>
              <CityVideo
                url={city.videos[0].url}
                poster={city.videos[0].poster}
                label={city.videos[0].label}
              />
            </div>
          )}
          <div className={city.videos && city.videos.length > 0 ? '' : 'md:col-span-2'}>
            <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-emerald">
              Zapisz dziecko {cityLocative}
              {city.aipax_form_id_continuation ? ' — nabór (nowe osoby)' : ''}
            </p>
            <div className="overflow-hidden rounded-3xl border-2 border-dashed border-emerald/50 bg-emerald/5">
              <CityAipaxCalendar
                formId={city.aipax_form_id}
                cityName={cityName}
                view={city.aipax_embed_view}
              />
            </div>
            <p className="mt-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
              {PAYMENT_INFO.deadline} {PAYMENT_INFO.lateFee} {PAYMENT_INFO.account} Pytania:{' '}
              {CLUB_CONTACT.phone} · {CLUB_CONTACT.email}
            </p>
          </div>
        </section>

        {/* Drugi kalendarz AIPAX — kontynuacja zajęć (tylko miasta z osobnym formularzem) */}
        {city.aipax_form_id_continuation && (
          <section className="container mx-auto px-4 pt-12">
            <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-cyan">
              Kontynuacja zajęć — dla już trenujących
            </p>
            <div className="overflow-hidden rounded-3xl border-2 border-dashed border-cyan/50 bg-cyan/5">
              <CityAipaxCalendar
                formId={city.aipax_form_id_continuation}
                cityName={`${cityName} — kontynuacja`}
                view={city.aipax_embed_view}
              />
            </div>
          </section>
        )}

        {/* Cross-linki */}
        <section className="container mx-auto px-4 pb-20 pt-12">
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Zobacz też:
            </span>
            {CROSS_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full border border-cyan/30 px-4 py-1.5 font-mono text-[11px] text-cyan transition-colors hover:bg-cyan/10"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
