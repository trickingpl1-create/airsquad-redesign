import { YouTubeFacade } from '@/components/youtube-facade'
import Image from 'next/image'
import Link from 'next/link'
import { StructuredData, Breadcrumb } from '@/lib/seo/metadata'
import { SITE_URL } from '@/lib/seo/site'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { SectionHeader } from '@/components/home/section-header'
import { CityVideo } from '@/components/seo/city-video'
import { ExpandableGallery } from '@/components/seo/expandable-gallery'
import { CLUB_CONTACT } from '@/lib/content/cities'
import { CoverImage } from '@/components/cover-image'
import {
  CardChapterButtons,
  ChapterChip,
  PremiereFilm,
  PromoGate,
} from '@/components/seo/camp-film'
import { isoDuration } from '@/lib/camp-film'
import type { Event } from '@/lib/types/database'

// Landing /letni/ (Air Camp, chroniony URL SEO — docs/03-mapa-url.md).
// Zaimportowany z Claude Design ("Air Squad - Letni (Obóz).dc.html") — dedykowany
// widok zamiast generycznego EventView, bo treść (galeria, wideo, 2 progi cenowe,
// FAQ) jest zbyt specyficzna dla tego jednego wydarzenia. Renderuje wyłącznie
// przekazane dane (fallback z lib/content/letni.ts albo wiersz z DB).

interface BreadcrumbItem {
  name: string
  url: string
}

interface CampViewProps {
  data: Event
  currentPath: string
  parents?: BreadcrumbItem[]
}

interface PricingTier {
  badge: string
  dates: string
  price: string
  /** Cena w promocji (camp.promo) — pokazywana obok przekreślonej ceny regularnej. */
  promoPrice?: string
  accent: string
  features: string[]
}

const ACCENT_COLORS: Record<string, string> = {
  cyan: 'var(--blue-deep)',
  primary: 'var(--primary)',
}

function normalizePricing(raw: Record<string, unknown>[] = []): PricingTier[] {
  return raw
    .map((p) => ({
      badge: String(p.badge ?? ''),
      dates: String(p.dates ?? ''),
      price: String(p.price ?? ''),
      promoPrice: p.promoPrice ? String(p.promoPrice) : undefined,
      accent: ACCENT_COLORS[String(p.accent ?? '')] ?? 'var(--primary)',
      features: Array.isArray(p.features) ? p.features.map(String) : [],
    }))
    .filter((p) => p.badge && p.price)
}

export function CampView({ data: camp, currentPath, parents = [] }: CampViewProps) {
  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Strona główna', url: '/' },
    ...parents,
    { name: 'Letni', url: currentPath },
  ]

  // Długość turnusu pojawia się w dwóch miejscach układu. Wpisana w JSX
  // rozjechała się z danymi przy zmianie terminu (zostało „9 dni", gdy obóz
  // skrócono do 8) — bierzemy ją z tej samej statystyki, którą pokazuje
  // sekcja liczb. Jedna liczba, jedno źródło.
  const dniObozu = camp.stats?.find((s) => s.label === 'dni obozu')?.value ?? ''

  const pricingTiers = normalizePricing(camp.pricing)
  const gallery = camp.gallery ?? []
  const featuredGallery = gallery.slice(0, 4).map((g) => g.url)
  const extraGallery = gallery.slice(4).map((g) => g.url)

  // Film premierowy z rozdziałami — przyciski „Zobacz w filmie" w całym widoku.
  const premiere = camp.premiere
  const chapterLabel = (t: number) =>
    premiere?.chapters.find((c) => c.t === t)?.label ?? ''
  const promo = camp.promo

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-background pt-24">
        <StructuredData
          type="Event"
          data={{
            name: camp.title,
            description: camp.meta_description || camp.description,
            image: camp.image_url ? `${SITE_URL}${camp.image_url}` : undefined,
            startDate: camp.event_date,
            endDate: camp.event_end_date ?? camp.event_date,
            url: `${SITE_URL}${currentPath}/`,
            eventLocation: {
              '@type': 'Place',
              name: camp.location,
            },
            organizer: {
              '@type': 'Organization',
              name: 'Air Squad',
              url: SITE_URL,
            },
          }}
        />
        {camp.faq && camp.faq.length > 0 && (
          <StructuredData
            type="FAQPage"
            data={{
              mainEntity: camp.faq.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            }}
          />
        )}

        {premiere && (
          <StructuredData
            type="VideoObject"
            data={{
              name: premiere.title,
              description:
                'Tak wyglądał Air Camp 2026 — obóz sportowo-rekreacyjny Air Squad od zbiórki po podsumowanie: akrobatyka, kajaki, SUP, longboardy, paintball i gry terenowe.',
              thumbnailUrl: `https://i.ytimg.com/vi/${premiere.youtubeId}/maxresdefault.jpg`,
              uploadDate: premiere.date,
              duration: isoDuration(premiere.durationSec),
              embedUrl: `https://www.youtube-nocookie.com/embed/${premiere.youtubeId}`,
              contentUrl: `https://youtu.be/${premiere.youtubeId}`,
              // Google „kluczowe momenty": Clip.url musi wskazywać TĘ stronę z parametrem czasu.
              hasPart: premiere.chapters.map((c, i, all) => ({
                '@type': 'Clip',
                name: c.label,
                startOffset: c.t,
                endOffset: all[i + 1]?.t ?? premiere.durationSec,
                url: `${SITE_URL}${currentPath}/?t=${c.t}`,
              })),
            }}
          />
        )}

        <div className="container mx-auto px-4 pt-6">
          <Breadcrumb items={breadcrumbs} />
        </div>

        {/* Hero */}
        <section className="relative mt-6 overflow-hidden">
          {camp.image_url && <CoverImage src={camp.image_url} sizes="100vw" priority />}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 20% 30%, color-mix(in oklch, var(--primary) 55%, transparent), transparent 55%), radial-gradient(ellipse at 85% 75%, color-mix(in oklch, var(--blue-deep) 45%, transparent), transparent 55%), linear-gradient(180deg, rgba(10,8,16,0.35) 0%, rgba(10,8,16,0.55) 55%, var(--background) 100%)',
            }}
          />
          <div className="relative mx-auto max-w-5xl px-6 py-28 text-center md:py-36">
            {camp.editionBadge && (
              <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-white/10 px-5 py-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-pulse-ping rounded-full bg-amber opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber" />
                </span>
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                  {camp.editionBadge}
                </span>
              </div>
            )}
            {/* Poświata wypalona w pliku (scripts/make-image-variants.mjs,
                aircamp-2026-logo-glow-orange), nie CSS drop-shadow — filtr na
                elemencie LCP liczył się przy każdym malowaniu, a oryginał
                1320×880 (179 kB) szedł też na telefony. Plik 1520×1080 = logo
                + 100 px marginesu na poświatę z każdej strony; pudełko trzyma
                dawne 200/440 px wysokości, obraz jest wyższy o margines
                (1080/880 = 122,73%), więc samo logo ma ten sam rozmiar,
                a poświata wystaje poza pudełko (wyśrodkowana przez flex). */}
            <div className="mb-5 flex h-[200px] items-center justify-center md:h-[440px]">
              {/* eslint-disable-next-line @next/next/no-img-element -- srcset przy images.unoptimized */}
              <img
                src="/images/aircamp-2026-logo-glow-orange-w480.webp"
                srcSet="/images/aircamp-2026-logo-glow-orange-w480.webp 480w, /images/aircamp-2026-logo-glow-orange-w720.webp 720w, /images/aircamp-2026-logo-glow-orange-w960.webp 960w"
                sizes="(min-width: 768px) 760px, 346px"
                alt="Air Camp 2027"
                width={1520}
                height={1080}
                // Bez fetchPriority="high": LCP to zdjęcie hero pod logo i to ono
                // ma dostać łącze pierwsze. Przy "high" React dodawał też logo
                // jako preload do prefetchu /letni/ na każdej innej podstronie.
                className="pointer-events-none w-auto max-w-none shrink-0"
                style={{ height: '122.73%' }}
              />
            </div>
            <h1
              className="display-italic m-0 text-5xl leading-[1] text-white md:text-7xl"
              style={{ fontWeight: 400 }}
            >
              {camp.heroLine1 ?? camp.title}
              {camp.heroLine2 && (
                <>
                  <br />
                  <span className="gradient-text">{camp.heroLine2}</span>
                </>
              )}
            </h1>
            {camp.heroSubtitle && (
              <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-white/85">
                {camp.heroSubtitle}
              </p>
            )}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="#zapisy"
                className="rounded-full px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.1em] text-amber-950"
                style={{
                  background: 'linear-gradient(135deg, var(--amber), var(--blue-deep))',
                  boxShadow: '0 14px 36px rgba(249,115,22,0.4)',
                }}
              >
                Zapisz dziecko teraz →
              </a>
              <a
                href="#program"
                className="flex items-center gap-2 rounded-full border border-white/35 bg-white/5 px-7 py-4 font-mono text-xs font-bold uppercase tracking-[0.1em] text-white"
              >
                Zobacz program →
              </a>
            </div>
            {premiere && (
              <a
                href="#film"
                className="mt-6 inline-flex items-center gap-2 border-b border-white/30 pb-1 font-mono text-[11px] uppercase tracking-[0.14em] text-white/85 transition-colors hover:border-amber hover:text-amber"
              >
                ▶ Obejrzyj film z Air Camp 2026 · 13 min
              </a>
            )}
          </div>
        </section>

        {/* Pasek promocji premierowej — znika po promo.until (PromoGate) */}
        {promo && pricingTiers.some((p) => p.promoPrice) && (
          <PromoGate until={promo.until}>
            <section aria-label="Promocja premierowa" style={{ background: 'linear-gradient(135deg, var(--amber), var(--blue-deep))' }}>
              <div className="mx-auto grid max-w-6xl items-center gap-x-8 gap-y-4 px-6 py-5 md:grid-cols-[1fr_auto]">
                <div className="text-amber-950">
                  <p className="flex items-center gap-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em]">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-pulse-ping rounded-full bg-amber-950 opacity-60" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-950" />
                    </span>
                    Promocja premierowa · tylko do końca października
                  </p>
                  <p className="display-bold mt-1.5 text-2xl md:text-3xl" style={{ fontWeight: 400 }}>
                    Zapisz dziecko po premierze — i zapłać mniej.
                  </p>
                  <p className="mt-1 max-w-3xl text-sm">
                    Do 31.10 zapisy na Air Camp 2027 w cenie{' '}
                    {pricingTiers
                      .filter((p) => p.promoPrice)
                      .map((p, i) => (
                        <span key={p.badge}>
                          {i > 0 && ' / '}
                          <strong className="whitespace-nowrap">{p.promoPrice} zł</strong> ({p.badge.toLowerCase()}, zamiast{' '}
                          <span className="whitespace-nowrap">{p.price} zł</span>)
                        </span>
                      ))}
                    {promo.code ? (
                      <>
                        {' '}
                        z kodem{' '}
                        <strong className="whitespace-nowrap rounded-md bg-amber-950/15 px-1.5 py-0.5 font-mono tracking-[0.08em]">
                          {promo.code}
                        </strong>
                        .
                      </>
                    ) : (
                      '.'
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href="#zapisy"
                    className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-white px-6 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[oklch(0.2_0.03_275)] md:flex-none"
                  >
                    Zapisz się w cenie premierowej →
                  </a>
                  {premiere && (
                    <a
                      href="#film"
                      className="inline-flex min-h-11 items-center justify-center rounded-full border border-amber-950/40 bg-white/20 px-6 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-amber-950"
                    >
                      Obejrzyj film ▶
                    </a>
                  )}
                </div>
              </div>
            </section>
          </PromoGate>
        )}

        {/* Intro + Stats */}
        <section className="relative bg-background px-6 pb-16 pt-2">
          <div className="mx-auto max-w-3xl text-center">
            <p className="m-0 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blue-deep">
              Co to takiego?
            </p>
            <h2 className="display-bold m-0 mt-2.5 text-4xl" style={{ fontWeight: 500 }}>
              {dniObozu} dni <span className="gradient-text">pełnych przygody.</span>
            </h2>
            {camp.description && (
              <div
                className="rich-text mx-auto mt-5 max-w-2xl text-[15px] leading-[1.8] text-muted-foreground"
                dangerouslySetInnerHTML={{ __html: camp.description }}
              />
            )}
          </div>
          {camp.stats && camp.stats.length > 0 && (
            <div className="mx-auto mt-12 flex max-w-5xl flex-wrap items-end justify-center gap-14">
              {camp.stats.map((s) => (
                <div key={s.label} className="text-center">
                  <div className="stat-number text-5xl text-foreground" style={{ fontWeight: 500 }}>
                    {s.value}
                  </div>
                  <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Atrakcje */}
        {camp.activityCards && camp.activityCards.length > 0 && (
          <section id="program" className="relative overflow-hidden bg-secondary px-6 py-20">
            <div
              aria-hidden
              className="absolute -left-56 -top-56 h-[560px] w-[560px] rounded-full opacity-25"
              style={{ background: 'radial-gradient(circle, var(--primary) 0%, transparent 65%)' }}
            />
            <div
              aria-hidden
              className="absolute -bottom-64 -right-56 h-[520px] w-[520px] rounded-full opacity-[0.18]"
              style={{ background: 'radial-gradient(circle, var(--amber) 0%, transparent 70%)' }}
            />
            <div className="relative mx-auto max-w-7xl">
              <SectionHeader
                kicker="Program"
                kickerColorClass="text-amber"
                title="Co czeka na"
                gradientPart="obozie?"
                titleFontWeight={400}
                gradientFontWeight={400}
                className={premiere ? 'mb-3' : 'mb-10'}
              />
              {premiere && (
                <p className="mb-10 text-sm text-muted-foreground">
                  Każdą atrakcję zobaczysz w filmie z ostatniego obozu — kliknij ▶ na karcie.
                </p>
              )}
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {camp.activityCards.map((card) => (
                  <div
                    key={card.label}
                    className="relative flex flex-col overflow-hidden rounded-[20px] border p-6"
                    style={{ borderColor: `color-mix(in oklch, ${card.accent} 40%, transparent)` }}
                  >
                    <CoverImage src={card.img} sizes="(min-width: 1280px) 290px, (min-width: 768px) 22vw, calc(50vw - 40px)" className="opacity-55" />
                    <div
                      aria-hidden
                      className="absolute inset-0"
                      style={{ background: 'linear-gradient(180deg, rgba(10,8,16,0.05), rgba(10,8,16,0.7))' }}
                    />
                    <div className="relative flex-1">
                      <div className="display-bold text-lg" style={{ fontWeight: 500 }}>
                        {card.label}
                      </div>
                      <p className="mt-2 text-[12.5px] leading-relaxed text-white/75">{card.desc}</p>
                    </div>
                    {premiere && (
                      <CardChapterButtons
                        youtubeId={premiere.youtubeId}
                        card={card}
                        chapterLabel={card.chapterT != null ? chapterLabel(card.chapterT) : ''}
                        chapterLabel2={card.chapterT2 != null ? chapterLabel(card.chapterT2) : undefined}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Premiera filmu Air Camp 2026 (#film) — odtwarzacz + rozdziały */}
        {premiere && <PremiereFilm premiere={premiere} />}

        {/* Filmy z obozu */}
        {camp.videos && camp.videos.length > 0 && (
          <section className="relative bg-background px-6 pb-2 pt-16">
            <div className="mx-auto max-w-7xl">
              <SectionHeader
                kicker="Krótkie rolki"
                kickerColorClass="text-pink"
                title="Filmy"
                gradientPart="z obozu."
                titleFontWeight={400}
                gradientFontWeight={400}
                className="mb-7"
              />
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {camp.videos.map((v) => (
                  <div key={v.url} className="aspect-[9/16] overflow-hidden rounded-[20px]">
                    <CityVideo url={v.url} label={v.label} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Turnusy / Cennik */}
        {pricingTiers.length > 0 && (
          <section
            className="relative overflow-hidden px-6 py-24"
            style={{
              background:
                'radial-gradient(ellipse at 25% 30%, color-mix(in oklch, var(--primary) 32%, transparent), transparent 50%), radial-gradient(ellipse at 75% 70%, color-mix(in oklch, var(--amber) 25%, transparent), transparent 50%), var(--secondary)',
            }}
          >
            <div className="relative mx-auto max-w-5xl">
              <div className="mb-11 text-center">
                <p className="m-0 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-amber">
                  Turnus 2027
                </p>
                <h2 className="display-bold m-0 mt-2.5 text-4xl" style={{ fontWeight: 500 }}>
                  Ten obóz jest sportowo <span className="gradient-text">rekreacyjny.</span>
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
                  Jeśli to <strong className="text-foreground">Twój kolejny raz</strong> z nami — napisz do
                  nas, a <strong className="text-foreground">otrzymasz rabat 100 zł.</strong> Zachęcamy
                  również do wystawienia opinii na Facebooku lub Google.
                </p>
                {premiere && (
                  <ChapterChip
                    youtubeId={premiere.youtubeId}
                    t={premiere.testimonialsT}
                    label="Zanim zdecydujesz — posłuchaj uczestników"
                    className="mt-5"
                  />
                )}
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {pricingTiers.map((tier) => (
                  <div
                    key={tier.badge}
                    className="relative overflow-hidden rounded-3xl border bg-white/[0.03]"
                    style={{ borderColor: `color-mix(in oklch, ${tier.accent} 35%, transparent)` }}
                  >
                    <div
                      aria-hidden
                      className="h-[3px]"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${tier.accent}, transparent)`,
                      }}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3 p-6 pb-0">
                      <span
                        className="inline-flex rounded-full border px-4 py-2 font-mono text-[11px] font-black uppercase tracking-[0.1em]"
                        style={{
                          background: `color-mix(in oklch, ${tier.accent} 16%, transparent)`,
                          borderColor: `color-mix(in oklch, ${tier.accent} 40%, transparent)`,
                          color: tier.accent,
                        }}
                      >
                        {tier.badge}
                      </span>
                      <span className="font-mono text-[11px] opacity-85" style={{ color: tier.accent }}>
                        {tier.dates}
                      </span>
                    </div>
                    <div className="px-7 pb-8 pt-6 text-center">
                      {(() => {
                        const regular = (
                          <div className="stat-number text-6xl text-white" style={{ fontWeight: 500 }}>
                            {tier.price}
                            <span className="ml-1.5 font-mono text-lg" style={{ color: tier.accent }}>
                              PLN
                            </span>
                          </div>
                        )
                        if (!promo || !tier.promoPrice) return regular
                        return (
                          <PromoGate until={promo.until} fallback={regular}>
                            <span className="mb-3 inline-flex rounded-full border border-amber/50 bg-amber/15 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-amber">
                              {promo.label}
                            </span>
                            <div className="stat-number text-6xl text-white" style={{ fontWeight: 500 }}>
                              {tier.promoPrice}
                              <span className="ml-1.5 font-mono text-lg" style={{ color: tier.accent }}>
                                PLN
                              </span>
                            </div>
                            <div className="mt-1 font-mono text-sm text-muted-foreground line-through">
                              {tier.price} PLN
                            </div>
                            {promo.code && (
                              <div className="mt-2 font-mono text-xs text-white/80">
                                z kodem:{' '}
                                <strong className="whitespace-nowrap rounded-md border border-amber/60 bg-amber/15 px-2 py-0.5 tracking-[0.1em] text-amber">
                                  {promo.code}
                                </strong>
                              </div>
                            )}
                          </PromoGate>
                        )
                      })()}
                      <div className="mt-0.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                        {dniObozu} dni
                      </div>
                      <div className="mt-6 flex flex-col gap-3.5 text-left">
                        {tier.features.map((f) => (
                          <div
                            key={f}
                            className="flex items-start gap-2.5 border-b border-white/[0.06] pb-3.5 text-[13.5px] text-muted-foreground"
                          >
                            <span
                              aria-hidden
                              className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full"
                              style={{ background: tier.accent }}
                            />
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                      <a
                        href="#zapisy"
                        className="mt-6 block rounded-full py-4 text-center font-mono text-xs font-black uppercase tracking-[0.1em] text-white"
                        style={{
                          background: `color-mix(in oklch, ${tier.accent} 22%, transparent)`,
                          border: `1px solid color-mix(in oklch, ${tier.accent} 55%, transparent)`,
                        }}
                      >
                        Zapisz się →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                Cena zawiera nocleg, wyżywienie, opiekę trenerów, sprzęt i wszystkie atrakcje.
              </p>
            </div>
          </section>
        )}

        {/* Galeria */}
        {featuredGallery.length > 0 && (
          <section className="relative bg-background px-6 py-20">
            <div className="mx-auto max-w-7xl">
              <SectionHeader
                kicker="Z poprzednich turnusów"
                kickerColorClass="text-pink"
                title="Galeria"
                gradientPart="z obozu."
                titleFontWeight={400}
                gradientFontWeight={400}
                className="mb-8"
              />
              <ExpandableGallery featured={featuredGallery} extra={extraGallery} cityLabel="Air Camp" />
            </div>
          </section>
        )}

        {/* Zapisy */}
        <section id="zapisy" className="relative bg-background px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="m-0 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-amber">
              Zapisy
            </p>
            <h2 className="display-bold m-0 mt-2.5 text-4xl" style={{ fontWeight: 500 }}>
              Zapisz dziecko <span className="gradient-text">na Air Camp.</span>
            </h2>
          </div>
          {/* Formularz zapisów Air Camp 2027 (AIPAX) osadzony OD RAZU w treści,
              bez karty-launchera i modala (decyzja 2026-10-19). Skrypt AIPAX zna tylko
              tryby launcher/modal/calendar, więc osadzamy bezpośrednio stronę modala
              (?embedMode=modal) — ta sama strona, którą skrypt otwiera w nakładce.
              AIPAX nie raportuje wysokości treści (FORM_RESIZE = wysokość ramki),
              stąd stała wysokość; dłuższe kroki przewijają się wewnątrz ramki.
              Krzyżyk w nagłówku formularza (zamknij modal) nic tu nie robi. */}
          {/* Kod promocji premierowej tuż nad formularzem — rodzic wpisuje go w AIPAX. */}
          {promo?.code && pricingTiers.some((p) => p.promoPrice) && (
            <PromoGate until={promo.until}>
              <div className="mx-auto mt-8 flex max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-2xl border border-amber/45 bg-gradient-to-r from-amber/15 to-blue-deep/15 px-5 py-4 text-center">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-amber">
                  Promocja premierowa do 31.10
                </span>
                <span className="text-[14.5px] text-white/85">
                  Wpisz w formularzu kod{' '}
                  <strong className="whitespace-nowrap rounded-md border border-amber/60 bg-amber/15 px-2 py-0.5 font-mono tracking-[0.1em] text-amber">
                    {promo.code}
                  </strong>{' '}
                  —{' '}
                  {pricingTiers
                    .filter((p) => p.promoPrice)
                    .map((p, i) => (
                      <span key={p.badge}>
                        {i > 0 && ' / '}
                        <strong className="whitespace-nowrap text-white">{p.promoPrice} zł</strong>{' '}
                        <span className="whitespace-nowrap text-white/60">({p.badge.toLowerCase()})</span>
                      </span>
                    ))}
                </span>
              </div>
            </PromoGate>
          )}
          {camp.aipaxFormId && (
            <div className="mx-auto mt-4 max-w-5xl overflow-hidden rounded-3xl border-2 border-dashed border-amber/50 bg-white">
              <iframe
                src={`https://aipax.pro/pl/external/enrolment-form-v2/${camp.aipaxFormId}?embedMode=modal`}
                title="Formularz zapisów — Air Camp 2027"
                loading="lazy"
                className="block h-[85svh] min-h-[640px] w-full border-0 md:h-[1040px]"
              />
              {/* Wysokość stała, bo formularz w embedMode=modal wypełnia całą
                  ramkę i przewija się w środku. Jego komunikat
                  AIPAX_ENROLMENT_FORM_RESIZE podaje wysokość RAMKI, nie treści —
                  dopasowywanie iframe'a do niego rośnie w nieskończoność
                  (sprawdzone 2026-12-18). 960 px dawało wewnętrzny scroll już
                  na kroku 1; 1040 mieści go na desktopie. */}
            </div>
          )}
          <p className="mx-auto mt-4 max-w-2xl text-center font-mono text-[11px] leading-relaxed text-muted-foreground">
            Pytania: {CLUB_CONTACT.phone} · {CLUB_CONTACT.email}
            {promo && pricingTiers.some((p) => p.promoPrice) && (
              <PromoGate until={promo.until}>
                <br />
                <span className="text-amber">{promo.label}</span>
              </PromoGate>
            )}
          </p>
        </section>

        {/* Film */}
        {camp.youtubeId && (
          <section className="relative bg-secondary px-6 py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="m-0 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-violet-soft">
                Zapowiedź
              </p>
              <h2 className="display-bold m-0 mt-2.5 text-4xl" style={{ fontWeight: 500 }}>
                Zobacz <span className="gradient-text">zajawkę.</span>
              </h2>
              <div className="mx-auto mt-9 aspect-video max-w-2xl overflow-hidden rounded-3xl border border-border shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
                <YouTubeFacade youtubeId={camp.youtubeId} title="Air Camp — zajawka" />
              </div>
            </div>
          </section>
        )}

        {/* FAQ + Instagram */}
        <section className="relative bg-background px-6 py-20">
          <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1.2fr_1fr]">
            {camp.faq && camp.faq.length > 0 && (
              <div>
                <p className="m-0 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-amber">
                  Pytania rodziców
                </p>
                <h2 className="display-bold m-0 mt-2.5 text-4xl" style={{ fontWeight: 500 }}>
                  Najczęstsze <span className="gradient-text">pytania.</span>
                </h2>
                <div className="mt-8 flex flex-col gap-3">
                  {camp.faq.map((fq) => (
                    <details
                      key={fq.question}
                      className="group rounded-2xl border border-border bg-card p-5"
                    >
                      <summary className="cursor-pointer list-none text-sm font-bold [&::-webkit-details-marker]:hidden">
                        {fq.question}
                      </summary>
                      <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{fq.answer}</p>
                      {premiere && fq.chapterT != null && (
                        <ChapterChip
                          youtubeId={premiere.youtubeId}
                          t={fq.chapterT}
                          label={fq.chapterLabel ?? chapterLabel(fq.chapterT)}
                          className="mt-3"
                        />
                      )}
                    </details>
                  ))}
                </div>
              </div>
            )}
            <div>
              <p className="m-0 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-violet-soft">
                Na żywo
              </p>
              <h2 className="display-bold m-0 mt-2.5 text-4xl" style={{ fontWeight: 500 }}>
                Zajrzyj na <span className="gradient-text">Instagram.</span>
              </h2>
              <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-card shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
                <div className="flex items-center gap-3.5 border-b border-border p-5">
                  <div className="h-[52px] w-[52px] flex-shrink-0 rounded-full bg-gradient-to-br from-primary via-accent to-amber p-0.5">
                    <Image
                      src="/images/airsquad-logo-w400.webp"
                      alt="Air Squad Akrobatyka"
                      width={400}
                      height={240}
                      className="h-full w-full rounded-full bg-background object-cover p-1.5"
                    />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-[15px] font-bold text-foreground">@airsquad_akrobatyka</div>
                    <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      Akrobatyka · tricking · pokazy
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-0.5">
                  {[
                    '/images/ig/post-01.jpg',
                    '/images/ig/post-02.jpg',
                    '/images/ig/post-03.jpg',
                    '/images/ig/post-04.jpg',
                    '/images/ig/post-05.jpg',
                    '/images/ig/post-06.jpg',
                  ].map((src) => (
                    <a
                      key={src}
                      href="https://instagram.com/airsquad_akrobatyka"
                      target="_blank"
                      rel="noopener noreferrer"
                      // Sześć kafelków prowadzi pod ten sam adres co „Obserwuj →"
                      // niżej — dla myszy zostają klikalne, ale z klawiatury,
                      // czytnika i drzewa agenta znikają (były to linki bez nazwy:
                      // sam obrazek z alt="", 6× ten sam cel).
                      tabIndex={-1}
                      aria-hidden
                      className="relative block aspect-square overflow-hidden"
                    >
                      <CoverImage src={src} />
                    </a>
                  ))}
                </div>
                <a
                  href="https://instagram.com/airsquad_akrobatyka"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-gradient-to-r from-primary to-accent py-4 text-center font-mono text-[11px] font-black uppercase tracking-[0.08em] text-white"
                >
                  Obserwuj →
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary via-accent to-amber px-6 py-20">
          <div className="mx-auto max-w-2xl text-center text-white">
            <h2 className="display-bold m-0 text-4xl" style={{ fontWeight: 400 }}>
              Wakacje, o których dziecko
              <br />
              będzie mówić cały rok.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed opacity-90">
              Limitowana liczba miejsc na każdy turnus. Zapisy online, potwierdzenie w 48h.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#zapisy"
                className="rounded-full bg-white px-8 py-4 font-mono text-xs font-black uppercase tracking-[0.1em] text-primary"
              >
                Zapisz dziecko na Air Camp →
              </a>
              <Link
                href="/kontakt"
                className="rounded-full border border-white/50 px-7 py-4 font-mono text-xs font-black uppercase tracking-[0.1em] text-white"
              >
                Zapytaj o regulamin
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
