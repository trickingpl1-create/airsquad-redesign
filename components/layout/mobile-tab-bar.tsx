'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ChevronDown, Home, MapPin, Menu, MessageCircle, Phone, Plus } from 'lucide-react'
import { AipaxModal } from '@/components/aipax-modal'
import { EnrolPicker } from '@/components/enrol-picker'
import { cityLinks, navLinks } from '@/components/layout/nav-links'
import { cn } from '@/lib/utils'
import type { EnrolCity } from '@/lib/content/enrol-cities'

// Dolny pasek nawigacji na telefonie i tablecie (poniżej lg), jak w aplikacjach:
// Start · Miasta · [Zapisz] · Zapytaj · Menu. Zastępuje tam hamburger w nagłówku,
// pływający przycisk „Zapisz się" (enrol-fab, teraz tylko desktop) i przycisk
// czatu. Zawsze widoczny (decyzja użytkownika 2026-12-05).
//
// Miasta, Zapisz i Menu otwierają arkusz od dołu. Zapytaj otwiera czat AI
// (public/chat-widget.js wystawia window.airsquadChat). Tam, gdzie czat nie
// działa (widżet startuje tylko na hostach ze swojej listy), w tym miejscu
// jest Kontakt.
//
// Wysokość paska = --tabbar-h w app/globals.css; <body> ma pod nią podkładkę,
// a inne dolne paski (koszyk w /sklep) siadają nad nim.

type Sheet = 'cities' | 'enrol' | 'menu' | null

declare global {
  interface Window {
    airsquadChat?: { open: () => void; close: () => void }
  }
}

function BottomSheet({
  label,
  onClose,
  children,
}: {
  label: string
  onClose: () => void
  children: ReactNode
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[65] lg:hidden">
      <div aria-hidden className="absolute inset-0 animate-in fade-in bg-black/50" onClick={onClose} />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="absolute inset-x-0 bottom-0 flex max-h-[80dvh] flex-col rounded-t-3xl border-t border-border bg-card shadow-2xl animate-in slide-in-from-bottom duration-200"
      >
        <div className="relative flex items-center justify-between px-5 pb-2 pt-5">
          <span aria-hidden className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-foreground/20" />
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-foreground/60">
            {label}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij"
            className="grid h-9 w-9 place-items-center rounded-full text-foreground/60 hover:bg-foreground/5 hover:text-foreground"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          {children}
        </div>
      </section>
    </div>
  )
}

const rowClass =
  'flex items-center justify-between border-b border-border py-3.5 font-mono text-[13px] font-bold tracking-[0.12em] text-foreground/75 transition-colors hover:text-cyan'

export function MobileTabBar({ cities }: { cities: EnrolCity[] }) {
  const pathname = usePathname() ?? '/'
  const [sheet, setSheet] = useState<Sheet>(null)
  const [aipaxCity, setAipaxCity] = useState<EnrolCity | null>(null)
  const [chatReady, setChatReady] = useState(false)

  const close = useCallback(() => setSheet(null), [])

  // Widżet czatu ładuje się leniwie (lazyOnload), więc zwykle zgłasza się po nas.
  useEffect(() => {
    if (window.airsquadChat) setChatReady(true)
    const onReady = () => setChatReady(true)
    window.addEventListener('airsquad-chat:ready', onReady)
    return () => window.removeEventListener('airsquad-chat:ready', onReady)
  }, [])

  // Zmiana strony zamyka arkusz (np. powrót przeglądarki przy otwartym menu).
  useEffect(() => {
    setSheet(null)
  }, [pathname])

  const path = pathname.replace(/\/$/, '') || '/'
  const onCity = path === '/lokalizacje' || cityLinks.some((c) => c.href === path)
  const toggle = (s: Exclude<Sheet, null>) => setSheet((cur) => (cur === s ? null : s))

  // Pływająca kapsuła (wariant zaakceptowany 2026-12-05, kolory wg wariantu „B"):
  // aktywna strona = subtelna szara pigułka; fiolet tylko jako obwódka kafelka
  // „Zapisz się"; „Zapytaj" stale zielone — ten sam zielony co przycisk
  // „Zapytaj Flika" na komputerze (public/chat-widget.js). Obwódka fokusu tylko z klawiatury
  // (focus-visible) — po dotknięciu nie zostaje prostokątna ramka.
  const base =
    'flex h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full text-[10.5px] leading-none outline-none transition-colors focus-visible:ring-2 focus-visible:ring-violet-soft/60'
  const tab = (active: boolean) =>
    cn(
      base,
      active ? 'bg-foreground/[0.07] font-semibold text-foreground' : 'font-medium text-foreground/55 hover:text-foreground/85',
    )
  const icon = 'h-5 w-5'
  const stroke = 1.75

  return (
    <>
      <nav
        aria-label="Nawigacja mobilna"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-2.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="pointer-events-auto mx-auto flex h-16 max-w-md items-center rounded-full border border-border bg-card/95 px-1.5 shadow-[0_10px_30px_rgb(0_0_0/0.35)] backdrop-blur-xl">
          <Link href="/" className={tab(path === '/' && !sheet)} aria-current={path === '/' ? 'page' : undefined}>
            <Home className={icon} strokeWidth={stroke} aria-hidden />
            Start
          </Link>
          <button
            type="button"
            onClick={() => toggle('cities')}
            aria-expanded={sheet === 'cities'}
            className={tab(sheet === 'cities' || (onCity && !sheet))}
          >
            <MapPin className={icon} strokeWidth={stroke} aria-hidden />
            Miasta
          </button>

          {/* Zapisz: przezroczysty kafelek z fioletową obwódką, w linii z zakładkami */}
          <button
            type="button"
            onClick={() => toggle('enrol')}
            aria-expanded={sheet === 'enrol'}
            className="group flex h-[52px] min-w-0 flex-[1.15] flex-col items-center justify-center gap-1 rounded-full text-[10.5px] font-semibold leading-none text-foreground outline-none focus-visible:ring-2 focus-visible:ring-violet-soft/60"
          >
            <span
              aria-hidden
              className="grid h-[30px] w-[46px] place-items-center rounded-[11px] border-[1.5px] border-violet-soft text-foreground transition-transform group-active:scale-95"
            >
              <Plus className="h-[19px] w-[19px]" strokeWidth={2} />
            </span>
            Zapisz się
          </button>

          {chatReady ? (
            <button
              type="button"
              onClick={() => {
                setSheet(null)
                window.airsquadChat?.open()
              }}
              className={cn(base, 'font-medium text-[#129c4a] hover:text-[#129c4a]/80 dark:text-[#3ddc5f] dark:hover:text-[#3ddc5f]/80')}
            >
              <MessageCircle className={icon} strokeWidth={stroke} aria-hidden />
              Zapytaj
            </button>
          ) : (
            <Link href="/kontakt" className={tab(path === '/kontakt' && !sheet)}>
              <Phone className={icon} strokeWidth={stroke} aria-hidden />
              Kontakt
            </Link>
          )}
          <button
            type="button"
            onClick={() => toggle('menu')}
            aria-expanded={sheet === 'menu'}
            className={tab(sheet === 'menu')}
          >
            <Menu className={icon} strokeWidth={stroke} aria-hidden />
            Menu
          </button>
        </div>
      </nav>

      {sheet === 'cities' && (
        <BottomSheet label="Lokalizacje" onClose={close}>
          <div className="flex flex-col">
            {cityLinks.map((c) => (
              <Link key={c.href} href={c.href} onClick={close} className={rowClass}>
                {c.label.toUpperCase()}
                <span aria-hidden className="text-foreground/30">→</span>
              </Link>
            ))}
            <Link href="/lokalizacje" onClick={close} className={cn(rowClass, 'border-b-0 text-violet-soft')}>
              WSZYSTKIE LOKALIZACJE
              <span aria-hidden>→</span>
            </Link>
          </div>
        </BottomSheet>
      )}

      {sheet === 'enrol' && (
        <BottomSheet label="Zapisy" onClose={close}>
          <div className="pt-1">
            <EnrolPicker
              cities={cities}
              onCity={(c) => {
                setSheet(null)
                setAipaxCity(c)
              }}
              onNavigate={close}
            />
          </div>
        </BottomSheet>
      )}

      {sheet === 'menu' && (
        <BottomSheet label="Menu" onClose={close}>
          <nav aria-label="Menu" className="flex flex-col">
            {navLinks.map((link) =>
              'items' in link ? (
                <div key={link.label} className="border-b border-border py-3.5">
                  <span className="font-mono text-[13px] font-bold tracking-[0.12em] text-foreground/75">
                    {link.label}
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {link.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={close}
                        className="rounded-full border border-border px-3.5 py-1.5 font-mono text-xs font-bold tracking-[0.08em] text-foreground/70 transition-colors hover:border-cyan hover:text-cyan"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link key={link.href} href={link.href} onClick={close} className={rowClass}>
                  {link.label}
                  <span aria-hidden className="text-foreground/30">→</span>
                </Link>
              ),
            )}
          </nav>
        </BottomSheet>
      )}

      {aipaxCity && (
        <AipaxModal
          formId={aipaxCity.formId}
          title={`Zapisy — ${aipaxCity.name}`}
          onClose={() => setAipaxCity(null)}
          tracking={{ city: aipaxCity.slug, type: 'nabor', source: 'tabbar' }}
        />
      )}
    </>
  )
}
