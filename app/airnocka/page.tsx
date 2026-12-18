import type { Metadata } from 'next'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { SectionHeader } from '@/components/home/section-header'
import { LoopVideo } from '@/components/loop-video'
import { YouTubeFacade } from '@/components/youtube-facade'
import { generateSEOMetadata } from '@/lib/seo/metadata'
import { CLUB_CONTACT } from '@/lib/content/cities'

// Dedykowana, stylizowana podstrona AkroNocek (slug /airnocka) — zastępuje
// generyczny EventView, bo klient chciał hero z filmem w tle i layout spójny
// z resztą serwisu (decyzja 2026-10-13). Dlatego AIRNOCKA_EVENT NIE jest już
// w FALLBACK_EVENTS — ten jawny route ma pierwszeństwo nad [slug], a dublowanie
// ścieżki wywaliłoby build eksportu statycznego. Wpis w sitemapie dodany ręcznie
// (app/sitemap.ts). Strona evergreen: bez stałej daty, kieruje do trenera.

export const metadata: Metadata = generateSEOMetadata({
  title: 'AkroNocki — klubowa noc na sali treningowej',
  description:
    'AkroNocki Air Squad — noc na sali dla członków klubu: wieczorny i poranny trening, integracja, dyskoteka, karaoke i wspólny film. Zapytaj trenera o najbliższy termin.',
  canonical: '/airnocka/',
  keywords: 'akronocki, air squad, noc na sali, integracja klubowa, akrobatyka',
})

const ATTRACTIONS = [
  {
    num: '01',
    title: 'Trening wieczorem i rano',
    desc: 'Dwie luźniejsze, zabawowe sesje na macie w gronie klubowiczów — bez presji, za to z dużą dawką frajdy.',
    accent: 'var(--blue-deep)',
  },
  {
    num: '02',
    title: 'Dyskoteka i karaoke',
    desc: 'Gdy kończymy ćwiczyć, sala zamienia się w parkiet. Muzyka, taniec i wspólne karaoke do późna.',
    accent: 'var(--violet-soft)',
  },
  {
    num: '03',
    title: 'Wspólny film i nocowanie',
    desc: 'Seans z przekąskami i nocleg na sali. Rano śniadanie i druga sesja treningu przed powrotem do domu.',
    accent: 'var(--cyan)',
  },
] as const

const BRING = [
  'śpiwór albo koc i poduszka',
  'śmieszna piżama (mile widziana)',
  'wygodny strój do ćwiczeń',
  'przybory toaletowe',
  'dobry humor',
] as const

const TERMINY: {
  day: string
  year: string
  weekday: string
  city: string
  soldOut: boolean
  spots?: string
}[] = [
  { day: '21.11', year: '2026', weekday: 'sobota', city: 'AIRSPACE Rzeszów', soldOut: false, spots: 'Zapisy otwarte' },
]

export default function AirNockaPage() {
  const telHref = `tel:+48${CLUB_CONTACT.phoneTrainer.replace(/\s/g, '')}`

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-background">
        {/* HERO z filmem w tle — wideo wypełnia cały obszar sekcji */}
        <section className="relative flex min-h-[88vh] items-center overflow-hidden bg-background">
          <div className="absolute inset-0 z-0" aria-hidden="true">
            {/* Własna 16-sekundowa pętla zamiast iframe'a YouTube (jak hero strony
                głównej i miast): bez ~1 MB JS playera, ciasteczek i zgody
                marketingowej. Pliki w public/video/hero-airnocka*. */}
            <LoopVideo
              priority
              src="/video/hero-airnocka"
              mobileSrc="/video/hero-airnocka-mobile"
              poster="/video/hero-airnocka-poster.webp"
              mobilePoster="/video/hero-airnocka-poster-mobile.webp"
              className="pointer-events-none absolute inset-0"
            />
            {/* Lekki scrim: po lewej dla czytelności tekstu, na samym dole
                delikatne wtopienie w tło — wideo pozostaje widoczne w całym hero. */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, color-mix(in oklch, var(--background) 82%, transparent) 0%, color-mix(in oklch, var(--background) 34%, transparent) 42%, transparent 70%), linear-gradient(180deg, transparent 58%, color-mix(in oklch, var(--background) 68%, transparent) 88%, var(--background) 100%)',
              }}
            />
            <div
              aria-hidden
              className="halftone-overlay absolute inset-0 text-blue-deep opacity-[0.05]"
            />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-24 md:px-10 md:py-28">
            <SectionHeader
              as="h1"
              kicker="Wydarzenie klubowe"
              kickerColorClass="text-cyan"
              title="AkroNocki"
              gradientPart="noc na sali."
              titleFontWeight={400}
              gradientFontWeight={400}
              tone="on-photo"
              className="mb-6"
            />
            <p className="max-w-2xl text-lg leading-relaxed text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
              Cała noc spędzona razem na sali treningowej. Wieczorem i rano
              trenujemy, a między sesjami jest czas na dyskotekę, karaoke i
              wspólny film. Wydarzenie tylko dla członków klubu Air Squad.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#terminy"
                className="rounded-full bg-gradient-to-r from-blue-deep to-violet-soft px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition-transform hover:scale-[1.03]"
              >
                Zapytaj o termin
              </a>
            </div>
          </div>
        </section>

        {/* NAJBLIŻSZE TERMINY — banery „bilety" (Wariant A) */}
        <section
          id="terminy"
          className="relative scroll-mt-24 px-6 py-14 md:px-10 md:py-16"
        >
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              kicker="Zapisy na AkroNocki"
              kickerColorClass="text-blue-deep"
              title="Najbliższe"
              gradientPart="terminy."
              titleFontWeight={400}
              gradientFontWeight={400}
              className="mb-8 md:mb-10"
            />
            <div className="space-y-4">
              {TERMINY.map((t) => (
                <div
                  key={t.city}
                  className={`flex flex-col overflow-hidden rounded-3xl border border-border bg-card md:flex-row md:items-stretch ${
                    t.soldOut ? 'opacity-70' : ''
                  }`}
                >
                  <div className="flex flex-col justify-center border-b border-dashed border-white/15 px-6 py-5 md:w-[172px] md:shrink-0 md:border-b-0 md:border-r md:px-7">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      {t.weekday}
                    </span>
                    <span
                      className="font-[family-name:var(--font-display)] text-4xl leading-none text-blue-deep md:text-5xl"
                      style={{ fontWeight: 400 }}
                    >
                      {t.day}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {t.year}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-center px-6 py-5 md:px-7">
                    <span
                      className="display-bold text-2xl text-foreground"
                      style={{ fontWeight: 400 }}
                    >
                      {t.city}
                    </span>
                    <span className="mt-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-blue-deep">
                      AkroNocka · noc na sali
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 px-6 pb-5 md:px-7 md:py-5">
                    {t.soldOut ? (
                      <span className="inline-flex items-center gap-2 rounded-full border border-pink/30 bg-pink/10 px-4 py-2 font-mono text-xs font-bold text-pink">
                        <span className="h-2 w-2 rounded-full bg-pink" aria-hidden />
                        Brak wolnych miejsc
                      </span>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-2 rounded-full border border-emerald/30 bg-emerald/15 px-4 py-2 font-mono text-xs font-bold text-emerald">
                          <span className="relative flex h-2.5 w-2.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-75" />
                            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald" />
                          </span>
                          {t.spots}
                        </span>
                        <a
                          href={`sms:+48${CLUB_CONTACT.phoneTrainer.replace(
                            /\s/g,
                            '',
                          )}?body=${encodeURIComponent(
                            'Akronocka [Imię i Nazwisko dziecka]',
                          )}`}
                          className="rounded-full bg-gradient-to-r from-blue-deep to-violet-soft px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-white transition-transform hover:scale-[1.03]"
                        >
                          Zapisz się SMS →
                        </a>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {/* Ważna informacja (prośba klienta 2026-11-16) — wyróżniona ramką,
                numer jako klikalny link SMS. */}
            <div className="mt-5 flex flex-col gap-3 rounded-3xl border border-blue-deep/40 bg-blue-deep/10 p-5 md:flex-row md:items-center md:gap-5 md:p-6">
              <span
                aria-hidden
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blue-deep text-xl text-white"
              >
                ✉
              </span>
              <p className="text-base leading-relaxed text-foreground md:text-lg">
                <b className="font-semibold">Zapisy przez SMS do biura</b>{' '}
                <a
                  href={`sms:+48${CLUB_CONTACT.phoneTrainer.replace(/\s/g, '')}`}
                  className="whitespace-nowrap font-mono font-bold text-blue-deep underline-offset-4 hover:underline"
                >
                  {CLUB_CONTACT.phoneTrainer}
                </a>{' '}
                — w treści wpisz:{' '}
                <b className="whitespace-nowrap font-semibold">
                  „Akronocka Imię i Nazwisko dziecka”
                </b>
              </p>
            </div>
          </div>
        </section>

        {/* ATRAKCJE */}
        <section className="relative px-6 py-16 md:px-10 md:py-20">
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              kicker="Co robimy na AkroNockach"
              kickerColorClass="text-blue-deep"
              title="Atrakcje"
              gradientPart="i zajęcia."
              titleFontWeight={400}
              gradientFontWeight={400}
              className="mb-8 md:mb-10"
            />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {ATTRACTIONS.map((a) => (
                <div
                  key={a.num}
                  className="rounded-3xl border border-border bg-card p-6 md:p-7"
                >
                  <span
                    className="font-[family-name:var(--font-display)] text-4xl leading-none md:text-5xl"
                    style={{ color: a.accent, fontWeight: 400 }}
                  >
                    {a.num}
                  </span>
                  <h3
                    className="display-bold mt-4 text-xl text-foreground md:text-2xl"
                    style={{ fontWeight: 400 }}
                  >
                    {a.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {a.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CO ZABRAĆ + termin */}
        <section className="relative px-6 pb-12 md:px-10 md:pb-16">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-3 md:grid-cols-5">
            <div className="rounded-3xl border border-border bg-card p-6 md:col-span-2 md:p-8">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-cyan">
                Co zabrać
              </p>
              <ul className="mt-5 space-y-3">
                {BRING.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 text-sm text-foreground/90"
                  >
                    <span
                      aria-hidden
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-deep"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-blue-deep/30 bg-gradient-to-br from-blue-deep/20 to-violet-soft/10 p-6 md:col-span-3 md:p-8">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blue-deep">
                Kiedy najbliższa AkroNocka?
              </p>
              <h2
                className="display-bold mt-2 text-2xl text-foreground md:text-3xl"
                style={{ fontWeight: 400 }}
              >
                Terminy ogłaszamy sezonowo.
              </h2>
              <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">
                Każde miasto ma własny kalendarz. Zapytaj swojego trenera o
                najbliższą AkroNockę albo odezwij się do nas bezpośrednio.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 font-mono text-sm">
                <a href={telHref} className="text-cyan hover:underline">
                  ☎ {CLUB_CONTACT.phoneTrainer} (biuro)
                </a>
                <a
                  href={`mailto:${CLUB_CONTACT.email}`}
                  className="text-cyan hover:underline"
                >
                  {CLUB_CONTACT.email}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* FILM */}
        <section className="relative px-6 pb-24 md:px-10 md:pb-32">
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              kicker="Zobacz jak było"
              kickerColorClass="text-violet-soft"
              title="AkroNocki"
              gradientPart="w obiektywie."
              titleFontWeight={400}
              gradientFontWeight={400}
              className="mb-8 md:mb-10"
            />
            <div className="aspect-video overflow-hidden rounded-3xl border border-border bg-black">
              <YouTubeFacade
                youtubeId="HDsJ4MABaCk"
                title="AkroNocki — film"
                ccLang="pl"
                poster="/images/airnocka/film.jpg"
                sizes="(min-width: 1280px) 1152px, calc(100vw - 48px)"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
