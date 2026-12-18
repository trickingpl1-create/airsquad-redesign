import { generateSEOMetadata } from '@/lib/seo/metadata'
import { Metadata } from 'next'
import Image from 'next/image'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import {
  BookOpen,
  FileText,
  GraduationCap,
  Headset,
  Smartphone,
  Sparkles,
  Tent,
  Users,
  Phone,
} from 'lucide-react'
import { FranchiseForm } from '@/components/franczyza/franchise-form'
import { RoleCards } from '@/components/franczyza/role-cards'
import { HeroCta } from '@/components/franczyza/hero-cta'
import { CLUB_CONTACT } from '@/lib/content/cities'

// Zajawka franczyzy z zapisem na listę zainteresowanych (docs/09-franczyza-zajawka.md).
// Bez kwot, stawek i warunków umowy — przyjdą z pełną ofertą.
// Marka jest doklejana przez szablon title z app/layout.tsx.
export const metadata: Metadata = generateSEOMetadata({
  title: 'Franczyza — wkrótce, zapisz się na listę',
  description:
    'Otwórz Air Squad w swoim mieście. Program, szkolenie, marka i system zapisów od sieci. Zapisz się na listę zainteresowanych i dostań ofertę jako pierwszy.',
  canonical: '/franczyza/',
})

// „Co dostajesz” jako oś czasu: od przygotowań, przez nabór, po sezon.
const TIMELINE = [
  {
    stage: 'Przed startem',
    items: [
      { icon: BookOpen, title: 'Program i know-how', text: 'Program treningowy, konspekty zajęć i podręcznik prowadzenia grup.' },
      { icon: GraduationCap, title: 'Szkolenie', text: 'Szkolenie dla Ciebie i Twoich trenerów przed startem i w trakcie sezonu.' },
      { icon: FileText, title: 'Umowy i regulaminy', text: 'Gotowe wzory dla rodziców, sal i kadry.' },
    ],
  },
  {
    stage: 'Nabór',
    items: [
      { icon: Sparkles, title: 'Marka i materiały', text: 'Marka Air Squad, materiały naborowe i strona Twojego miasta na airsquad.pl.' },
      { icon: Users, title: 'Wsparcie naboru', text: 'Pomagamy zebrać pierwsze grupy, żebyś startował z pełnymi zajęciami.' },
    ],
  },
  {
    stage: 'Sezon',
    items: [
      { icon: Smartphone, title: 'System AIPAX', text: 'Zapisy, płatności i obecności w jednym systemie, bez arkuszy i gotówki.' },
      { icon: Headset, title: 'Obsługa rodziców', text: 'Część kontaktu z rodzicami bierzemy na siebie.' },
    ],
  },
  {
    stage: 'Dodatkowo',
    items: [
      { icon: Tent, title: 'Obozy i wydarzenia', text: 'Twoi uczestnicy jeżdżą na obozy i wydarzenia Air Squad, a Ty zarabiasz na tym dodatkowo.' },
    ],
  },
] as const

const LEVELS = [
  { name: 'Rookie', height: 'h-16 md:h-20' },
  { name: 'Player', height: 'h-24 md:h-32' },
  { name: 'Pro', height: 'h-32 md:h-44' },
] as const

const FAQ = [
  { q: 'Kiedy będzie oferta?', a: 'Pracujemy nad umowami i programem. Osoby z listy dostaną ją jako pierwsze.' },
  { q: 'Czy muszę mieć własną salę?', a: 'Nie. Zaczynamy od zajęć w wynajmowanych salach, np. szkolnych. Własna sala to kolejny etap.' },
  { q: 'Czy zapis do czegoś zobowiązuje?', a: 'Nie. To tylko lista osób, którym wyślemy ofertę.' },
  { q: 'W jakich miastach?', a: 'W całej Polsce, z pierwszeństwem dla miast bez grup Air Squad.' },
] as const

const kicker = 'font-mono text-xs font-bold uppercase tracking-[0.18em] text-emerald md:text-[13px]'
const h2 = 'display-bold mt-3 text-4xl text-foreground md:text-5xl'

export default function FranczyzaPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-background">
        {/* 1. Hero — zdjęcie pustej sali (bez dzieci), obok skrócony formularz na desktopie */}
        <section className="relative overflow-hidden border-b border-border pt-24">
          <Image
            src="/images/kontakt-hala.webp"
            alt=""
            fill
            // eager + high zamiast `priority`: priority emituje preload, który
            // wędruje w prefetchu RSC na każdą stronę linkującą /franczyza/
            // (Lighthouse na / zgłaszał „preloaded but not used”).
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/55" aria-hidden />
          <div className="container relative mx-auto grid items-center gap-10 px-4 py-16 md:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div>
              <p className={kicker}>Wkrótce // Franczyza Air Squad</p>
              <h1 className="display-bold mt-4 max-w-2xl text-5xl text-white md:text-7xl" style={{ fontWeight: 400 }}>
                Otwórz Air Squad w swoim <span className="text-emerald">mieście</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/90">
                Przygotowujemy program franczyzowy dla trenerów i klubów, które chcą prowadzić zajęcia
                akrobatyki pod marką Air Squad. Zapisz się na listę: dostaniesz ofertę jako pierwszy,
                zanim pokażemy ją publicznie.
              </p>
              <div className="mt-8 lg:hidden">
                <HeroCta />
              </div>
              <p className="mt-4 text-sm text-white/75">Bez zobowiązań. Napiszemy, gdy oferta będzie gotowa.</p>
            </div>
            <div className="hidden rounded-3xl border border-white/15 bg-background/95 p-7 shadow-2xl lg:block">
              <p className="display-bold text-2xl text-foreground" style={{ fontWeight: 400 }}>
                Zapisz się na listę
              </p>
              <p className="mb-5 mt-1 text-sm text-foreground/70">Pełny formularz z telefonem i wiadomością jest niżej.</p>
              <FranchiseForm variant="compact" />
            </div>
          </div>
        </section>

        {/* 2. Dla kogo */}
        <section className="container mx-auto px-4 py-16 md:py-24">
          <p className={kicker}>Dla kogo</p>
          <h2 className={h2} style={{ fontWeight: 400 }}>
            Kto może otworzyć Air Squad
          </h2>
          <div className="mt-10">
            <RoleCards />
          </div>
        </section>

        {/* 3. Co dostajesz — oś czasu */}
        <section className="border-y border-border bg-card/40">
          <div className="container mx-auto px-4 py-16 md:py-24">
            <p className={kicker}>Co dostajesz od Air Squad</p>
            <h2 className={h2} style={{ fontWeight: 400 }}>
              Od pierwszego dnia do pełnego sezonu
            </h2>
            <ol className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {TIMELINE.map((step, i) => (
                <li key={step.stage} className="border-t-2 border-emerald pt-5">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-emerald">
                    {String(i + 1).padStart(2, '0')} · {step.stage}
                  </p>
                  <ul className="mt-5 space-y-5">
                    {step.items.map((item) => (
                      <li key={item.title} className="flex gap-3">
                        <item.icon className="mt-0.5 h-6 w-6 flex-shrink-0 text-emerald" aria-hidden />
                        <div>
                          <h3 className="text-lg font-medium text-foreground">{item.title}</h3>
                          <p className="mt-1 text-[15px] leading-relaxed text-foreground/80">{item.text}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 4. Poziomy + 5. Start bez sprzętu — obie sekcje do potwierdzenia przez Gabriela */}
        <section className="container mx-auto grid gap-6 px-4 py-16 md:py-24 lg:grid-cols-2">
          <div className="rounded-3xl border border-border bg-card p-8">
            <p className={kicker}>Jak rośniesz</p>
            <h2 className="display-bold mt-3 text-3xl text-foreground md:text-4xl" style={{ fontWeight: 400 }}>
              Rośniesz razem z siecią
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-foreground/80 md:text-base">
              Operator zaczyna jako Rookie. Kolejne dni zajęć i udział w zawodach Air Squad otwierają
              poziomy Player i Pro: niższe opłaty dla sieci, pierwszeństwo do sąsiednich miast i do
              własnej sali.
            </p>
            <div className="mt-8 flex items-end gap-3" aria-label="Poziomy operatora: Rookie, Player, Pro">
              {LEVELS.map((l) => (
                <div
                  key={l.name}
                  className={`flex flex-1 items-end justify-center rounded-2xl pb-3 font-mono text-sm font-bold uppercase tracking-[0.12em] ${l.height} ${
                    l.name === 'Pro'
                      ? 'bg-gradient-to-t from-emerald to-[#b6f03c] text-emerald-950'
                      : 'border border-border bg-background text-foreground/85'
                  }`}
                >
                  {l.name}
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-center rounded-3xl border-2 border-emerald/60 bg-emerald/10 p-8">
            <p className={kicker}>Start bez dużego wkładu</p>
            <h2 className="display-bold mt-3 text-3xl text-foreground md:text-4xl" style={{ fontWeight: 400 }}>
              Możesz zacząć bez własnego sprzętu
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-foreground/85 md:text-base">
              Planujemy wariant, w którym sieć zapewnia AirTracki i materace, a Ty spłacasz je z obrotu.
              Szczegóły pokażemy w ofercie.
            </p>
          </div>
        </section>

        {/* 6. Formularz */}
        <section id="zapis" className="scroll-mt-24 border-t border-border bg-gradient-to-b from-emerald/10 to-background">
          <div className="container mx-auto grid gap-10 px-4 py-16 md:py-24 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div>
              <p className={kicker}>Lista zainteresowanych</p>
              <h2 className={h2} style={{ fontWeight: 400 }}>
                Zapisz się na listę zainteresowanych
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-foreground/85 md:text-base">
                Zostaw kontakt, a wyślemy Ci ofertę, gdy będzie gotowa. Zwykle odzywamy się też
                wcześniej, żeby porozmawiać o Twoim mieście.
              </p>
              <p className="mt-6 flex items-center gap-2 text-base text-foreground/85">
                <Phone className="h-5 w-5 text-emerald" aria-hidden />
                Wolisz zadzwonić?{' '}
                <a href={`tel:${CLUB_CONTACT.phoneSchema}`} className="font-bold text-foreground underline-offset-4 hover:underline">
                  {CLUB_CONTACT.phone}
                </a>
              </p>
            </div>
            <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
              <FranchiseForm />
            </div>
          </div>
        </section>

        {/* 7. FAQ */}
        <section className="container mx-auto max-w-3xl px-4 py-16 md:py-24">
          <p className={kicker}>Pytania</p>
          <h2 className={h2} style={{ fontWeight: 400 }}>
            Najczęstsze pytania
          </h2>
          <div className="mt-8 divide-y divide-border rounded-3xl border border-border bg-card">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium text-foreground">
                  {f.q}
                  <span className="text-2xl text-emerald transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-3 text-[15px] leading-relaxed text-foreground/80 md:text-base">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
