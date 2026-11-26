// Legenda poziomów grup (sekcja „Którą grupę wybrać?” na podstronach miast).
// Treść z makiety „Legenda poziomów Air Squad” (2026-10-23). Grupy w
// lib/content/cities.ts wskazują poziom polem `tier` (klucz z GROUP_LEVELS).

export type GroupTier = 'nabor' | 'l1' | 'l12' | 'l2' | 'l3' | 'pro' | 't0' | 't1' | 'adult'

export interface GroupLevel {
  /** Krótki kod na znaczku: N, 1, 1.2, PRO… */
  code: string
  /** Etykieta nad nazwą w szczegółach, np. „Poziom 2” */
  label: string
  name: string
  /** Klasy Tailwind dla koloru poziomu: tło znaczka, tekst, obwódka/poświata */
  tone: { solid: string; text: string; ring: string; soft: string }
  who: string
  skills: string[]
  next: string
}

// Kolejność = kolejność w legendzie (od startu do PRO, potem osobne ścieżki).
export const TIER_ORDER: GroupTier[] = ['nabor', 'l1', 'l12', 'l2', 'l3', 'pro', 't0', 't1', 'adult']

export const GROUP_LEVELS: Record<GroupTier, GroupLevel> = {
  nabor: {
    code: 'N',
    label: 'Nabór',
    name: 'Start',
    tone: { solid: 'bg-emerald', text: 'text-emerald', ring: 'ring-emerald', soft: 'bg-emerald/10' },
    who: 'Nowe dzieci od 7 lat, bez doświadczenia.',
    skills: [
      'Przewrót w przód i w tył',
      'Świeca i mostek z leżenia',
      'Gwiazda (przerzut bokiem)',
      'Próby stania na rękach przy ścianie',
      'Bezpieczne lądowanie na AirTracku',
    ],
    next: 'Przewroty bez pomocy, gwiazda w linii, mostek utrzymany 5 s.',
  },
  l1: {
    code: '1',
    label: 'Poziom 1',
    name: 'Podstawa',
    tone: { solid: 'bg-cyan', text: 'text-cyan', ring: 'ring-cyan', soft: 'bg-cyan/10' },
    who: 'Dzieci po naborze, zwykle 1–2 treningi w tygodniu.',
    skills: [
      'Stanie na rękach, 3 s samodzielnie',
      'Mostek ze stania z asekuracją',
      'Gwiazda jednorącz',
      'Rundak (round-off)',
      'Skoki i przewroty na ścieżce AirTrack',
    ],
    next: 'Rundak z odbiciem, stanie na rękach 5 s.',
  },
  l12: {
    code: '1.2',
    label: 'Poziom 1.2',
    name: 'Pomost',
    tone: { solid: 'bg-accent', text: 'text-accent', ring: 'ring-accent', soft: 'bg-accent/10' },
    who: 'Grupa przejściowa między podstawą a średniozaawansowanymi.',
    skills: [
      'Przejście przez mostek w tył z asekuracją',
      'Przerzut w przód z asekuracją',
      'Rundak + wyskok kontra',
      'Stanie na rękach 10 s, chodzenie na rękach',
      'Flik-flak na ścieżce z asekuracją',
    ],
    next: 'Przejście przez mostek w tył samodzielnie.',
  },
  l2: {
    code: '2',
    label: 'Poziom 2',
    name: 'Średniozaawansowani',
    tone: { solid: 'bg-violet-soft', text: 'text-violet-soft', ring: 'ring-violet-soft', soft: 'bg-violet-soft/10' },
    who: 'Opanowana podstawa, często 2–3 treningi w tygodniu.',
    skills: [
      'Przejście przez mostek w przód i w tył',
      'Przerzut w przód samodzielnie',
      'Flik-flak samodzielnie na ścieżce',
      'Seria rundak – flik-flak',
      'Salto w przód z asekuracją',
    ],
    next: 'Rundak – flik-flak bez asekuracji, salto w tył z asekuracją.',
  },
  l3: {
    code: '3',
    label: 'Poziom 3',
    name: 'Zaawansowani',
    tone: { solid: 'bg-amber', text: 'text-amber', ring: 'ring-amber', soft: 'bg-amber/10' },
    who: 'Zawodnicy z pewnym flik-flakiem.',
    skills: [
      'Salto w tył z miejsca',
      'Salto w przód z rozbiegu',
      'Rundak – flik – salto',
      'Salto boczne / arabskie',
      'Kombinacje 3–4 elementów',
    ],
    next: 'Czyste salto w tył i serie, decyzja trenera o PRO.',
  },
  pro: {
    code: 'PRO',
    label: 'PRO',
    name: 'Grupa wyczynowa',
    tone: { solid: 'bg-pink', text: 'text-pink', ring: 'ring-pink', soft: 'bg-pink/10' },
    who: 'Najlepsi zawodnicy, pokazy i zawody.',
    skills: [
      'Salto ze śrubą',
      'Serie rundak – flik – salto – flik',
      'Układy pokazowe na AIR Meeting',
      'Przygotowanie motoryczne',
    ],
    next: 'Poziom docelowy.',
  },
  t0: {
    code: 'T',
    label: 'Tricking · nabór',
    name: 'Tricking start',
    tone: { solid: 'bg-muted-foreground', text: 'text-muted-foreground', ring: 'ring-muted-foreground', soft: 'bg-muted-foreground/10' },
    who: 'Młodzież od 9 lat, nowa w trickingu.',
    skills: [
      'Kopnięcia podstawowe: tornado, 360',
      'Butterfly kick',
      'Gwiazda i aerial z asekuracją',
      'Łączenie ruchów w krótkie combo',
    ],
    next: 'Czysty butterfly kick i tornado, pierwsze aerial.',
  },
  t1: {
    code: 'T·PRO',
    label: 'Tricking · PRO',
    name: 'Tricking zaawansowany',
    tone: { solid: 'bg-foreground', text: 'text-foreground', ring: 'ring-foreground', soft: 'bg-foreground/10' },
    who: 'Trickerzy z opanowanymi podstawami.',
    skills: ['540 kick, cheat 720', 'Aerial samodzielnie', 'Gainer, cork z asekuracją', 'Combo 3+ tricków'],
    next: 'Poziom docelowy.',
  },
  adult: {
    code: 'D',
    label: 'Dorośli',
    name: 'Dorośli',
    tone: { solid: 'bg-amber/60', text: 'text-amber', ring: 'ring-amber/60', soft: 'bg-amber/10' },
    who: 'Osoby dorosłe, każdy poziom.',
    skills: [
      'Mobilność i siła własnego ciała',
      'Stanie na rękach i mostek',
      'Przewroty, gwiazda, rundak',
      'Salta z asekuracją dla chętnych',
    ],
    next: 'Indywidualnie.',
  },
}

export function isGroupTier(v: unknown): v is GroupTier {
  return typeof v === 'string' && v in GROUP_LEVELS
}
