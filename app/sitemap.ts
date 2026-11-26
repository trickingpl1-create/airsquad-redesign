import { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo/site'
import {
  getCityPages,
  getDisciplines,
  getEvents,
  getStaticPages,
} from '@/lib/seo/queries'

// Sitemapa wystawia wyłącznie kanoniczne URL-e: historyczne slugi root-level
// ze slashem (zgodnie z trailingSlash i canonicalami z WordPressa) plus nowe huby.
// Wersje prefiksowane (/lokalizacje/rzeszow/) to duplikaty — celowo ich tu nie ma.
// Gettery z lib/seo/queries mają fallbacki w kodzie, więc miasta/dyscypliny/eventy
// trafiają do sitemapy także bez skonfigurowanego Supabase.

// Eksport statyczny — sitemapa zapieka się w czasie builda (out/sitemap.xml),
// więc jej treść odzwierciedla stan Supabase z momentu buildu.
export const dynamic = 'force-static'

// Fallbackowe wiersze mają updated_at: '' — new Date('') to Invalid Date
// i wywala serializację sitemapy, stąd guard.
function lastMod(updatedAt?: string): Date {
  return updatedAt ? new Date(updatedAt) : new Date()
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cityPages, events, disciplines, staticPages] = await Promise.all([
    getCityPages(),
    getEvents(),
    getDisciplines(),
    getStaticPages(),
  ])

  // Static pages
  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/lokalizacje/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/dyscypliny/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/wydarzenia/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/grafik/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/trenerzy/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/obozy/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    // Historyczne URL-e WordPressa obsługiwane jawnymi trasami (nie przez
    // `static_pages`), więc nie wejdą tu przez staticPageEntries — patrz
    // docs/03-mapa-url.md, sekcja „Zachowane URL-e".
    {
      url: `${SITE_URL}/zapisy/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/obozy-sportowe/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      // AkroNocki — dedykowana podstrona (app/airnocka/page.tsx), nie event,
      // więc nie wchodzi przez getEvents(); wpis dodany ręcznie.
      url: `${SITE_URL}/airnocka/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      // Landing grupy dla dorosłych w Dębicy (app/akrobatyka-dla-doroslych-debica/).
      url: `${SITE_URL}/akrobatyka-dla-doroslych-debica/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/sklep/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      // Historyczny URL WordPressa — był w sitemapie starej strony i jest
      // zachowany w docs/03-mapa-url.md; bez wpisu tutaj Google nie dostaje
      // sygnału o liście ogłoszeń.
      url: `${SITE_URL}/aktualnosci/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      // Strona dokumentów (RODO) — linkowana ze stopki każdej podstrony.
      url: `${SITE_URL}/polityka-prywatnosci/`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/kontakt/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/franczyza/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      // Galeria wideo/IG — ma self-canonical i jest linkowana ze stopki, więc
      // albo jest w sitemapie, albo dostaje noindex; bez wpisu Google widział
      // sprzeczny sygnał (kanoniczna strona poza mapą). Audyt SEO 2026-09-06.
      url: `${SITE_URL}/media/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.5,
    },
  ]

  // Historyczne slugi root-level — miasta mają najwyższy priorytet (lokalne SEO)
  const cityEntries: MetadataRoute.Sitemap = cityPages.map((page) => ({
    url: `${SITE_URL}/${page.slug}/`,
    lastModified: lastMod(page.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }))

  const disciplineEntries: MetadataRoute.Sitemap = disciplines.map(
    (discipline) => ({
      url: `${SITE_URL}/${discipline.slug}/`,
      lastModified: lastMod(discipline.updated_at),
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    })
  )

  const eventEntries: MetadataRoute.Sitemap = events.map((event) => ({
    url: `${SITE_URL}/${event.slug}/`,
    lastModified: lastMod(event.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  const staticPageEntries: MetadataRoute.Sitemap = staticPages.map((page) => ({
    url: `${SITE_URL}/${page.slug}/`,
    lastModified: lastMod(page.updated_at),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  // Deduplikacja po URL — jeden slug może wystąpić tylko raz
  const seen = new Set<string>()
  return [
    ...staticEntries,
    ...cityEntries,
    ...disciplineEntries,
    ...eventEntries,
    ...staticPageEntries,
  ].filter((entry) => {
    if (seen.has(entry.url)) return false
    seen.add(entry.url)
    return true
  })
}
