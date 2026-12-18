import { SITE_URL } from '@/lib/seo/site'
import { CLUB_CONTACT, PAYMENT_INFO } from '@/lib/content/cities'
import { getCityPages, getDisciplines, getEvents } from '@/lib/seo/queries'
import { PAYMENT_NOTICE_SHORT } from '@/lib/content/shop'

// /llms.txt — skrót strony w Markdownie dla modeli językowych i agentów AI
// (format: https://llmstxt.org/; Lighthouse sprawdza go w kategorii Agentic
// Browsing). Generowany z tych samych getterów co app/sitemap.ts, więc nowe
// miasto, dyscyplina czy wydarzenie trafia tu przy najbliższym buildzie, bez
// ręcznej edycji. Treść ma mówić tylko to, co strona już mówi — żadnych
// obietnic spoza lib/content.
//
// Eksport statyczny: route handler z force-static zapieka się w out/llms.txt.
export const dynamic = 'force-static'

// Opisy z bazy/fallbacków bywają wielowierszowe — w liście Markdown jedna linia.
const oneLine = (s?: string | null) => (s ?? '').replace(/\s+/g, ' ').trim()
const item = (title: string, path: string, note?: string | null) =>
  `- [${oneLine(title)}](${SITE_URL}${path})${note ? `: ${oneLine(note)}` : ''}`

export async function GET() {
  const [cities, disciplines, events] = await Promise.all([
    getCityPages(),
    getDisciplines(),
    getEvents(),
  ])

  const body = [
    '# Air Squad',
    '',
    '> Klub akrobatyczny z Podkarpacia: akrobatyka, tricking, tumbling, longboard i obozy sportowe dla dzieci od 7 lat, młodzieży i dorosłych. Zajęcia w małych grupach, w kilku miastach regionu.',
    '',
    `Base URL: ${SITE_URL}/`,
    '',
    '### Najważniejsze informacje',
    '',
    '- Zapisy na zajęcia, grafik, płatności i portal rodzica prowadzi system AIPAX — formularz zapisu jest na stronie każdego miasta (sekcja „Zapisy”) i na stronie Zapisy.',
    '- Pierwszy trening próbny kosztuje 40 zł.',
    `- Płatności: ${oneLine(PAYMENT_INFO.deadline)} ${oneLine(PAYMENT_INFO.account)}`,
    `- Kontakt: tel. ${CLUB_CONTACT.phone}, e-mail ${CLUB_CONTACT.email}.`,
    `- Sklep klubowy: ${PAYMENT_NOTICE_SHORT}`,
    '',
    '## Lokalizacje',
    '',
    ...cities.map((c) => item(c.h1_title, `/${c.slug}/`, c.meta_description)),
    '',
    '## Dyscypliny',
    '',
    ...disciplines.map((d) => item(d.name, `/${d.slug}/`, d.short_description ?? d.meta_description)),
    '',
    '## Obozy i wydarzenia',
    '',
    item('Obozy sportowe', '/obozy-sportowe/', 'Air Camp i pozostałe wydarzenia klubu — terminy turnusów.'),
    ...events.map((e) => item(e.title, `/${e.slug}/`, e.meta_description)),
    item('AkroNocki', '/airnocka/', 'Noc na sali dla członków klubu.'),
    '',
    '## Zapisy i kontakt',
    '',
    item('Zapisy', '/zapisy/', 'Wybór miasta i formularz zapisu AIPAX.'),
    item('Grafik zajęć', '/grafik/', 'Plan zajęć we wszystkich lokalizacjach.'),
    item('Kontakt', '/kontakt/', 'Telefon, e-mail i social media.'),
    item('Trenerzy', '/trenerzy/', 'Kadra klubu.'),
    '',
    '## Pozostałe',
    '',
    item('Aktualności', '/aktualnosci/'),
    item('Sklep', '/sklep/', `Produkty klubowe. ${PAYMENT_NOTICE_SHORT}`),
    item('Media', '/media/', 'Zdjęcia i filmy z zajęć i wydarzeń.'),
    item('Franczyza', '/franczyza/', 'Otwarcie sekcji Air Squad w nowym mieście.'),
    item('Polityka prywatności', '/polityka-prywatnosci/'),
    '',
  ].join('\n')

  return new Response(body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  })
}
