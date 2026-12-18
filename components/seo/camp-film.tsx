'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  SEEK_EVENT,
  fmtTime,
  isPromoActive,
  requestSeek,
  takePendingSeek,
  youtubeAt,
  type SeekDetail,
} from '@/lib/camp-film'
import type { Event as CampEvent } from '@/lib/types/database'
import { CoverImage } from '@/components/cover-image'
import { variantSrc, variantSrcSet } from '@/lib/images/variants'

type Premiere = NonNullable<CampEvent['premiere']>

function scrollToFilm() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById('film')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
}

/**
 * Przycisk „Zobacz w filmie" — bez JS (i dla crawlera) to zwykły link do
 * YouTube w danej sekundzie; po hydracji przewija do sekcji #film i każe
 * odtwarzaczowi zacząć od tego momentu.
 *
 * Nazwa dostępna = widoczny tekst + `context` jako tekst tylko dla czytników.
 * Wcześniej był tu aria-label, który ZASTĘPOWAŁ widoczny tekst („▶ 0:29"
 * vs „Zobacz … w filmie, od 0:29") — Lighthouse oblewał label-in-name,
 * a agent AI / sterowanie głosem nie trafiały w przycisk po tym, co widać.
 */
export function ChapterButton({
  youtubeId,
  t,
  label,
  context,
  className = '',
  style,
  children,
}: {
  youtubeId: string
  t: number
  label: string
  /** Dopowiedzenie dla czytników ekranu — dołączane PO widocznym tekście. */
  context?: string
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <a
      href={youtubeAt(youtubeId, t)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      style={style}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        requestSeek({ t, label })
        scrollToFilm()
      }}
    >
      {children}
      <span className="sr-only"> — {context ?? `${label}, zobacz w filmie od ${fmtTime(t)}`}</span>
    </a>
  )
}

const CARD_BTN =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:border-amber hover:text-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber'

/** Przycisk na karcie atrakcji (+ opcjonalny drugi rozdział jako chip ≥ md). */
export function CardChapterButtons({
  youtubeId,
  card,
  chapterLabel,
  chapterLabel2,
}: {
  youtubeId: string
  card: { label: string; accent: string; chapterT?: number; chapterT2?: number }
  chapterLabel: string
  chapterLabel2?: string
}) {
  if (card.chapterT == null) return null
  return (
    <div className="relative mt-4 flex items-stretch gap-2">
      <ChapterButton
        youtubeId={youtubeId}
        t={card.chapterT}
        label={chapterLabel}
        context={`${card.label}, zobacz w filmie od ${fmtTime(card.chapterT)}`}
        className={`${CARD_BTN} whitespace-nowrap px-2.5 lg:px-3`}
        style={{
          borderColor: `color-mix(in oklch, ${card.accent} 70%, transparent)`,
          background: `color-mix(in oklch, ${card.accent} 16%, transparent)`,
        }}
      >
        {/* Karta w siatce 2×/4× ma na mobile i md ~110–120 px na przycisk —
            tam zostaje sam czas; pełna etykieta dopiero od lg/xl. Z drugim
            chipem obok miejsca jest mniej — wtedy krótsza forma. */}
        <span aria-hidden>▶</span>{' '}
        <span className="hidden lg:inline">
          {card.chapterT2 != null ? (
            'W filmie'
          ) : (
            <>
              <span className="hidden xl:inline">Zobacz </span>w filmie
            </>
          )}{' '}
          ·{' '}
        </span>
        <span className="font-normal opacity-85">{fmtTime(card.chapterT)}</span>
      </ChapterButton>
      {card.chapterT2 != null && chapterLabel2 && (
        <ChapterButton
          youtubeId={youtubeId}
          t={card.chapterT2}
          label={chapterLabel2}
          className="hidden min-h-11 items-center whitespace-nowrap rounded-xl border border-white/25 px-2.5 font-mono text-[10.5px] text-white transition-colors hover:border-amber hover:text-amber md:inline-flex"
        >
          {fmtTime(card.chapterT2)}
        </ChapterButton>
      )}
    </div>
  )
}

const CHIP =
  'inline-flex min-h-9 items-center gap-2 rounded-full border border-amber/40 bg-amber/10 px-3.5 font-mono text-[11px] text-foreground transition-colors hover:border-amber hover:text-amber'

export function ChapterChip({
  youtubeId,
  t,
  label,
  className = '',
}: {
  youtubeId: string
  t: number
  label: string
  className?: string
}) {
  return (
    <ChapterButton youtubeId={youtubeId} t={t} label={label} className={`${CHIP} ${className}`}>
      ▶ {label} <span className="font-bold text-amber">· {fmtTime(t)}</span>
    </ChapterButton>
  )
}

/** Renderuje dzieci tylko w czasie trwania promocji (HTML z buildu ma je zawsze;
 *  po terminie przeglądarka je chowa, a najbliższy rebuild usuwa z HTML). */
export function PromoGate({
  until,
  children,
  fallback = null,
}: {
  until: string
  children: ReactNode
  fallback?: ReactNode
}) {
  const [active, setActive] = useState(true)
  useEffect(() => {
    setActive(isPromoActive(until))
  }, [until])
  return <>{active ? children : fallback}</>
}

/**
 * Sekcja #film — odtwarzacz filmu premierowego + karty „Zobacz to w filmie".
 * Do pierwszego kliknięcia to tylko miniatura (youtube-nocookie montuje się po
 * geście użytkownika — jak YouTubeFacade). Skok do rozdziału = przemontowanie
 * iframe z parametrem start.
 */
export function PremiereFilm({ premiere }: { premiere: Premiere }) {
  const { youtubeId, chapters, poster } = premiere
  const [sel, setSel] = useState<SeekDetail | null>(null)
  const [playing, setPlaying] = useState(false)
  const [nonce, setNonce] = useState(0)
  const [pulse, setPulse] = useState(false)
  const [copied, setCopied] = useState(false)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const pulseTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const labelFor = useCallback(
    (t: number) => chapters.filter((c) => c.t <= t).at(-1)?.label ?? chapters[0]?.label ?? '',
    [chapters],
  )

  const seek = useCallback((d: SeekDetail, play: boolean) => {
    setSel(d)
    if (play) {
      setPlaying(true)
      setNonce((n) => n + 1)
    }
    setPulse(true)
    clearTimeout(pulseTimer.current)
    pulseTimer.current = setTimeout(() => setPulse(false), 700)
  }, [])

  useEffect(() => {
    const onSeek = (e: Event) => {
      takePendingSeek()
      seek((e as CustomEvent<SeekDetail>).detail, true)
    }
    window.addEventListener(SEEK_EVENT, onSeek)
    const pending = takePendingSeek()
    if (pending) {
      seek(pending, true)
    } else {
      // Deep link /letni/?t=329 (Google „kluczowe momenty", udostępniony link):
      // bez gestu nie odpalamy dźwięku — tylko ustawiamy „Odtwórz od…".
      const raw = new URLSearchParams(window.location.search).get('t')
      const t = raw != null ? Number.parseInt(raw, 10) : NaN
      if (Number.isFinite(t) && t >= 0) {
        seek({ t, label: labelFor(t) }, false)
        document.getElementById('film')?.scrollIntoView({ block: 'start' })
      }
    }
    return () => window.removeEventListener(SEEK_EVENT, onSeek)
  }, [seek, labelFor])

  // preventScroll: zwykły focus() przerywa płynne przewijanie do #film,
  // gdy skok przyszedł z karty kilka ekranów wyżej.
  useEffect(() => {
    if (playing) frameRef.current?.focus({ preventScroll: true })
  }, [playing, nonce])

  const start = sel?.t ?? 0
  const shareUrl = `https://airsquad.pl/letni/?t=${start}`

  const copyLink = () => {
    navigator.clipboard
      ?.writeText(shareUrl)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
      })
      .catch(() => {})
  }

  return (
    <section
      id="film"
      className="relative w-full scroll-mt-24 overflow-hidden bg-black px-6 py-20 md:py-24"
      style={{ background: 'radial-gradient(ellipse at 50% 18%, #1b1038 0%, #0a0a16 70%)' }}
    >
      <div aria-hidden className="halftone-overlay absolute inset-0 text-primary opacity-[0.06]" />
      <div className="relative mx-auto max-w-5xl text-center">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-amber md:text-xs">
          Premiera filmu · 17.10.2026 · 13 min
        </p>
        <h2 className="display-bold mt-3 text-4xl text-white md:text-6xl" style={{ fontWeight: 400 }}>
          Air Camp 2026. <span className="gradient-text">Cały obóz w 13 minut.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-white/75">
          Tak wyglądał Air Camp 2026 — od zbiórki po podsumowanie. Kliknij ▶ przy atrakcji albo
          rozdziale poniżej, żeby skoczyć do wybranego momentu.
        </p>

        <div
          className={`relative mx-auto mt-9 aspect-video w-full overflow-hidden rounded-3xl border bg-black shadow-[0_30px_80px_rgba(0,0,0,0.6)] transition-[box-shadow,border-color] duration-300 ${
            pulse ? 'border-amber shadow-[0_0_0_6px_rgba(249,180,60,0.35)]' : 'border-amber/30'
          }`}
        >
          {playing ? (
            <iframe
              key={`${start}-${nonce}`}
              ref={frameRef}
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&start=${start}&rel=0&modestbranding=1&playsinline=1&cc_load_policy=1&cc_lang_pref=pl&hl=pl`}
              title={premiere.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="block h-full w-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => seek(sel ?? { t: 0, label: chapters[0]?.label ?? '' }, true)}
              className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-amber"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- eksport statyczny, images.unoptimized */}
              {/* Kadr z własnego serwera (warianty WebP), gdy treść go podaje;
                  maxresdefault.jpg z i.ytimg.com ważył 449 kB przy ~360 px
                  wyświetlania i miał 2 h cache. */}
              <img
                src={poster ? variantSrc(poster) : `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`}
                srcSet={poster ? variantSrcSet(poster) : undefined}
                sizes={poster ? '(min-width: 768px) 768px, calc(100vw - 48px)' : undefined}
                alt=""
                width={1280}
                height={720}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover opacity-85 transition-opacity group-hover:opacity-100"
              />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/55" />
              <span
                aria-hidden
                className="relative grid h-20 w-20 place-items-center rounded-full bg-amber pl-1.5 text-3xl text-amber-950 shadow-[0_10px_40px_rgba(249,180,60,0.5)] transition-transform group-hover:scale-105 md:h-24 md:w-24"
              >
                ▶
              </span>
              <span className="relative rounded-full bg-black/55 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white backdrop-blur-sm md:text-xs">
                {sel ? `Odtwórz od ${fmtTime(sel.t)} · ${sel.label}` : 'Odtwórz · 13 min'}
              </span>
              {/* Nazwa przycisku = widoczny napis + tytuł filmu (bez aria-label,
                  który zastępowałby widoczny tekst — label-in-name). */}
              <span className="sr-only">: {premiere.title}</span>
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[11.5px] text-white/60" aria-live="polite">
          <span className="text-white">
            {sel ? `Oglądasz: ${sel.label} · ${fmtTime(sel.t)}` : 'Wybierz rozdział albo odtwórz od początku'}
          </span>
          <button type="button" onClick={copyLink} className="text-amber underline underline-offset-4">
            {copied ? 'Skopiowano ✓' : 'Kopiuj link do tego momentu'}
          </button>
          <a
            href={youtubeAt(youtubeId, start)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber underline underline-offset-4"
          >
            Otwórz w YouTube ↗
          </a>
        </div>
      </div>

      {/* Zobacz to w filmie — taśma klatek (jeden rozdział = jedna klatka) */}
      <ChapterFilmstrip premiere={premiere} sel={sel} labelFor={labelFor} />
    </section>
  )
}

/**
 * Taśma filmowa: 13 klatek na poziomym torze ze scroll-snap, czytanych od lewej
 * do prawej jak sam obóz. Cała klatka to ChapterButton (skok do sekundy), pod
 * torem pasek segmentów + licznik; strzałki tylko na desktopie (mobile = swipe).
 * Bez bibliotek — natywny scroll-snap, bieżąca klatka liczona z scrollLeft.
 */
function ChapterFilmstrip({
  premiere,
  sel,
  labelFor,
}: {
  premiere: Premiere
  sel: SeekDetail | null
  labelFor: (t: number) => string
}) {
  const { youtubeId, highlights, durationSec, testimonialsT } = premiere
  const trackRef = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0)
  const n = highlights.length

  // Bieżąca klatka = ta, której lewa krawędź jest najbliżej scrollLeft toru
  // (deterministyczne także, gdy na desktopie widać 3 klatki naraz).
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const frames = Array.from(track.querySelectorAll<HTMLElement>('[data-idx]'))
        let best = 0
        let bestD = Infinity
        frames.forEach((f, i) => {
          const d = Math.abs(f.offsetLeft - track.scrollLeft)
          if (d < bestD) {
            bestD = d
            best = i
          }
        })
        setIdx(best)
      })
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      track.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  const scrollToFrame = (i: number) => {
    const track = trackRef.current
    const f = track?.querySelectorAll<HTMLElement>('[data-idx]')[i]
    if (!track || !f) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollTo({ left: f.offsetLeft, behavior: reduced ? 'auto' : 'smooth' })
    setIdx(i)
  }

  const perforation: CSSProperties = {
    height: 12,
    backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.08) 0 18px, transparent 18px 30px)',
    backgroundSize: '30px 8px',
    backgroundRepeat: 'repeat-x',
    backgroundPosition: '0 2px',
  }

  return (
    <div className="relative mx-auto mt-16 max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-amber">
            Zobacz to w filmie
          </p>
          <h2 className="display-bold mt-2.5 text-4xl text-white md:text-5xl" style={{ fontWeight: 400 }}>
            Nie opowiadamy. <span className="gradient-text">Pokazujemy.</span>
          </h2>
          <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-white/70">
            Przesuwaj klatki od zbiórki do podsumowania. Kliknij klatkę — odtwarzacz przeskoczy
            dokładnie do tego momentu.
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11.5px] text-white/60">
          <span aria-live="polite">
            {String(idx + 1).padStart(2, '0')} / {n}
            <span className="hidden sm:inline"> · {highlights[idx]?.title}</span>
          </span>
          <span className="hidden gap-2 md:inline-flex">
            <button
              type="button"
              onClick={() => scrollToFrame(idx - 1)}
              aria-label="Poprzednia klatka"
              aria-disabled={idx === 0}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-lg text-white transition-colors hover:border-amber hover:text-amber aria-disabled:pointer-events-none aria-disabled:opacity-35"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => scrollToFrame(idx + 1)}
              aria-label="Następna klatka"
              aria-disabled={idx === n - 1}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-lg text-white transition-colors hover:border-amber hover:text-amber aria-disabled:pointer-events-none aria-disabled:opacity-35"
            >
              ›
            </button>
          </span>
        </div>
      </div>

      <div aria-hidden className="mt-6" style={perforation} />
      <div
        ref={trackRef}
        role="region"
        aria-roledescription="karuzela"
        aria-label="Klatki filmu — rozdziały"
        className="relative -mx-6 flex gap-3 overflow-x-auto px-6 py-3.5 [overscroll-behavior-x:contain] [scroll-padding-inline-start:24px] [scroll-snap-type:x_mandatory] [scrollbar-width:none] md:mx-0 md:gap-4 md:px-0 md:[scroll-padding-inline-start:0] [&::-webkit-scrollbar]:hidden"
      >
        {highlights.map((h, i) => {
          const active = sel?.t === h.t
          return (
            <div
              key={h.t}
              data-idx={i}
              className="w-[min(calc(100vw-64px),440px)] shrink-0 snap-start last:snap-end md:w-[400px] xl:w-[440px]"
            >
              <ChapterButton
                youtubeId={youtubeId}
                t={h.t}
                label={labelFor(h.t)}
                context={`zobacz w filmie od ${fmtTime(h.t)}`}
                className={`group flex h-full flex-col overflow-hidden rounded-[20px] border bg-white/[0.04] text-left no-underline transition-colors ${
                  active
                    ? 'border-amber/70 ring-[3px] ring-amber/25'
                    : 'border-white/10 hover:border-amber/50'
                }`}
              >
                <span className="relative block aspect-video overflow-hidden">
                  <CoverImage src={h.img} sizes="(min-width: 1280px) 440px, (min-width: 768px) 400px, calc(100vw - 64px)" className="opacity-85 transition-opacity group-hover:opacity-100" />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-md bg-amber px-2 py-0.5 font-mono text-[11px] font-bold text-amber-950">
                    {fmtTime(h.t)}
                  </span>
                  <span className="absolute right-2.5 top-2.5 rounded-full bg-black/45 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-white backdrop-blur-sm">
                    {h.tag}
                  </span>
                  <span
                    aria-hidden
                    className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-black/50 pl-0.5 text-white transition-transform group-hover:scale-105"
                  >
                    ▶
                  </span>
                </span>
                <span className="flex flex-1 flex-col gap-2 p-4">
                  <span
                    className="display-bold text-2xl leading-[1.05] text-white [text-wrap:balance]"
                    style={{ fontWeight: 400 }}
                  >
                    {h.title}
                  </span>
                  <span className="flex-1 text-[13.5px] leading-relaxed text-white/68">{h.short}</span>
                  <span
                    className={`${CARD_BTN} ${active ? 'border-amber bg-amber text-amber-950' : 'border-amber/60 bg-amber/10'}`}
                  >
                    ▶ Zobacz w filmie <span className="font-normal opacity-85">· {fmtTime(h.t)}</span>
                  </span>
                  <span aria-hidden className="relative mt-1 block h-0.5 bg-white/10">
                    <span
                      className="absolute left-0 top-0 h-full bg-amber"
                      style={{ width: `${(h.t / durationSec) * 100}%` }}
                    />
                  </span>
                </span>
              </ChapterButton>
            </div>
          )
        })}
      </div>
      <div aria-hidden style={perforation} />

      <div className="mt-3 flex gap-[3px]" aria-hidden>
        {highlights.map((h, i) => (
          <button
            key={h.t}
            type="button"
            tabIndex={-1}
            onClick={() => scrollToFrame(i)}
            className={`h-1 flex-1 rounded-sm transition-colors ${i === idx ? 'bg-amber' : 'bg-white/15 hover:bg-amber/60'}`}
          />
        ))}
      </div>
      <p className="mt-2 font-mono text-[11px] text-white/50 md:hidden">Przesuń → · 1 klatka na ekran</p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber/45 bg-gradient-to-br from-amber/15 to-blue-deep/15 px-5 py-3.5">
        <p className="m-0 text-[14.5px] text-white/85">
          <span className="display-bold mr-2 text-2xl text-white" style={{ fontWeight: 400 }}>
            Nie wierz nam na słowo.
          </span>
          Od {fmtTime(testimonialsT)} mówią uczestnicy.
        </p>
        <ChapterButton
          youtubeId={youtubeId}
          t={testimonialsT}
          label={labelFor(testimonialsT)}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-amber px-6 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-amber-950 transition-transform hover:-translate-y-0.5"
        >
          Posłuchaj ▶ {fmtTime(testimonialsT)}
        </ChapterButton>
      </div>
    </div>
  )
}
