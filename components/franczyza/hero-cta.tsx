'use client'

import { trackFranchiseCta } from '@/lib/analytics'

export function HeroCta() {
  return (
    <a
      href="#zapis"
      onClick={() => trackFranchiseCta()}
      className="inline-flex items-center gap-2 rounded-full bg-emerald px-7 py-4 font-mono text-sm font-bold uppercase tracking-[0.12em] text-emerald-950 transition-transform hover:-translate-y-0.5"
    >
      Zapisz się na listę <span aria-hidden>↓</span>
    </a>
  )
}
