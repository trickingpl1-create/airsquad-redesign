import { CoverImage } from '@/components/cover-image'
import { CtaMiniForm } from './cta-mini-form'
import type { EnrolCity } from '@/lib/content/enrol-cities'

const stats = [
  { value: '1100+', label: 'uczniów / sezon', color: 'text-violet-soft' },
  { value: '8', label: 'miast', color: 'text-cyan' },
  { value: '10', label: 'lat istnienia', color: 'text-pink' },
] as const

export function CTASection({ cities }: { cities: EnrolCity[] }) {
  return (
    <section
      id="zapisz"
      className="relative overflow-hidden bg-background px-6 py-24 md:px-10 md:py-32"
    >
      {/* Semitransparent background photo */}
      <CoverImage src="/images/bg-zapisz.webp" className="opacity-10" />
      {/* Gradient overlay to darken edges and keep text legible */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, transparent 30%, var(--background) 80%)',
        }}
      />
      <div
        aria-hidden
        className="halftone-overlay absolute inset-0 text-primary opacity-[0.04]"
      />
      <div
        aria-hidden
        className="absolute -left-32 top-16 h-[460px] w-[460px] rounded-full opacity-15"
        style={{
          background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-14">
        {/* LEFT — heading + stats */}
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-violet-soft md:text-[13px]">
            Dołącz do treningu
          </p>
          <h2 className="display-bold mt-3 text-balance text-4xl text-foreground md:text-5xl lg:text-6xl" style={{ fontWeight: 400 }}>
            Zapisz dziecko na{' '}
            <span className="gradient-text">pierwszy trening</span>.
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
            Odzywamy się w ciągu 48 godzin, aby dobrać grupę poziomem do
            dziecka. Pierwszy trening kosztuje 40 zł — przyjdź i sprawdź…
          </p>

          <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-6">
            {stats.map((s) => (
              // Grupa w <dl> może mieć tylko <dt>/<dd> (wcześniej był tu <div>
              // z etykietą i jej ukryta kopia w <dt> — błąd w Lighthouse).
              // Widoczna etykieta jest teraz <dt>; flex-col-reverse zostawia
              // liczbę nad etykietą, a czytnik czyta „etykieta: wartość".
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="mt-1 font-mono text-xs uppercase tracking-[0.14em] text-foreground/75">
                  {s.label}
                </dt>
                <dd className={`stat-number text-3xl md:text-4xl ${s.color}`} style={{ fontWeight: 400 }}>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* RIGHT — mini-formularz: miasto + poziom → modal z formularzem AIPAX */}
        <CtaMiniForm cities={cities} />
      </div>
    </section>
  )
}
