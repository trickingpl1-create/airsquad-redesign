import Link from 'next/link'
import { LETNI_EVENT } from '@/lib/content/letni'
import { LoopVideo } from '@/components/loop-video'

const attractions = [
  { label: 'Longboardy', accent: 'var(--cyan)' },
  { label: 'Kajaki · SUP', accent: 'var(--violet-soft)' },
  { label: 'Paintball', accent: 'var(--pink)' },
  { label: 'Akro · Tricking', accent: 'var(--accent)' },
] as const

// Statystyki WYPROWADZONE z landingu /letni/ (LETNI_EVENT), nie wpisane
// na sztywno: wcześniej kafelek mówił „od 2500 zł", a landing 2600 zł —
// dwie ceny tego samego obozu na jednej stronie. Jedno źródło prawdy:
// liczby dni/kadry/aktywności z `stats`, cena „od" = najniższy turnus z `pricing`.
const statObozu = (fragmentEtykiety: string): string =>
  LETNI_EVENT.stats?.find((s) => s.label.includes(fragmentEtykiety))?.value ?? '—'

// `pricing[].price` to '2 600' (spacja jako separator tysięcy) — zdejmujemy
// wszystko poza cyframi. Brak/niepoprawne ceny nie mogą dać „NaN zł" w HTML,
// więc wiersz z ceną znika, gdy nie ma z czego jej policzyć.
const cenaOd = Math.min(
  ...LETNI_EVENT.pricing
    .map((p) => Number(String(p.price ?? '').replace(/\D/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0),
)

const stats: ReadonlyArray<readonly [string, string]> = [
  [statObozu('dni'), 'dni'],
  [statObozu('kadra'), 'kadra'],
  [statObozu('aktywno'), 'aktywności'],
  ...(Number.isFinite(cenaOd) ? [[String(cenaOd), 'od zł / turnus'] as const] : []),
]

// Termin i miejsce — z tego samego źródła co statystyki (LETNI_EVENT), nie wpisane
// na sztywno: zmiana daty w lib/content/letni.ts aktualizuje też stronę główną.
// Zakres formatujemy z event_date/event_end_date (ISO), żeby nie trzymać drugiej,
// rozjeżdżającej się kopii napisu „24–31 lipca 2027".
const MIESIACE_PL = [
  'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia',
] as const

type ZakresDat = { pre: string; month: string; post: string } | { full: string }

function zakresDatObozu(
  startISO?: string | null,
  endISO?: string | null,
): ZakresDat | null {
  if (!startISO) return null
  const [sy, sm, sd] = startISO.split('-').map(Number)
  if (!sy || !sm || !sd) return null
  const start = { pre: String(sd), month: MIESIACE_PL[sm - 1], post: String(sy) }
  if (!endISO) return start
  const [ey, em, ed] = endISO.split('-').map(Number)
  if (!ey || !em || !ed) return start
  if (sy === ey && sm === em)
    return { pre: `${sd}–${ed}`, month: MIESIACE_PL[sm - 1], post: String(sy) }
  if (sy === ey)
    return { full: `${sd} ${MIESIACE_PL[sm - 1]} – ${ed} ${MIESIACE_PL[em - 1]} ${sy}` }
  return { full: `${sd} ${MIESIACE_PL[sm - 1]} ${sy} – ${ed} ${MIESIACE_PL[em - 1]} ${ey}` }
}

const terminObozu = zakresDatObozu(
  LETNI_EVENT.event_date,
  LETNI_EVENT.event_end_date,
)
const terminTekst = terminObozu
  ? 'full' in terminObozu
    ? terminObozu.full
    : `${terminObozu.pre} ${terminObozu.month} ${terminObozu.post}`
  : ''
// Sama miejscowość (bez nazwy ośrodka) — „Janów Lubelski, Ośrodek ZOOM…" → „Janów Lubelski"
const miastoObozu = LETNI_EVENT.location?.split(',')[0]?.trim() ?? ''

export function CampsSection() {
  return (
    <section
      id="aircamp"
      className="relative overflow-hidden px-6 py-24 md:px-10 md:py-32"
      style={{
        background:
          'radial-gradient(ellipse at 25% 30%, color-mix(in oklch, var(--primary) 32%, transparent), transparent 50%), radial-gradient(ellipse at 75% 70%, color-mix(in oklch, var(--accent) 28%, transparent), transparent 50%), var(--background)',
      }}
    >
      {/* Wideo w tle — wycinek 162–178 s zajawki AIR CAMP 2024 (YouTube -P1J3YntBpY,
          ta sama co na /letni/): airtrack nad jeziorem. Z własnego serwera, z kadrem
          na start; na telefonie pionowa wersja zamiast powiększania poziomego filmu. */}
      <LoopVideo
        src="/video/camps-aircamp"
        mobileSrc="/video/camps-aircamp-mobile"
        poster="/video/camps-aircamp-poster.webp"
        mobilePoster="/video/camps-aircamp-poster-mobile.webp"
        activation="visible"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-70"
      />
      <div
        aria-hidden
        className="halftone-overlay absolute inset-0 text-cyan opacity-[0.06]"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Air Camp hero logo */}
        {/* Poświata wypalona w pliku (scripts/make-image-variants.mjs), nie CSS
            drop-shadow — logo leży nad grającym filmem i filtr liczył się co
            klatkę (Lighthouse: ~800 ms TBT). Plik 1520×1080 = logo 1320×880 +
            margines 100 px na poświatę z każdej strony. Pudełko trzyma dawne
            300 px wysokości; obraz jest szerszy o margines (×1520/1320), więc
            samo logo ma dalej min(450 px, szerokość kolumny), a poświata
            wystaje poza pudełko (wyśrodkowana przez flex). Bez priority — sekcja
            jest daleko pod zgięciem (audyt F22). */}
        <div className="mb-12 flex h-[300px] items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- srcset przy images.unoptimized */}
          <img
            src="/images/aircamp-2026-logo-glow-w640.webp"
            srcSet="/images/aircamp-2026-logo-glow-w640.webp 640w, /images/aircamp-2026-logo-glow-w1040.webp 1040w"
            sizes="(min-width: 640px) 518px, 115vw"
            alt="Air Camp 2027 — Obóz sportowo-rekreacyjny"
            width={1520}
            height={1080}
            loading="lazy"
            decoding="async"
            className="pointer-events-none h-auto max-w-none shrink-0"
            // 1520/1320 = 115,15% — w style, bo Tailwind bierze „/” w klasie za modyfikator.
            style={{ width: 'min(518px, 115.15%)' }}
          />
        </div>

        <p className="text-center font-mono text-xs font-bold uppercase tracking-[0.18em] text-cyan md:text-[13px]">
          Obóz letni · zapisy otwarte
        </p>

        {/* Termin obozu — badge pod kickerem (wariant 1). Data z LETNI_EVENT.
            Ciemny tint pod blur-em daje stały kontrast nad jasnymi klatkami wideo. */}
        {terminTekst && (
          <div className="mt-4 flex justify-center">
            <span
              className="inline-flex items-center gap-3 rounded-full border px-6 py-2.5"
              style={{
                borderColor: 'color-mix(in oklch, var(--cyan) 45%, transparent)',
                backgroundColor: 'oklch(0.13 0.02 280 / 0.72)',
              }}
            >
              <span
                className="display-bold text-2xl leading-none text-white md:text-3xl"
                style={{ fontWeight: 400 }}
              >
                {terminTekst}
              </span>
              {miastoObozu && (
                <>
                  <span aria-hidden className="text-white/40">
                    ·
                  </span>
                  <span className="text-[15px] text-white/90">{miastoObozu}</span>
                </>
              )}
            </span>
          </div>
        )}

        {/* Attractions grid — ciemny tint pod blur-em (stały kontrast niezależnie od
            kadru wideo, stąd sztywna biel tekstu zamiast text-foreground); na mobile
            kompaktowe chipy w jednej linii, bez słowa „Atrakcja". */}
        <div className="mt-14 grid grid-cols-2 gap-2.5 md:gap-4 lg:grid-cols-4">
          {attractions.map((a, i) => (
            <div
              key={a.label}
              className="relative flex items-center gap-2.5 overflow-hidden rounded-xl border px-3.5 py-2.5 md:block md:rounded-2xl md:p-4"
              style={{
                borderColor: `color-mix(in oklch, ${a.accent} 50%, transparent)`,
                backgroundColor: 'oklch(0.13 0.02 280 / 0.75)',
              }}
            >
              <div
                aria-hidden
                className="halftone-overlay absolute inset-0 opacity-[0.05]"
                style={{ color: a.accent }}
              />
              <div
                className="relative font-mono text-xs font-bold uppercase tracking-[0.14em]"
                style={{ color: a.accent }}
              >
                <span className="hidden md:inline">◆ </span>0{i + 1}
                <span className="hidden md:inline"> · Atrakcja</span>
              </div>
              <div
                className="display-bold relative text-base text-white md:mt-2 md:text-xl"
                style={{ fontWeight: 500 }}
              >
                {a.label}
              </div>
            </div>
          ))}
        </div>

        {/* Stats — na ciemnym, rozmytym panelu jak kafelki atrakcji: leżą na filmie,
            więc bez tła etykiety ginęły w jasnych kadrach (poprawka 2026-12-08). */}
        <div
          className="mx-auto mt-14 flex w-fit max-w-full flex-wrap items-end justify-center gap-x-8 gap-y-6 rounded-3xl border border-white/15 px-6 py-6 md:gap-x-12 md:px-10"
          style={{ backgroundColor: 'oklch(0.13 0.02 280 / 0.8)' }}
        >
          {stats.map(([value, label], i) => (
            <div key={label} className="flex items-end gap-8 md:gap-12">
              <div className="text-center">
                <div className="stat-number gradient-text text-5xl md:text-6xl" style={{ fontWeight: 400 }}>{value}</div>
                <div className="mt-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white/90">
                  {label}
                </div>
              </div>
              {i < stats.length - 1 && (
                <span aria-hidden className="hidden h-12 w-px bg-white/20 md:block" />
              )}
            </div>
          ))}
        </div>

        {/* Karta turnusu usunięta na życzenie użytkownika — sekcja zostaje
            plakatowa (logo, atrakcje, statystyki), a konkret o terminach
            i cenach żyje na /obozy/ i na landingu turnusu. Ten wyśrodkowany
            przycisk był już wcześniej wariantem „brak obozu w bazie"; teraz
            jest jedynym, więc renderuje się bezwarunkowo. */}
        <div className="mt-14 text-center">
          <Link
            href="/letni/"
            className="inline-block rounded-2xl px-10 py-5 text-base font-bold tracking-tight text-primary-foreground shadow-[0_14px_36px_oklch(0.58_0.24_290/0.35)] transition-transform hover:-translate-y-0.5"
            style={{
              background: 'linear-gradient(135deg, var(--primary), var(--accent))',
            }}
          >
            Zarezerwuj turnus
          </Link>
        </div>
      </div>
    </section>
  )
}
