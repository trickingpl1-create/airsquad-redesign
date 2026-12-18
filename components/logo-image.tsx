import { preload } from 'react-dom'

// Logo Air Squad z poświatą WYPALONĄ w pliku (scripts/make-image-variants.mjs).
//
// Dlaczego nie CSS `filter: drop-shadow(...)`: logo w nagłówku i w hero leży
// nad grającym filmem, a filtr na <img> przeliczał się z każdą klatką. Pomiar
// Lighthouse (telefon, mediana z 3): TBT 1630 ms z filtrem, 866 ms bez
// (2026-12-18). `will-change` nie pomógł — było gorzej.
//
// Plik ma przezroczysty margines PAD na poświatę. Zewnętrzny <span> ma wymiary
// SAMEGO logo (jak dawny <img class="h-[Npx] w-auto">), a obraz z poświatą
// wychodzi z niego o PAD na każdą stronę — układ strony się nie zmienia.
//
// Zwykły <img> zamiast next/image: przy `images.unoptimized` (eksport statyczny)
// next/image nie wystawia srcset.
//
// WSZYSTKIE wystąpienia mają to samo `sizes`. Logo w nagłówku i w hero to ten
// sam obraz, a hero to element LCP: przy różnych `sizes` przeglądarka mogłaby
// ściągnąć dwa warianty, a preload z nagłówka nie trafiłby w hero. 198 px =
// szerokość pliku z poświatą przy logo 90 px (hero) — największe użycie.

// Muszą się zgadzać z generatorem (PAD, oryginał 592×355).
const LOGO_W = 592
const LOGO_H = 355
const PAD = 95
const GLOW_W = LOGO_W + 2 * PAD
const GLOW_H = LOGO_H + 2 * PAD

const SRC = '/images/airsquad-logo-glow-w400.webp'
const SRC_SET = '/images/airsquad-logo-glow-w400.webp 400w, /images/airsquad-logo-glow-w560.webp 560w'
const SIZES = '198px'

type LogoImageProps = {
  /** Wysokość samego logo w px CSS (bez poświaty) — 42 nagłówek, 64 stopka, 90 hero. */
  height: number
  /** Pierwsze wystąpienie nad zgięciem (nagłówek): preload z wysokim
   *  priorytetem. React robi jeden preload na adres, więc wystarczy raz. */
  priority?: boolean
  className?: string
}

export function LogoImage({ height, priority = false, className = '' }: LogoImageProps) {
  if (priority) {
    preload(SRC, {
      as: 'image',
      imageSrcSet: SRC_SET,
      imageSizes: SIZES,
      fetchPriority: 'high',
    })
  }
  const scale = height / LOGO_H
  const pad = PAD * scale
  return (
    <span
      className={`relative inline-block align-middle ${className}`}
      style={{ width: LOGO_W * scale, height }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- patrz komentarz wyżej */}
      <img
        src={SRC}
        srcSet={SRC_SET}
        sizes={SIZES}
        alt="Air Squad"
        width={GLOW_W}
        height={GLOW_H}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding={priority ? 'auto' : 'async'}
        // Poświata wystaje poza pudełko logo — nie może łapać kliknięć sąsiadów.
        className="pointer-events-none absolute max-w-none"
        style={{ left: -pad, top: -pad, width: GLOW_W * scale, height: GLOW_H * scale }}
      />
    </span>
  )
}
