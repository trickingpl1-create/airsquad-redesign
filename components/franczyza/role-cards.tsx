'use client'

import { Briefcase, Building2, Dumbbell, ArrowDown } from 'lucide-react'
import { FRANCHISE_ROLE_EVENT } from './franchise-form'
import type { FranchiseLeadRole } from '@/lib/types/database'

const CARDS: { role: FranchiseLeadRole; icon: typeof Dumbbell; title: string; text: string }[] = [
  {
    role: 'trener',
    icon: Dumbbell,
    title: 'Trener lub absolwent AWF',
    text: 'Prowadzisz zajęcia i chcesz mieć własne grupy we własnym mieście, bez budowania wszystkiego od zera.',
  },
  {
    role: 'klub',
    icon: Building2,
    title: 'Klub lub szkoła tańca',
    text: 'Masz salę i uczestników, chcesz dodać akrobatykę z gotowym programem.',
  },
  {
    role: 'inwestor',
    icon: Briefcase,
    title: 'Inwestor',
    text: 'Myślisz o sali akrobatycznej i szukasz sprawdzonego modelu oraz marki.',
  },
]

/** Klik w kartę ustawia rolę w formularzu na dole i przewija do niego. */
export function RoleCards() {
  function pick(role: FranchiseLeadRole) {
    window.dispatchEvent(new CustomEvent(FRANCHISE_ROLE_EVENT, { detail: role }))
    document.getElementById('zapis')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {CARDS.map((c) => (
        <button
          key={c.role}
          type="button"
          onClick={() => pick(c.role)}
          className="group flex flex-col rounded-3xl border border-border bg-card p-7 text-left transition-all hover:-translate-y-1 hover:border-emerald/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald"
        >
          <c.icon className="h-8 w-8 text-emerald" aria-hidden />
          <h3 className="display-bold mt-4 text-2xl text-foreground" style={{ fontWeight: 400 }}>
            {c.title}
          </h3>
          <p className="mt-2 flex-1 text-[15px] leading-relaxed text-foreground/80">{c.text}</p>
          <span className="mt-5 inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-emerald">
            To ja — zapisz mnie <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden />
          </span>
        </button>
      ))}
    </div>
  )
}
