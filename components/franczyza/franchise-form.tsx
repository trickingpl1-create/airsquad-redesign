'use client'

import { useEffect, useId, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { trackFranchiseLead } from '@/lib/analytics'
import type { FranchiseLeadRole } from '@/lib/types/database'
import { CLUB_CONTACT } from '@/lib/content/cities'

export const FRANCHISE_ROLES: { value: FranchiseLeadRole; label: string }[] = [
  { value: 'trener', label: 'Trener / absolwent AWF' },
  { value: 'klub', label: 'Klub lub szkoła tańca' },
  { value: 'inwestor', label: 'Inwestor' },
  { value: 'inne', label: 'Inne' },
]

/** Karty „Dla kogo” wysyłają to zdarzenie, a formularz ustawia rolę. */
export const FRANCHISE_ROLE_EVENT = 'airsquad:franchise-role'

const MAILTO = `mailto:${CLUB_CONTACT.email}?subject=${encodeURIComponent(
  'Franczyza Air Squad — lista zainteresowanych',
)}`

const inputCls =
  'w-full rounded-2xl border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-foreground/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald'
const labelCls =
  'mb-1.5 block font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground/75'

type Status = 'idle' | 'sending' | 'ok' | 'error'

export function FranchiseForm({ variant = 'full' }: { variant?: 'compact' | 'full' }) {
  const id = useId()
  const compact = variant === 'compact'
  const [role, setRole] = useState<FranchiseLeadRole | ''>('')
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (compact) return
    const onRole = (e: Event) => {
      const value = (e as CustomEvent<FranchiseLeadRole>).detail
      setRole(value)
      setErrors((prev) => ({ ...prev, role: '' }))
    }
    window.addEventListener(FRANCHISE_ROLE_EVENT, onRole)
    return () => window.removeEventListener(FRANCHISE_ROLE_EVENT, onRole)
  }, [compact])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    const fd = new FormData(e.currentTarget)
    const get = (k: string) => String(fd.get(k) ?? '').trim()

    // Pole-pułapka: człowiek go nie widzi; bot wypełnia — udajemy sukces.
    if (get('website')) {
      setStatus('ok')
      return
    }

    const lead = {
      name: get('name'),
      email: get('email'),
      phone: get('phone') || null,
      city: get('city'),
      role: get('role') as FranchiseLeadRole | '',
      message: get('message').slice(0, 1000) || null,
      consent: fd.get('consent') === 'on',
    }

    const next: Record<string, string> = {}
    if (!lead.name) next.name = 'Podaj imię i nazwisko.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) next.email = 'Podaj poprawny e-mail.'
    if (!lead.city) next.city = 'Podaj miasto.'
    if (!lead.role) next.role = 'Wybierz, kim jesteś.'
    if (!lead.consent) next.consent = 'Zaznacz zgodę, żebyśmy mogli się odezwać.'
    setErrors(next)
    if (Object.keys(next).length) return

    setStatus('sending')
    // Zgłoszenie idzie e-mailem do biura (public/api/franczyza.php) — bez bazy danych.
    try {
      const res = await fetch('/api/franczyza.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...lead, source: compact ? 'franczyza-hero' : 'franczyza' }),
      })
      const json = (await res.json().catch(() => null)) as { ok?: boolean } | null
      if (!res.ok || !json?.ok) {
        setStatus('error')
        return
      }
    } catch {
      setStatus('error')
      return
    }
    trackFranchiseLead({ role: lead.role })
    setStatus('ok')
  }

  if (status === 'ok') {
    return (
      <div role="status" className="rounded-3xl border border-emerald/40 bg-emerald/10 p-6 text-center">
        <p className="display-bold text-2xl text-foreground" style={{ fontWeight: 400 }}>
          Dziękujemy!
        </p>
        <p className="mt-2 text-base text-foreground/85">
          Jesteś na liście. Odezwiemy się, gdy oferta będzie gotowa.
        </p>
      </div>
    )
  }

  const err = (k: string) =>
    errors[k] ? (
      <p id={`${id}-${k}-err`} className="mt-1.5 text-sm text-destructive">
        {errors[k]}
      </p>
    ) : null
  const aria = (k: string) =>
    errors[k] ? { 'aria-invalid': true, 'aria-describedby': `${id}-${k}-err` } : {}

  return (
    // WebMCP (lib/webmcp.ts): agent może WYPEŁNIĆ zgłoszenie, ale bez
    // toolautosubmit — dane osobowe wysyła człowiek, klikając przycisk.
    // `required` opisuje agentowi pola obowiązkowe; walidację i tak robimy sami
    // (noValidate), z komunikatami pod polami.
    <form
      onSubmit={onSubmit}
      noValidate
      toolname="franchise_application"
      tooldescription="Wypełnia zgłoszenie zainteresowania franczyzą Air Squad (otwarcie sekcji klubu w nowym mieście). Wysyła je użytkownik."
      className="space-y-4"
    >
      <div className={compact ? 'space-y-4' : 'grid gap-4 md:grid-cols-2'}>
        <div>
          <label htmlFor={`${id}-name`} className={labelCls}>Imię i nazwisko</label>
          <input id={`${id}-name`} name="name" required autoComplete="name" className={inputCls} {...aria('name')} />
          {err('name')}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className={labelCls}>E-mail</label>
          <input id={`${id}-email`} name="email" type="email" required autoComplete="email" className={inputCls} {...aria('email')} />
          {err('email')}
        </div>
        {!compact && (
          <div>
            <label htmlFor={`${id}-phone`} className={labelCls}>
              Telefon <span className="normal-case tracking-normal text-foreground/50">(opcjonalnie)</span>
            </label>
            <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" className={inputCls} />
          </div>
        )}
        <div>
          <label htmlFor={`${id}-city`} className={labelCls}>Miasto</label>
          <input id={`${id}-city`} name="city" required autoComplete="address-level2" className={inputCls} {...aria('city')} />
          {err('city')}
        </div>
        <div className={compact ? '' : 'md:col-span-2'}>
          <label htmlFor={`${id}-role`} className={labelCls}>Kim jesteś</label>
          <select
            id={`${id}-role`}
            name="role"
            required
            value={role}
            onChange={(e) => {
              setRole(e.target.value as FranchiseLeadRole)
              setErrors((prev) => ({ ...prev, role: '' }))
            }}
            className={inputCls}
            {...aria('role')}
          >
            <option value="" disabled>
              Wybierz…
            </option>
            {FRANCHISE_ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          {err('role')}
        </div>
        {!compact && (
          <div className="md:col-span-2">
            <label htmlFor={`${id}-message`} className={labelCls}>
              Wiadomość <span className="normal-case tracking-normal text-foreground/50">(opcjonalnie)</span>
            </label>
            <textarea id={`${id}-message`} name="message" rows={4} maxLength={1000} className={inputCls} />
          </div>
        )}
      </div>

      {/* Pole-pułapka na boty — ukryte dla ludzi i czytników ekranu */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Strona www
          <input name="website" tabIndex={-1} autoComplete="off" toolparamdescription="Pole techniczne — zawsze zostaw puste." />
        </label>
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm leading-relaxed text-foreground/80">
          <input
            name="consent"
            required
            toolparamdescription="Zgoda na kontakt w sprawie franczyzy. Musi ją zaznaczyć sam użytkownik — nie zaznaczaj jej za niego."
            type="checkbox"
            className="mt-1 h-5 w-5 flex-shrink-0 accent-emerald"
            onChange={() => setErrors((prev) => ({ ...prev, consent: '' }))}
            {...aria('consent')}
          />
          <span>
            Wyrażam zgodę na kontakt w sprawie franczyzy Air Squad. Administratorem danych jest Air
            Squad, szczegóły w{' '}
            <Link href="/polityka-prywatnosci/" className="underline underline-offset-2 hover:text-emerald">
              polityce prywatności
            </Link>
            .
          </span>
        </label>
        {err('consent')}
      </div>

      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full rounded-full bg-emerald px-6 py-4 font-mono text-sm font-bold uppercase tracking-[0.12em] text-emerald-950 transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70 md:w-auto"
      >
        {status === 'sending' ? 'Wysyłam…' : 'Zapisz się'}
      </button>

      {status === 'error' && (
        <div role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-foreground/90">
          Nie udało się wysłać. Spróbuj ponownie albo zadzwoń:{' '}
          <a href={`tel:${CLUB_CONTACT.phoneSchema}`} className="font-bold underline">
            728 559 101
          </a>
          . Możesz też{' '}
          <a href={MAILTO} className="font-bold underline">
            napisać e-mail
          </a>
          .
        </div>
      )}
    </form>
  )
}
