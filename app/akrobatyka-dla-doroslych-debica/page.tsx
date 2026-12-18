import type { Metadata } from 'next'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { SectionHeader } from '@/components/home/section-header'
import { TrackedEnrolLink } from '@/components/tracked-enrol-link'
import { generateSEOMetadata, StructuredData, Breadcrumb } from '@/lib/seo/metadata'
import { CLUB_CONTACT, DEBICA_ADULT_ENROL_URL, FALLBACK_CITY_PAGES } from '@/lib/content/cities'

// Landing grupy „Akro Dorośli (Dębica)” — decyzja klienta 2026-11-19: osobna
// podstrona do promocji grupy, linkowana z /debica/ (karta grupy + baner).
// Nowy slug, żaden istniejący URL się nie zmienia. Jawny route ma
// pierwszeństwo nad [slug]; wpis w sitemapie dodany ręcznie (app/sitemap.ts).
//
// Dane z formularza kontynuacji AIPAX Dębica (stan 2026-11-19; dzień zmieniony przez klienta 2026-11-26 na wtorek): wtorek
// 19:00–20:15, cena 150 zł (decyzja klienta 2026-12-17 = karnet 4 wejść w AIPAX; wcześniej 160 zł / mies.), planowane rozpoczęcie: grudzień.
const SLUG = '/akrobatyka-dla-doroslych-debica/'
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://airsquad.pl'
const DEBICA = FALLBACK_CITY_PAGES.debica
// Stała lokalnie, NIE import z components/aipax-modal ('use client'): w komponencie
// serwerowym taki import daje referencję klienta zamiast stringa i href się psuje
// (błąd na produkcji 2026-11-26 → 2026-12-05). Ten sam wzorzec co city-view.tsx.
// Własny formularz grupy dorosłych, od razu na kroku 2 — opis przy stałej w cities.ts.
const ENROL_URL = DEBICA_ADULT_ENROL_URL
const GROUP = {
  day: 'Wtorek',
  hours: '19:00–20:15',
  price: '150 zł',
  // Karnet z AIPAX (regulamin treningów dorosłych 2026/27) — nie opłata miesięczna
  pass: 'karnet 4 wejść',
  passValidity: '35 dni',
  single: '40 zł',
  start: 'grudzień 2026',
  place: 'AIR SPACE Dębica',
  address: 'ul. Lwowska 51, Dębica',
}
const HERO_IMAGE = '/images/kadra/kadra-air-camp-piramida-w1600.webp'

export const metadata: Metadata = generateSEOMetadata({
  title: 'Akrobatyka dla dorosłych w Dębicy — nowa grupa od grudnia',
  description:
    'Akrobatyka dla dorosłych w Dębicy: wtorki 19:00–20:15, każdy poziom, także od zera. Stanie na rękach, gwiazda, rundak i pierwsze salto z asekuracją na AirTracku. Zapisy otwarte.',
  canonical: SLUG,
  keywords:
    'akrobatyka dla dorosłych dębica, akrobatyka dorośli, zajęcia dla dorosłych dębica, salto dla dorosłych, air squad dębica',
  ogImage: HERO_IMAGE,
})

const MYTHS = [
  {
    myth: '„Jestem na to za stary/a.”',
    truth: 'Grupa jest dla dorosłych w każdym wieku. Tempo dobieramy do Ciebie, nie do rocznika.',
  },
  {
    myth: '„Nie umiem nawet zrobić gwiazdy.”',
    truth: 'I nie musisz. Zaczynamy od przewrotów, mobilności i bezpiecznych upadków.',
  },
  {
    myth: '„Nie mam formy.”',
    truth: 'Formę budujemy na treningu. Każde ćwiczenie ma łatwiejszą wersję.',
  },
  {
    myth: '„Boję się, że zrobię sobie krzywdę.”',
    truth: 'Miękkie maty AirTrack, asekuracja trenera i progresja krok po kroku. W kadrze jest fizjoterapeuta.',
  },
] as const

const BENEFITS = [
  {
    num: '01',
    title: 'Siła i sprawność bez siłowni',
    desc: 'Pracujesz ciężarem własnego ciała: brzuch, plecy, barki i nogi naraz. Bez liczenia powtórzeń na maszynach.',
    accent: 'var(--blue-deep)',
  },
  {
    num: '02',
    title: 'Mobilność na co dzień',
    desc: 'Mostek, szpagat, otwarte barki. Po tygodniu za biurkiem ciało dostaje to, czego mu brakuje.',
    accent: 'var(--violet-soft)',
  },
  {
    num: '03',
    title: 'Cel, który czuć',
    desc: 'Pierwsze stanie na rękach, pierwszy rundak, pierwsze salto. Postępy widać z miesiąca na miesiąc.',
    accent: 'var(--cyan)',
  },
  {
    num: '04',
    title: 'Wtorkowy reset',
    desc: 'Godzina z kwadransem, w której nie myślisz o pracy. Wychodzisz zmęczony/a, ale z uśmiechem.',
    accent: 'var(--amber)',
  },
] as const

const PATH = [
  { step: 'Start', skills: 'przewroty, świeca, mostek z leżenia, bezpieczne upadki' },
  { step: 'Pierwsze cele', skills: 'stanie na rękach przy ścianie, gwiazda, mostek ze stania z asekuracją' },
  { step: 'Akrobatyka', skills: 'rundak, przerzut w przód z asekuracją, serie na ścieżce AirTrack' },
  { step: 'Dla chętnych', skills: 'flik-flak i salta — zawsze z asekuracją trenera' },
] as const

const SESSION = [
  { min: '15 min', title: 'Rozgrzewka i mobilność', desc: 'Stawy, kręgosłup, nadgarstki — przygotowanie ciała.' },
  { min: '25 min', title: 'Technika', desc: 'Stanie na rękach, mostki, elementy w parach.' },
  { min: '25 min', title: 'Akrobatyka na AirTracku', desc: 'Przewroty, gwiazdy, rundaki i salta z asekuracją.' },
  { min: '10 min', title: 'Rozciąganie', desc: 'Wyciszenie i praca nad gibkością.' },
] as const

const FAQ = [
  {
    question: 'Czy muszę mieć doświadczenie w akrobatyce albo gimnastyce?',
    answer:
      'Nie. Grupa przyjmuje osoby dorosłe na każdym poziomie, także zupełnie początkujące. Trener dobiera wersję każdego ćwiczenia do Twoich możliwości.',
  },
  {
    question: 'Czy jest górna granica wieku?',
    answer:
      'Nie ma. Zajęcia są dla dorosłych w każdym wieku. Jeśli masz przeciwwskazania zdrowotne lub kontuzję, powiedz o tym trenerowi przed pierwszym treningiem.',
  },
  {
    question: 'Kiedy i gdzie odbywają się zajęcia?',
    answer: `We wtorki w godz. ${GROUP.hours}, ${GROUP.place} (${GROUP.address}). Planowane rozpoczęcie: ${GROUP.start} — o dokładnej dacie startu poinformujemy zapisane osoby.`,
  },
  {
    question: 'Ile kosztują zajęcia?',
    answer: `Karnet 4 wejść kosztuje ${GROUP.price} i jest ważny ${GROUP.passValidity} — to cztery wtorkowe treningi. Pojedyncze wejście to ${GROUP.single}. Płacisz przed treningiem: gotówką na miejscu albo przelewem. Wejście zużywa się tylko wtedy, gdy jesteś na treningu, a trening odwołany przez klub go nie zużywa.`,
  },
  {
    question: 'Co zabrać na pierwszy trening?',
    answer:
      'Wygodny strój sportowy bez zamków i guzików (koszulka wpuszczona w spodnie lub legginsy), skarpetki lub bose stopy, wodę. Biżuterię zostaw w domu.',
  },
  {
    question: 'Jak się zapisać?',
    answer: `Przez formularz online AIPAX (grupa „Akro Dorośli (Dębica)”). Pytania: tel. ${CLUB_CONTACT.phoneTrainer}.`,
  },
  {
    question: 'Czy mogę przyjść ze znajomym albo z partnerem/partnerką?',
    answer:
      'Jasne — wiele elementów ćwiczymy w parach, więc trening we dwoje to świetny pomysł. Każda osoba zapisuje się w formularzu osobno.',
  },
] as const

function EnrolButton({ source, className = '' }: { source: string; className?: string }) {
  return (
    <TrackedEnrolLink
      href={ENROL_URL}
      target="_blank"
      rel="noopener noreferrer"
      tracking={{ city: 'debica', type: 'kontynuacja', source }}
      className={`inline-flex items-center justify-center rounded-full bg-gradient-to-r from-blue-deep to-violet-soft px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition-transform hover:scale-[1.03] ${className}`}
    >
      Zarezerwuj miejsce <span aria-hidden className="ml-1.5">→</span>
    </TrackedEnrolLink>
  )
}

export default function AdultAcroDebicaPage() {
  const telHref = `tel:${CLUB_CONTACT.phoneSchema}`
  const breadcrumbs = [
    { name: 'Strona główna', url: '/' },
    { name: 'Dębica', url: '/debica/' },
    { name: 'Akrobatyka dla dorosłych', url: SLUG },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-background">
        <StructuredData
          type="Course"
          data={{
            name: 'Akrobatyka dla dorosłych w Dębicy',
            description: metadata.description,
            url: `${SITE_URL}${SLUG}`,
            image: `${SITE_URL}${HERO_IMAGE}`,
            inLanguage: 'pl',
            provider: { '@type': 'SportsOrganization', name: 'Air Squad', url: SITE_URL },
            offers: {
              '@type': 'Offer',
              category: 'Paid',
              price: 150,
              priceCurrency: 'PLN',
              url: ENROL_URL,
              availability: 'https://schema.org/InStock',
            },
            hasCourseInstance: {
              '@type': 'CourseInstance',
              courseMode: 'Onsite',
              courseSchedule: {
                '@type': 'Schedule',
                byDay: 'https://schema.org/Tuesday',
                startTime: '19:00',
                endTime: '20:15',
                repeatFrequency: 'P1W',
              },
              location: {
                '@type': 'Place',
                name: GROUP.place,
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: 'ul. Lwowska 51',
                  addressLocality: 'Dębica',
                  addressCountry: 'PL',
                },
              },
            },
          }}
        />
        <StructuredData
          type="FAQPage"
          data={{
            mainEntity: FAQ.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
          }}
        />

        {/* HERO — zdjęcie dorosłych (kadra robi piramidę), scrim po lewej */}
        <section className="relative flex min-h-[88vh] items-center overflow-hidden bg-background">
          <div className="absolute inset-0 z-0" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_IMAGE}
              srcSet={`/images/kadra/kadra-air-camp-piramida-w900.webp 900w, ${HERO_IMAGE} 1600w`}
              sizes="100vw"
              alt=""
              className="absolute inset-0 h-full w-full object-cover object-[70%_40%]"
              fetchPriority="high"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, color-mix(in oklch, var(--background) 94%, transparent) 0%, color-mix(in oklch, var(--background) 82%, transparent) 45%, color-mix(in oklch, var(--background) 20%, transparent) 80%, transparent 100%), linear-gradient(180deg, transparent 60%, var(--background) 100%)',
              }}
            />
            {/* Na telefonie zdjęcie leży pod całym tekstem — mocniejsze przyciemnienie */}
            <div className="absolute inset-0 bg-background/70 md:hidden" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-20 pt-32 md:px-10 md:pt-36">
            <Breadcrumb items={breadcrumbs} />
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald/40 bg-emerald/15 px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-emerald">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald" />
              </span>
              Nowa grupa · zapisy otwarte
            </span>
            <SectionHeader
              as="h1"
              kicker="Air Squad Dębica"
              kickerColorClass="text-cyan"
              title="Akrobatyka dla dorosłych"
              gradientPart="w Dębicy."
              titleFontWeight={400}
              gradientFontWeight={400}
              className="mb-6 mt-5"
            />
            <p className="max-w-xl text-lg leading-relaxed text-foreground/90">
              Nigdy nie jest za późno na pierwsze salto. Wtorkowe treningi dla
              dorosłych na każdym poziomie — także od zera — pod okiem trenerów
              Air Squad.
            </p>

            <dl className="mt-7 grid max-w-xl grid-cols-3 gap-2">
              {[
                { k: 'Kiedy', v: `${GROUP.day}`, s: GROUP.hours },
                { k: 'Cena', v: GROUP.price, s: GROUP.pass },
                { k: 'Start', v: 'Grudzień', s: 'zapisz się już teraz' },
              ].map((f) => (
                <div key={f.k} className="rounded-2xl border border-border bg-card/80 px-4 py-3 backdrop-blur">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{f.k}</dt>
                  <dd className="display-bold mt-1 text-xl leading-none text-foreground sm:text-2xl" style={{ fontWeight: 400 }}>
                    {f.v}
                  </dd>
                  <dd className="mt-1 font-mono text-[11px] text-muted-foreground">{f.s}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <EnrolButton source="adult_hero" />
              <a
                href={telHref}
                className="rounded-full border border-border bg-card/80 px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-foreground backdrop-blur transition-colors hover:border-foreground/40"
              >
                ☎ {CLUB_CONTACT.phoneTrainer}
              </a>
            </div>
          </div>
        </section>

        {/* OBIEKCJE — „nie musisz…” */}
        <section className="relative px-6 py-16 md:px-10 md:py-20">
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              kicker="Zanim powiesz „to nie dla mnie”"
              kickerColorClass="text-pink"
              title="Najczęstsze"
              gradientPart="obawy."
              titleFontWeight={400}
              gradientFontWeight={400}
              className="mb-8 md:mb-10"
            />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {MYTHS.map((m) => (
                <div key={m.myth} className="rounded-3xl border border-border bg-card p-6 md:p-7">
                  <p className="display-bold text-2xl text-pink" style={{ fontWeight: 400 }}>
                    {m.myth}
                  </p>
                  <p className="mt-3 leading-relaxed text-foreground">{m.truth}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* KORZYŚCI */}
        <section className="relative px-6 pb-16 md:px-10 md:pb-20">
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              kicker="Co zyskujesz"
              kickerColorClass="text-blue-deep"
              title="Więcej niż"
              gradientPart="trening."
              titleFontWeight={400}
              gradientFontWeight={400}
              className="mb-8 md:mb-10"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {BENEFITS.map((b) => (
                <div key={b.num} className="rounded-3xl border border-border bg-card p-6">
                  <span
                    className="font-[family-name:var(--font-display)] text-4xl leading-none"
                    style={{ color: b.accent, fontWeight: 400 }}
                  >
                    {b.num}
                  </span>
                  <h3 className="display-bold mt-4 text-xl text-foreground" style={{ fontWeight: 500 }}>
                    {b.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ŚCIEŻKA + PLAN TRENINGU */}
        <section className="relative px-6 pb-16 md:px-10 md:pb-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-3 lg:grid-cols-2">
            <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-cyan">Twoja droga</p>
              <h2 className="display-bold mt-2 text-3xl text-foreground" style={{ fontWeight: 400 }}>
                Od przewrotu do salta
              </h2>
              <ol className="mt-6 space-y-5">
                {PATH.map((p, i) => (
                  <li key={p.step} className="flex gap-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cyan font-mono text-xs font-bold text-card">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-foreground">{p.step}</p>
                      <p className="text-sm text-muted-foreground">{p.skills}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-xs text-muted-foreground">
                Każdy idzie własnym tempem — salta nie są obowiązkowe.
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-violet-soft">
                {GROUP.day} · {GROUP.hours}
              </p>
              <h2 className="display-bold mt-2 text-3xl text-foreground" style={{ fontWeight: 400 }}>
                Jak wygląda trening
              </h2>
              <ul className="mt-6 divide-y divide-dashed divide-border">
                {SESSION.map((s) => (
                  <li key={s.title} className="flex gap-4 py-3.5 first:pt-0 last:pb-0">
                    <span className="w-16 shrink-0 font-mono text-xs font-bold text-violet-soft">{s.min}</span>
                    <div>
                      <p className="font-semibold text-foreground">{s.title}</p>
                      <p className="text-sm text-muted-foreground">{s.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* TRENERZY — zaufanie */}
        <section className="relative px-6 pb-16 md:px-10 md:pb-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 overflow-hidden rounded-3xl border border-border bg-card md:grid-cols-2">
            {DEBICA.trainers_image_url && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={DEBICA.trainers_image_url}
                alt="Trenerzy Air Squad w Dębicy"
                loading="lazy"
                className="h-full max-h-[420px] w-full object-cover"
              />
            )}
            <div className="p-6 md:p-8">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blue-deep">Kto prowadzi</p>
              <h2 className="display-bold mt-2 text-3xl text-foreground" style={{ fontWeight: 400 }}>
                Trenerzy, którzy uczą bezpiecznie.
              </h2>
              <ul className="mt-5 space-y-2">
                {(DEBICA.trainers ?? []).map((t) => (
                  <li key={t.name} className="text-foreground">
                    <b className="font-semibold">{t.name}</b>
                    {t.role && <span className="text-muted-foreground"> — {t.role}</span>}
                  </li>
                ))}
              </ul>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Na co dzień prowadzą grupy Air Squad w Dębicy. Wiedzą, jak rozłożyć
                naukę elementu na bezpieczne kroki — także dla dorosłego ciała.
              </p>
            </div>
          </div>
        </section>

        {/* OFERTA + PILNOŚĆ */}
        <section className="relative px-6 pb-16 md:px-10 md:pb-20">
          <div className="mx-auto max-w-6xl rounded-3xl border border-blue-deep/40 bg-gradient-to-br from-blue-deep/20 to-violet-soft/10 p-6 md:p-10">
            <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blue-deep">
                  Start grupy: {GROUP.start}
                </p>
                <h2 className="display-bold mt-2 text-3xl text-foreground md:text-4xl" style={{ fontWeight: 400 }}>
                  Zarezerwuj miejsce, zanim grupa się zapełni.
                </h2>
                <p className="mt-3 max-w-lg leading-relaxed text-muted-foreground">
                  Pracujemy w małych grupach, żeby trener miał czas dla każdego.
                  Zapisz się teraz — o dokładnej dacie pierwszego treningu
                  poinformujemy Cię telefonicznie lub mailowo.
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-6">
                <p className="display-bold text-5xl leading-none text-foreground" style={{ fontWeight: 400 }}>
                  {GROUP.price}
                  <span className="ml-2 font-sans text-base text-muted-foreground">/ 4 wejścia</span>
                </p>
                <ul className="mt-4 space-y-1.5 text-sm text-foreground">
                  <li>✓ karnet ważny {GROUP.passValidity} · pojedyncze wejście {GROUP.single}</li>
                  <li>✓ {GROUP.day.toLowerCase()} {GROUP.hours}</li>
                  <li>✓ {GROUP.place}, maty AirTrack</li>
                  <li>✓ każdy poziom, także od zera</li>
                </ul>
                <EnrolButton source="adult_offer" className="mt-5 w-full" />
                <p className="mt-3 text-center font-mono text-[11px] text-muted-foreground">
                  Pytania? <a href={telHref} className="text-blue-deep hover:underline">{CLUB_CONTACT.phoneTrainer}</a>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="relative px-6 pb-24 md:px-10 md:pb-32">
          <div className="mx-auto max-w-3xl">
            <SectionHeader
              kicker="Pytania"
              kickerColorClass="text-cyan"
              title="Zanim"
              gradientPart="przyjdziesz."
              titleFontWeight={400}
              gradientFontWeight={400}
              className="mb-8"
            />
            <div className="divide-y divide-border rounded-3xl border border-border bg-card">
              {FAQ.map((f) => (
                <details key={f.question} className="group px-6 py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                    {f.question}
                    <span aria-hidden className="text-xl leading-none text-muted-foreground group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{f.answer}</p>
                </details>
              ))}
            </div>
            <p className="mt-8 text-center text-sm text-muted-foreground">
              Szukasz zajęć dla dziecka?{' '}
              <a href="/debica/" className="text-blue-deep hover:underline">
                Zobacz grupy dla dzieci w Dębicy →
              </a>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
