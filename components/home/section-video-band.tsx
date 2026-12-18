import type { ReactNode } from 'react'
import { LoopVideo } from '@/components/loop-video'

/**
 * Pas sekcji z filmem w tle — ten sam efekt co hero na stronie głównej
 * (parallax), ale ograniczony do jednego bloku. Wideo jest PRZYPIĘTE (sticky):
 * „stoi" w viewport podczas przewijania sekcji będących w środku, a gdy blok się
 * kończy, sticky puszcza i kolejna (nieprzezroczysta) sekcja je zakrywa.
 * `-mb-[100vh]` zdejmuje wysokość warstwy wideo z układu, więc treść (z-10)
 * nachodzi na film zamiast lądować pod nim. Sticky, a nie fixed — żeby nie
 * kolidować z fixed-wideo hero (dwa fixed inset-0 z-0 nachodziłyby na siebie).
 *
 * Sekcje w środku muszą mieć przezroczyste tło (bez bg-*), inaczej zasłonią film.
 */
export function SectionVideoBand({ children }: { children: ReactNode }) {
  return (
    <div className="relative bg-black">
      <div
        aria-hidden
        className="pointer-events-none sticky top-0 -mb-[100vh] h-screen overflow-hidden"
      >
        {/* Wycinek 60–76 s filmu AIRMEETING 2026 (YouTube w4_uA0wOyak) z własnego
            serwera. Film ma kinowe pasy 2,39:1 — w YouTube chowało je powiększenie
            scale-[1.4], tu są wycięte już w plikach (kadr 16:9 i pionowy 9:16). */}
        <LoopVideo
          src="/video/band-airmeeting"
          mobileSrc="/video/band-airmeeting-mobile"
          poster="/video/band-airmeeting-poster.webp"
          mobilePoster="/video/band-airmeeting-poster-mobile.webp"
          activation="visible"
          className="absolute inset-0 opacity-95"
        />
        {/* Przyciemnienie dla czytelności treści nad filmem (jak w hero). */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in oklch, var(--background) 88%, transparent) 0%, color-mix(in oklch, var(--background) 60%, transparent) 45%, color-mix(in oklch, var(--background) 88%, transparent) 100%)',
          }}
        />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  )
}
