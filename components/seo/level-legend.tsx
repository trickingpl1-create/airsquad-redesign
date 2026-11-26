'use client'

import { useState } from 'react'
import { GROUP_LEVELS, type GroupTier } from '@/lib/content/levels'
import { cn } from '@/lib/utils'

// Znaczek poziomu na karcie grupy. Zwykły <span>, bo karta jest linkiem
// (<a>) do AIPAX — przycisk w środku byłby niepoprawnym zagnieżdżeniem.
export function LevelChip({ tier }: { tier: GroupTier }) {
  const L = GROUP_LEVELS[tier]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-2.5 font-mono text-[11px] font-bold tracking-[0.04em]',
        L.tone.soft,
        L.tone.text
      )}
    >
      <span className={cn('grid h-[18px] min-w-[22px] place-items-center rounded-full px-1 text-[10px] text-card', L.tone.solid)}>
        {L.code}
      </span>
      {L.name}
    </span>
  )
}

// Rozwijane „Co ćwiczymy” pod kartą grupy (wariant C z makiety). Natywny
// <details> — działa bez JS i jest dostępny z klawiatury.
export function LevelDetails({ tier }: { tier: GroupTier }) {
  const L = GROUP_LEVELS[tier]
  return (
    <details className="group/details mx-6 mb-5 border-t border-dashed border-border pt-3">
      <summary
        className={cn(
          'flex cursor-pointer list-none items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] [&::-webkit-details-marker]:hidden',
          L.tone.text
        )}
      >
        Co ćwiczymy
        <span aria-hidden className="text-sm leading-none group-open/details:hidden">+</span>
        <span aria-hidden className="hidden text-sm leading-none group-open/details:inline">–</span>
      </summary>
      <ul className="mt-2 grid gap-1 text-[13px] text-foreground">
        {L.skills.map((s) => (
          <li key={s} className="flex gap-2">
            <span aria-hidden className={cn('mt-[7px] size-1.5 flex-none rounded-[2px]', L.tone.solid)} />
            {s}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">
        <b className="font-semibold text-foreground">Przejście wyżej:</b> {L.next}
      </p>
    </details>
  )
}

// Legenda pod grafikiem grup (wariant A z makiety 2026-10-26). Kliknięcie
// poziomu pokazuje jego opis i podświetla karty tego poziomu w siatce
// `gridId` (atrybuty data-dim / data-hl na kartach z data-tier). Ponowne
// kliknięcie zdejmuje podświetlenie. Na starcie nic nie jest przyciemnione —
// opis pokazuje pierwszy poziom, żeby sekcja nie była pusta.
export function LevelLegend({ tiers, gridId }: { tiers: GroupTier[]; gridId: string }) {
  const [active, setActive] = useState<GroupTier | null>(null)
  const shown = active ?? tiers[0]
  const L = GROUP_LEVELS[shown]

  const select = (tier: GroupTier) => {
    const next = active === tier ? null : tier
    setActive(next)
    document.querySelectorAll<HTMLElement>(`#${gridId} [data-tier]`).forEach((card) => {
      const match = card.dataset.tier === next
      card.dataset.dim = String(next !== null && !match)
      card.dataset.hl = String(match)
    })
  }

  return (
    <div className="mt-8 grid gap-4 rounded-3xl border border-border bg-card p-6">
      <div>
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-cyan">Legenda poziomów</p>
        <p className="mt-2 max-w-[62ch] text-muted-foreground">
          Cyfra w nazwie grupy to poziom. Nowe dzieci zaczynają w grupie NABÓR, a o przejściu wyżej decyduje trener.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {tiers.map((tier) => {
          const T = GROUP_LEVELS[tier]
          const pressed = active === tier
          return (
            <button
              key={tier}
              type="button"
              aria-pressed={pressed}
              onClick={() => select(tier)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-3.5 font-mono text-xs font-semibold transition-colors',
                pressed ? cn('border-current', T.tone.soft, T.tone.text) : 'border-border text-foreground hover:border-foreground/30'
              )}
            >
              <span className={cn('grid h-[22px] min-w-[26px] place-items-center rounded-full px-1.5 text-[11px] text-card', T.tone.solid)}>
                {T.code}
              </span>
              <span className={pressed ? 'text-foreground' : undefined}>{T.name}</span>
            </button>
          )
        })}
      </div>
      <div className="grid gap-5 border-t border-dashed border-border pt-4 md:grid-cols-[1fr_1.3fr]" aria-live="polite">
        <div>
          <p className={cn('font-mono text-[11px] font-bold uppercase tracking-[0.14em]', L.tone.text)}>{L.label}</p>
          <p className="display-bold text-3xl leading-tight text-foreground" style={{ fontWeight: 400 }}>
            {L.name}
          </p>
          <p className="mt-1 text-muted-foreground">{L.who}</p>
        </div>
        <div>
          <ul className="grid gap-1 text-sm text-foreground">
            {L.skills.map((s) => (
              <li key={s} className="flex gap-2">
                <span aria-hidden className={cn('mt-[7px] size-1.5 flex-none rounded-[2px]', L.tone.solid)} />
                {s}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            <b className="font-semibold text-foreground">Przejście wyżej:</b> {L.next}
          </p>
        </div>
      </div>
    </div>
  )
}
