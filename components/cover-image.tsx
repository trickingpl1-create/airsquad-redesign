'use client'

// 'use client' CELOWO, choć komponent nie ma stanu: <img> bez lazy wyrenderowany
// w komponencie serwerowym dostaje od Reacta wskazówkę preload (wiersz :HL w
// payloadzie RSC). Payload leci też w PREFETCHU linków, więc np. strona główna
// wstępnie ładowała hera miast, do których tylko linkuje (Lighthouse: „preloaded
// but not used”). Komponent kliencki renderuje <img> poza RSC — preload zostaje
// tylko w HTML jego własnej strony, gdzie pomaga LCP.
//
// Zdjęcie wypełniające rodzica — zamiennik dla `background-image` w stylu inline.
//
// PO CO TO ISTNIEJE
// Serwis wyświetlał zdjęcia jako tła CSS (18 miejsc). Tło CSS ma dwie wady,
// których nie da się obejść ustawieniami:
//   1. Nie ma leniwego ładowania. Strona główna startowała z 23 zdjęciami naraz
//      (3,4 MB), razem z sekcjami kilka ekranów niżej.
//   2. Przeglądarka odkrywa je późno — skaner wstępny czyta HTML i widzi tylko
//      `<img src>`; adres w atrybucie `style` wychodzi na jaw dopiero przy
//      budowaniu drzewa stylów. Dla zdjęcia w pierwszym ekranie to opóźnienie
//      wprost w LCP.
// `<img>` załatwia oba: `loading="lazy"` odkłada to, co pod zgięciem, a zdjęcia
// nad zgięciem (`priority`) zaczynają się pobierać natychmiast.
//
// RÓWNOWAŻNOŚĆ ZE STARYM ZAPISEM
//   background-size: cover    → object-cover (domyślnie)
//   background-size: contain  → fit="contain"
//   background-position: X    → position="X"
// Wygląd zostaje bez zmian; zmienia się tylko moment pobrania pliku.
//
// DOSTĘPNOŚĆ: to dekoracja, nie treść — stąd `alt=""` i `aria-hidden`.
// Czytniki ekranu pomijały tła CSS i mają je pomijać dalej.
//
// WARIANTY: gdy `srcSet` nie jest podany, a dla `src` istnieją warianty
// (lib/images/variants.ts), srcset dobiera się sam. Podaj wtedy `sizes` —
// domyślne „50vw na desktopie, 100vw na telefonie” są ostrożne (raczej za duże).
//
// Zwykły <img>, nie next/image: `images.unoptimized: true` (wymuszone przez
// `output: 'export'`) sprawia, że next/image i tak nie generuje srcset —
// dokładałby tylko opakowanie bez korzyści.

import { variantSrc, variantSrcSet } from '@/lib/images/variants'

type CoverImageProps = {
  src: string
  /** Odpowiednik background-position, np. 'center', 'top', '50% 30%'. */
  position?: string
  /** 'cover' (domyślnie) albo 'contain' — odpowiednik background-size. */
  fit?: 'cover' | 'contain'
  /** Zdjęcie w pierwszym ekranie: pobieraj od razu i z wysokim priorytetem.
   *  Dla wszystkiego poniżej zgięcia zostaw domyślne `false` (leniwe). */
  priority?: boolean
  /** Dekoracja w pierwszym ekranie, która NIE jest elementem LCP: pobieraj od
   *  razu (bez lazy), ale z niskim priorytetem, żeby nie odbierała łącza
   *  logo/nagłówkowi. Bez preloadu — React dokłada go tylko przy `high`. */
  eager?: boolean
  /** Dokładane do klas — krycie, zaokrąglenia, skala przy najechaniu itp. */
  className?: string
  /** Warianty rozmiarowe (`plik-w400.webp 400w, …`) z make-image-variants.mjs —
   *  przeglądarka bierze najmniejszy, który pokrywa `sizes` × gęstość ekranu. */
  srcSet?: string
  sizes?: string
}

export function CoverImage({
  src,
  position = 'center',
  fit = 'cover',
  priority = false,
  eager = false,
  className = '',
  srcSet,
  sizes,
}: CoverImageProps) {
  const autoSrcSet = srcSet ? undefined : variantSrcSet(src)
  const finalSrcSet = srcSet ?? autoSrcSet
  return (
    <img
      src={autoSrcSet ? variantSrc(src) : src}
      srcSet={finalSrcSet}
      sizes={finalSrcSet ? (sizes ?? '(min-width: 768px) 50vw, 100vw') : undefined}
      alt=""
      aria-hidden
      loading={priority || eager ? 'eager' : 'lazy'}
      // async nie blokuje wątku głównego dekodowaniem; przy priority zostawiamy
      // decyzję przeglądarce, żeby nie opóźnić malowania elementu LCP.
      decoding={priority ? 'auto' : 'async'}
      fetchPriority={priority ? 'high' : eager ? 'low' : 'auto'}
      className={`absolute inset-0 h-full w-full ${fit === 'contain' ? 'object-contain' : 'object-cover'} ${className}`}
      style={{ objectPosition: position }}
    />
  )
}
