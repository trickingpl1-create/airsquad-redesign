import Link from 'next/link'
import { LogoImage } from '@/components/logo-image'
import { Instagram } from 'lucide-react'
import { LICZBA_TRENEROW } from '@/lib/content/team'
import { LoopVideo } from '@/components/loop-video'
import { CoverImage } from '@/components/cover-image'

// Kafelek „KADRA" bierze liczbę z `LICZBA_TRENEROW` (lib/content/team.ts) —
// tej samej, którą pokazuje /trenerzy/. Nie z `TEAM.length`: lista zawiera
// tylko trenerów z gotowym profilem (9), a klub ma ich 20. Wcześniej stała
// „15" wpisana w JSX rozjeżdżała się z podstroną — jedna liczba, jedno źródło.
// Odmiana: 1 trener · 2–4 trenerzy · 5–21 trenerów · 22–24 trenerzy · …
function odmianaTrener(n: number): string {
  if (n === 1) return 'trener'
  const dziesiatki = n % 100
  const jednosci = n % 10
  if (jednosci >= 2 && jednosci <= 4 && !(dziesiatki >= 12 && dziesiatki <= 14)) return 'trenerzy'
  return 'trenerów'
}

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-background">
      {/* Background video — fixed do viewportu: podczas przewijania hero video zostaje
          "przyklejone" w miejscu (paralaksa), zapętlone i odtwarzane bez przerwy; kolejne,
          nieprzezroczyste sekcje strony naturalnie zasłaniają je, gdy scrollujesz dalej. */}
      <div className="fixed inset-0 z-0" aria-hidden="true">
        {/* Własny MP4/WebM zamiast YouTube (wycinek 9–25 s filmu uFobcH0aQ7g):
            najpierw kadr WebP, film odsłania się płynnie, gdy zacznie grać.
            object-cover sam kadruje — skala 1.4 była potrzebna tylko po to,
            żeby schować ramki i logo playera YouTube. */}
        <LoopVideo
          src="/video/hero-home"
          mobileSrc="/video/hero-home-mobile"
          poster="/video/hero-home-poster.webp"
          mobilePoster="/video/hero-home-poster-mobile.webp"
          className="pointer-events-none absolute inset-0 opacity-95"
          pauseOffscreen={false}
        />

        {/* Darkening overlays */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, var(--background) 0%, color-mix(in oklch, var(--background) 78%, transparent) 40%, color-mix(in oklch, var(--background) 12%, transparent) 100%), linear-gradient(180deg, transparent 0%, color-mix(in oklch, var(--background) 25%, transparent) 70%, color-mix(in oklch, var(--background) 85%, transparent) 100%)',
          }}
        />
      </div>

      {/* Halftone texture + brand blobs — zostają przypisane do samej sekcji hero (przewijają się razem z nią) */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <div
          aria-hidden
          className="halftone-overlay absolute inset-0 text-primary opacity-[0.04]"
        />
        <div
          aria-hidden
          className="absolute -right-32 -top-32 h-[720px] w-[720px] rounded-full opacity-25"
          style={{
            background: 'radial-gradient(circle, var(--primary) 0%, transparent 65%)',
          }}
        />
        <div
          aria-hidden
          className="absolute -bottom-32 -left-40 h-[540px] w-[540px] rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 pb-24 pt-32 md:px-10 md:pb-32 md:pt-40">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* LEFT — heading & CTAs */}
          <div>
            {/* Hero logo */}
            <div className="mb-6">
              {/* Element LCP strony głównej na telefonie. */}
              <LogoImage
                priority
                height={90}
              />
            </div>

            {/* Season badge */}
            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-foreground/20 bg-foreground/10 px-5 py-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald" />
              </span>
              <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground">
                SEZON 2026/27 · ZAPISY OTWARTE
              </span>
            </div>

            {/* Main heading — italic gradient like v16 */}
            <h1 className="m-0">
              <span
                className="display-italic block text-[3.5rem] leading-[0.95] text-foreground sm:text-[4.5rem] md:text-[5.5rem] lg:text-[6.5rem]"
                style={{
                  fontWeight: 400,
                }}
              >
                Akrobatyka.
              </span>
              <span
                className="block text-[3.5rem] leading-[0.95] sm:text-[4.5rem] md:text-[5.5rem] lg:text-[6.5rem]"
                style={{
                  fontFamily: 'var(--font-covered-by-your-grace)',
                  letterSpacing: '0.025em',
                  background: 'linear-gradient(135deg, #22d3ee 0%, #3b82f6 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Tricking.
              </span>
            </h1>

            {/* Subheading — italic with cyan accent */}
            <p className="mt-6 text-2xl font-bold italic text-foreground md:text-3xl">
              Klub gdzie uczysz się{' '}
              <span className="text-cyan">latać</span>.
            </p>

            {/* Description */}
            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
              Akrobatyka, tricking, longboard i tumbling — dla dzieci od 7 lat,
              młodzieży i dorosłych. Małe grupy, dwóch trenerów, profesjonalne
              maty AirTrack. Sześć miast na Podkarpaciu.
            </p>

            {/* CTA buttons */}
            <div className="mt-9 flex flex-wrap items-center gap-3 md:gap-4">
              <Link
                href="/kontakt"
                className="rounded-full px-7 py-4 font-mono text-sm md:text-[15px] font-bold uppercase tracking-[0.1em] text-primary-foreground shadow-[0_12px_32px_oklch(0.58_0.24_290/0.35)] transition-transform hover:-translate-y-0.5"
                style={{
                  background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                }}
              >
                ZAPISZ SIĘ NA ZAJĘCIA
              </Link>
              <Link
                href="/grafik"
                className="flex items-center gap-2 rounded-full border border-foreground/20 bg-foreground/5 px-7 py-4 font-mono text-sm md:text-[15px] font-bold uppercase tracking-[0.1em] text-foreground transition-colors hover:border-foreground/40 hover:bg-foreground/10"
              >
                SPRAWDŹ GRAFIK
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>

          {/* RIGHT — stat cards stack */}
          <div className="flex flex-col gap-4">
            {/* Big cyan card — DYSCYPLINY W KLUBIE */}
            <div
              className="relative min-h-48 overflow-hidden rounded-3xl p-8 text-white md:min-h-56 md:p-10"
              style={{
                background: 'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)',
              }}
            >
              {/* Dekoracja kafelka w pierwszym ekranie: eager (bez lazy), ale z niskim
                  priorytetem — przy priority trzy dekoracje (335 kB) konkurowały
                  o łącze z logo, które jest elementem LCP. Warianty -w* robi
                  scripts/make-image-variants.mjs: kafelek ma 245–600 px. */}
              {/* sizes CELOWO o połowę mniejsze niż kafelek na telefonie (realnie ekran − 48 px):
                  to dekoracja na 30–35% krycia, więc przy DPR ≤ 2 bierze wariant 400 px
                  (Lighthouse liczył tu 33 kB nadmiaru), a DPR 3 nadal 800 px. Tak samo niżej. */}
              <CoverImage
                src="/images/old-site/dzieci-airtrack-w800.webp"
                srcSet="/images/old-site/dzieci-airtrack-w400.webp 400w, /images/old-site/dzieci-airtrack-w800.webp 800w"
                sizes="(min-width: 1024px) 540px, 50vw"
                eager
                className="opacity-35"
              />
              {/* Dashed circle decoration */}
              <div
                aria-hidden
                className="absolute -bottom-16 -right-16 h-56 w-56 rounded-full border-2 border-dashed border-white/30"
              />
              <div className="relative">
              <div
                style={{ fontFamily: 'var(--font-covered-by-your-grace)', letterSpacing: '0.025em' }}
                className="text-[16px] font-bold uppercase text-white/80"
              >
                SEKCJE TRENINGOWE
              </div>
                <div className="mt-3 font-[family-name:var(--font-display)] text-7xl font-black text-white md:text-8xl" style={{ fontWeight: 400 }}>
                  06
                </div>
                <div className="mt-3 max-w-xs text-[15px] leading-relaxed text-white/90 md:text-base">
                  Akrobatyka · Tricking · Longboard · Tumbling · Showdance · Snowboard
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Cyan stat — KADRA */}
              <div
                className="relative min-h-40 overflow-hidden rounded-3xl p-6 text-foreground"
                style={{
                  background: 'linear-gradient(135deg, #06d6ff 0%, #00d9ff 100%)',
                }}
              >
                {/* Pół kolumny hero (realnie ~50vw − 32 px na telefonie) — sizes o połowę mniejsze, patrz wyżej. */}
                <CoverImage
                  src="/images/old-site/hala-airspace-w560.webp"
                  srcSet="/images/old-site/hala-airspace-w280.webp 280w, /images/old-site/hala-airspace-w560.webp 560w"
                  sizes="(min-width: 1024px) 260px, 25vw"
                  eager
                  className="opacity-30"
                />
                <div className="relative">
                  <div
                    style={{ fontFamily: 'var(--font-covered-by-your-grace)', letterSpacing: '0.025em' }}
                    className="text-[16px] font-bold uppercase text-white/75"
                  >
                    KADRA
                  </div>
                  <div className="mt-2 font-[family-name:var(--font-display)] text-6xl font-black text-white" style={{ fontWeight: 400 }}>
                    {LICZBA_TRENEROW}
                  </div>
                  <div className="mt-1 text-sm leading-snug text-white/90">
                    {odmianaTrener(LICZBA_TRENEROW)}
                  </div>
                </div>
              </div>

              {/* Purple/violet stat — Instagram */}
              <a
                href="https://instagram.com/airsquad_akrobatyka"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative min-h-40 overflow-hidden rounded-3xl p-6 text-foreground transition-transform hover:-translate-y-0.5"
                style={{
                  background: 'linear-gradient(135deg, #1a1a3e 0%, #2d1b4e 100%)',
                }}
              >
                <CoverImage
                  src="/images/hero/instagram-w480.webp"
                  srcSet="/images/hero/instagram-w240.webp 240w, /images/hero/instagram-w480.webp 480w"
                  sizes="(min-width: 1024px) 260px, 25vw"
                  eager
                  className="opacity-30"
                />
                <div
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1), transparent 60%)',
                  }}
                />
                <div className="relative flex h-full flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div
                      style={{ fontFamily: 'var(--font-covered-by-your-grace)', letterSpacing: '0.025em' }}
                      className="text-[16px] font-bold uppercase text-white/75"
                    >
                      Instagram
                    </div>
                    <Instagram aria-hidden className="h-5 w-5 text-white/60 transition-colors group-hover:text-white" />
                  </div>
                  <div>
                    <div className="font-[family-name:var(--font-display)] text-xl font-black leading-tight text-white md:text-2xl" style={{ fontWeight: 400 }}>
                      {/* <wbr/> po podkreśleniu: w wąskim kafelku na mobile
                          uchwyt łamie się na „@airsquad_" + „akrobatyka"
                          zamiast wyjeżdżać poza obcięcie kafelka. Na szerszych
                          ekranach zostaje w jednej linii. */}
                      @airsquad_<wbr />akrobatyka
                    </div>
                    <div className="mt-1 text-sm leading-snug text-white/90">
                      Zobacz profil →
                    </div>
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
