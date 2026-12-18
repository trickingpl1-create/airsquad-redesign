'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect } from 'react'
import { ShoppingBag, Moon, Sun, ChevronDown } from 'lucide-react'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { navLinks } from '@/components/layout/nav-links'

function ThemeToggleButton() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5" />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label="Zmień motyw"
      className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-foreground/70 transition-colors hover:border-white/20 hover:text-foreground"
    >
      {theme === 'dark' ? <Sun className="h-[15px] w-[15px]" /> : <Moon className="h-[15px] w-[15px]" />}
    </button>
  )
}

export function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <>
      {/* Main header */}
      <header
        className={cn(
          'fixed top-0 z-40 w-full transition-all duration-300',
          scrolled
            ? 'border-b border-white/8 bg-background/80 backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="container mx-auto flex h-[58px] items-center justify-between px-4">

          {/* Logo */}
          <Link href="/" className="group flex items-center gap-2">
            <Image
              src="/images/airsquad-logo-w400.webp"
              alt="Air Squad"
              width={400}
              height={240}
              className="h-[42px] w-auto object-contain drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]"
              // Ten sam plik co logo w hero strony głównej (element LCP). React
              // robi jeden preload na adres — z PIERWSZEGO wystąpienia, czyli
              // stąd — więc fetchPriority musi być tutaj, inaczej preload idzie
              // bez niego mimo atrybutu w hero.
              priority
              fetchPriority="high"
            />
            <span className="hidden font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-foreground/40 xl:inline">
              // Est. 2003
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            className="hidden items-center gap-5 lg:flex"
            aria-label="Główna nawigacja"
          >
            {navLinks.map((link) =>
              'items' in link ? (
                <DropdownMenu key={link.label}>
                  <DropdownMenuTrigger className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold tracking-[0.16em] text-foreground/65 outline-none transition-colors hover:text-cyan focus-visible:text-cyan">
                    {link.label}
                    {'badge' in link && (
                      <span className="inline-flex h-5 items-center rounded-full bg-emerald px-2 py-0.5 text-[8px] font-black text-emerald-950">
                        {link.badge}
                      </span>
                    )}
                    <ChevronDown className="h-3 w-3" aria-hidden />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="min-w-[180px]">
                    {link.items.map((item) => (
                      <DropdownMenuItem key={item.href} asChild>
                        <Link
                          href={item.href}
                          className="font-mono text-[11px] font-bold tracking-[0.1em]"
                        >
                          {item.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative font-mono text-[10.5px] font-bold tracking-[0.16em] text-foreground/65 transition-colors hover:text-cyan focus-visible:text-cyan focus-visible:outline-none"
                >
                  {link.label}
                </Link>
              ),
            )}
          </nav>

          {/* Desktop right */}
          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggleButton />
            <Link
              href="/kontakt"
              className="flex items-center gap-1.5 rounded-full px-5 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition-all hover:opacity-90"
              style={{
                background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
              }}
            >
              Zapisz dziecko
              <span aria-hidden>→</span>
            </Link>
          </div>

          {/* Mobile controls — menu i zapisy są w dolnym pasku (components/layout/mobile-tab-bar.tsx) */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <ThemeToggleButton />
            <Link
              href="/sklep"
              aria-label="Sklep"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-foreground/70 hover:text-foreground"
            >
              <ShoppingBag className="h-[15px] w-[15px]" />
            </Link>
          </div>
        </div>
      </header>
    </>
  )
}
