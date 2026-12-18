'use client'

import { useState } from 'react'
import { imageAttrs } from '@/lib/images/variants'

// srcset + width/height z lib/images/variants.ts: kafelki mają ≤1/3 kontenera,
// a oryginały 1600 px. width/height rezerwują proporcje przed pobraniem;
// w-full, bo z atrybutem width obraz chciałby mieć 1600 px szerokości.
const SIZES_MAIN = '(min-width: 640px) 33vw, 100vw'
const SIZES_WIDE = '(min-width: 640px) 66vw, 100vw'

// Galeria obozu Air Camp — pierwsze 4 zdjęcia zawsze widoczne (masonry),
// reszta montuje się dopiero po kliknięciu "Pokaż więcej zdjęć" (część
// zdjęć jest hostowana bezpośrednio na airsquad.pl — zero obciążenia LCP).
export function ExpandableGallery({
  featured,
  extra,
  cityLabel,
}: {
  featured: string[]
  extra: string[]
  cityLabel: string
}) {
  const [expanded, setExpanded] = useState(false)

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:[grid-template-rows:1fr_1fr]">
        {featured[0] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            {...imageAttrs(featured[0])}
            sizes={SIZES_MAIN}
            alt={`${cityLabel} — galeria`}
            loading="lazy"
            decoding="async"
            className="h-auto min-h-[220px] w-full rounded-3xl object-cover sm:row-span-2 sm:h-full"
          />
        )}
        {featured.slice(1, 3).map((src) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            {...imageAttrs(src)}
            sizes={SIZES_MAIN}
            alt={`${cityLabel} — galeria`}
            loading="lazy"
            decoding="async"
            className="h-auto min-h-[160px] w-full rounded-3xl object-cover sm:h-full"
          />
        ))}
        {featured[3] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            {...imageAttrs(featured[3])}
            sizes={SIZES_WIDE}
            alt={`${cityLabel} — galeria`}
            loading="lazy"
            decoding="async"
            className="h-auto min-h-[160px] w-full rounded-3xl object-cover sm:col-span-2 sm:h-full"
          />
        )}
      </div>

      {expanded && extra.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {extra.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              {...imageAttrs(src)}
              sizes="(min-width: 640px) 33vw, 50vw"
              alt={`${cityLabel} — galeria`}
              loading="lazy"
              decoding="async"
              className="h-auto min-h-[180px] w-full rounded-3xl object-cover"
            />
          ))}
        </div>
      )}

      {extra.length > 0 && (
        <div className="mt-7 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            // text-foreground zamiast text-white: sekcja ma tło bg-background, więc w trybie
            // jasnym biały napis był niewidoczny (kontrast 1,11:1 — audyt 2026-10-06, F59).
            className="rounded-full border border-cyan/45 bg-foreground/5 px-8 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-foreground transition-colors hover:bg-foreground/10"
          >
            {expanded ? 'Zwiń galerię' : 'Pokaż więcej zdjęć'}
          </button>
        </div>
      )}
    </>
  )
}
