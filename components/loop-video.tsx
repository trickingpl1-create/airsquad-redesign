'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Zapętlony film w tle z WŁASNEGO serwera (MP4/WebM), z kadrem WebP na start.
 *
 * Zastępuje <BackgroundVideo> (YouTube) tam, gdzie liczy się wydajność:
 * YouTube to ok. 1 MB JS playera, 4+ MB strumienia, ponad sekunda blokady
 * wątku głównego i setki komunikatów w konsoli (telemetria blokowana przez
 * ochronę przed śledzeniem). Tu jest zwykły <video> — dekodowanie poza wątkiem
 * głównym, zero skryptów i ciasteczek stron trzecich, więc nie wymaga zgody.
 *
 * Jak się ładuje:
 *  1. HTML ma tylko <img> z kadrem filmu (poster) — widać obraz od razu.
 *  2. Po zdarzeniu load i chwili bezczynności montujemy <video> z opacity 0.
 *  3. Gdy film faktycznie gra (zdarzenie `playing`), płynnie go odsłaniamy —
 *     poster zostaje pod spodem, więc nie ma mignięcia ani czarnej klatki.
 *
 * Kiedy film NIE startuje: prefers-reduced-motion (WCAG 2.2.2), tryb
 * oszczędzania danych, albo przeglądarka odmówi autoplay — zostaje poster.
 *
 * Pauza poza ekranem: obserwujemy najbliższą <section> — po jej opuszczeniu
 * film staje i nie dekoduje się pod kolejnymi sekcjami strony.
 * WYJĄTEK — film `fixed` (hero strony głównej): prześwituje przez kolejne,
 * przezroczyste sekcje (Lokalizacje, Jak zacząć…), więc opuszczenie własnej
 * <section> NIE znaczy, że zniknął z ekranu. Pauza wg sekcji zamrażała go
 * w tle Lokalizacji (zgłoszenie 2026-12-18) — dlatego pauseOffscreen={false}.
 */
// Pliki kodujemy jako AV1 w WebM (najmniejsze) + H.264 w MP4 (zapas).
// Pełny `codecs` w `type` jest konieczny: bez niego Safari bez dekodera AV1
// odpowiada „maybe" na samo video/webm, wybiera WebM i nie gra — z kodekiem
// canPlayType zwraca "" i przeglądarka przechodzi do MP4.
const AV1 = 'video/webm; codecs="av01.0.08M.08"'
const MOBILE_QUERY = '(max-width: 767px)'

export function LoopVideo({
  src,
  mobileSrc,
  poster,
  mobilePoster,
  className,
  fadeMs = 900,
  activation = 'idle',
  pauseOffscreen = true,
  priority = false,
}: {
  /** Ścieżka bez rozszerzenia, np. "/video/hero-home" → .webm (AV1) i .mp4 (H.264). */
  src: string
  /** Wersja dla ekranów < 768 px — np. pionowy kadr 720×1280 (też bez rozszerzenia). */
  mobileSrc?: string
  /** Pierwsza klatka filmu (WebP) — widoczna przed startem i gdy film nie gra. */
  poster: string
  /** Pierwsza klatka wersji mobilnej. */
  mobilePoster?: string
  className?: string
  fadeMs?: number
  /**
   * Kiedy montować film:
   *  • 'idle' (domyślnie, hero) — po load i chwili bezczynności przeglądarki;
   *  • 'visible' (sekcje niżej) — gdy sekcja zbliża się do ekranu (pół ekranu
   *    zapasu). Poster ładuje się wtedy leniwie, więc wizyta, która nie
   *    przewinie do sekcji, nie pobiera z niej ani bajta.
   */
  activation?: 'idle' | 'visible'
  /**
   * Pauza, gdy najbliższa <section> wyjedzie z ekranu (domyślnie tak).
   * false dla filmu `fixed`, który prześwituje przez kolejne sekcje.
   * Kartę w tle i tak pauzuje sama przeglądarka.
   */
  pauseOffscreen?: boolean
  /** Poster jest elementem LCP (hero podstrony bez innego dużego obrazu):
   *  fetchpriority=high. Nie na stronie głównej — tam LCP to logo. */
  priority?: boolean
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  // Ścieżka (bez rozszerzenia) wybranej wersji filmu albo null, dopóki nie montujemy.
  // Wersję wybieramy w JS, a nie atrybutem `media` na <source>: <video> ocenia go
  // niezależnie od <picture> i potrafił wziąć plik desktopowy przy mobilnym posterze.
  const [mount, setMount] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)

  // 1) Kiedy w ogóle montować <video>: po load + bezczynności (nie w trakcie LCP),
  //    a w trybie 'visible' dopiero przy zbliżeniu sekcji do ekranu.
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
    if (reducedMotion || saveData) return

    const pick = () => (mobileSrc && window.matchMedia(MOBILE_QUERY).matches ? mobileSrc : src)
    const wrap = wrapRef.current
    if (activation === 'visible' && wrap && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return
          observer.disconnect()
          setMount(pick())
        },
        { rootMargin: '50% 0px' },
      )
      observer.observe(wrap.closest('section') ?? wrap)
      return () => observer.disconnect()
    }

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    let idleId = 0
    let timer = 0
    const start = () => setMount(pick())
    const schedule = () => {
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(start, { timeout: 2500 })
      else timer = window.setTimeout(start, 1200)
    }
    if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true })
    return () => {
      window.removeEventListener('load', schedule)
      if (idleId && w.cancelIdleCallback) w.cancelIdleCallback(idleId)
      if (timer) window.clearTimeout(timer)
    }
  }, [src, mobileSrc, activation])

  // 2) Pauza, gdy sekcja z filmem wyjedzie z ekranu; wznowienie po powrocie.
  useEffect(() => {
    const video = videoRef.current
    const wrap = wrapRef.current
    if (!pauseOffscreen || !mount || !video || !wrap || !('IntersectionObserver' in window)) return
    const target = wrap.closest('section') ?? wrap
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {})
      else video.pause()
    })
    observer.observe(target)
    return () => observer.disconnect()
  }, [mount, pauseOffscreen])

  return (
    <div ref={wrapRef} aria-hidden className={className}>
      <picture>
        {mobilePoster && <source srcSet={mobilePoster} media={MOBILE_QUERY} type="image/webp" />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={poster}
          alt=""
          loading={activation === 'visible' ? 'lazy' : undefined}
          fetchPriority={priority ? 'high' : undefined}
          decoding={priority ? 'auto' : 'async'}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
      {mount && (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          className="absolute inset-0 h-full w-full object-cover transition-opacity ease-out"
          style={{ opacity: playing ? 1 : 0, transitionDuration: `${fadeMs}ms` }}
        >
          <source src={`${mount}.webm`} type={AV1} />
          <source src={`${mount}.mp4`} type="video/mp4" />
        </video>
      )}
    </div>
  )
}
