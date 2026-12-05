import { isWithdrawnLocation } from '@/lib/content/withdrawn-locations'

// Jedno źródło linków nawigacji: czyta je nagłówek (menu desktopowe) i dolny
// pasek na telefonie (components/layout/mobile-tab-bar.tsx — arkusze Menu i Miasta).

export const eventLinks = [
  { href: '/letni', label: 'Air Camp' },
  { href: '/airmeeting', label: 'Air Meeting' },
  { href: '/airnocka', label: 'AirNocka' },
]

export const cityLinks = [
  { href: '/rzeszow', label: 'Rzeszów' },
  { href: '/debica', label: 'Dębica' },
  { href: '/jaslo', label: 'Jasło' },
  { href: '/biecz', label: 'Biecz' },
  { href: '/brzostek', label: 'Brzostek' },
  { href: '/pilzno', label: 'Pilzno' },
  { href: '/tyczyn', label: 'Tyczyn' },
  // Wycofane lokalizacje odpadają niżej. Strony zostają pod adresami —
  // to chronione URL-e z docs/03-mapa-url.md.
].filter((city) => !isWithdrawnLocation(city.href.replaceAll('/', '')))

export type NavLink =
  | { href: string; label: string }
  | { label: string; badge?: string; items: { href: string; label: string }[] }

export const navLinks: NavLink[] = [
  { href: '/', label: 'STRONA GŁÓWNA' },
  { href: '/aktualnosci', label: 'AKTUALNOŚCI' },
  { label: 'OBOZY I WYDARZENIA', items: eventLinks },
  { label: 'LOKALIZACJE', items: cityLinks },
  { href: '/sklep', label: 'SKLEP' },
  { href: '/kontakt', label: 'KONTAKT' },
]
