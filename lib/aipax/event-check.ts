import type { CityPage } from '@/lib/types/database'

// Sprawdzanie ID kursów AIPAX (`aipax_event_id` w kartach grup) w czasie builda.
//
// Karta z `?eventId=` otwiera formularz od razu na kroku płatności z wybraną
// grupą. Gdy klub usunie albo utworzy kurs na nowo (np. nowy sezon), stare ID
// znika z katalogu formularza i formularz staje na pustym kroku płatności
// („Najpierw wybierz zajęcia."). Żeby tak nie było, każdy build sprawdza ID
// w publicznym katalogu formularza; nieznalezione ID jest zdejmowane z karty,
// więc link prowadzi do listy zajęć formularza. Raport trafia do logu builda.
//
// Gdy katalogu nie da się pobrać (sieć, awaria AIPAX), ID zostaje bez zmian —
// było poprawne przy ostatnim sprawdzeniu, a zdejmowanie wszystkich przez
// chwilową awarię psułoby karty, które działają.

const CATALOG_URL = 'https://api.aipax.eu/v1/enrolment-wizard/forms'
const FORM_URL_RE = /enrolment-form-v2\/([0-9a-f-]{36})/i

type Catalog = Set<string> | null

// Jeden fetch na formularz na proces builda (strony miast budują się równolegle).
const catalogs = new Map<string, Promise<Catalog>>()
const reported = new Set<string>()

async function loadCatalog(formId: string): Promise<Catalog> {
  try {
    const ids = new Set<string>()
    for (let page = 1; page <= 20; page++) {
      const res = await fetch(
        `${CATALOG_URL}/${formId}/catalog?pageNumber=${page}&pageSize=100&locale=pl`,
        { signal: AbortSignal.timeout(15_000) }
      )
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = (await res.json()) as { items?: { id: string }[]; hasNextPage?: boolean }
      for (const item of json.items ?? []) ids.add(item.id)
      if (!json.hasNextPage) break
    }
    return ids
  } catch (error) {
    console.warn(`[aipax] Nie udało się pobrać katalogu formularza ${formId} — ID kursów zostają bez sprawdzenia:`, error)
    return null
  }
}

function getCatalog(formId: string): Promise<Catalog> {
  let catalog = catalogs.get(formId)
  if (!catalog) {
    catalog = loadCatalog(formId)
    catalogs.set(formId, catalog)
  }
  return catalog
}

function report(key: string, message: string) {
  if (reported.has(key)) return
  reported.add(key)
  console.warn(`[aipax] ${message}`)
}

/** Zwraca stronę miasta z kartami, których ID kursu nie ma w katalogu AIPAX,
 *  przepiętymi na listę zajęć formularza. Formularz karty liczony tak samo
 *  jak w components/seo/city-view.tsx (nabór vs kontynuacja). */
export async function withVerifiedAipaxEvents(city: CityPage): Promise<CityPage> {
  const groups = city.groups_info ?? []
  if (!groups.length) return city

  const checked = await Promise.all(
    groups.map(async (group) => {
      const name = String(group.name ?? '')

      // Własny link grupy (np. Akro Dorośli Dębica) — sprawdź eventId z adresu.
      if (typeof group.enrol_url === 'string' && group.enrol_url.includes('eventId=')) {
        const url = new URL(group.enrol_url)
        const formId = url.pathname.match(FORM_URL_RE)?.[1]
        const eventId = url.searchParams.get('eventId')
        if (!formId || !eventId) return group
        const catalog = await getCatalog(formId)
        if (!catalog || catalog.has(eventId)) return group
        report(`${city.slug}:${eventId}`, `${city.slug} / „${name}”: kursu ${eventId} nie ma w formularzu ${formId} — link prowadzi do listy zajęć`)
        url.searchParams.delete('eventId')
        return { ...group, enrol_url: url.toString() }
      }

      const eventId = typeof group.aipax_event_id === 'string' ? group.aipax_event_id : null
      if (!eventId || group.enrol_url) return group
      const formId = group.enrolling
        ? city.aipax_form_id
        : (city.aipax_form_id_continuation ?? city.aipax_form_id)
      if (!formId) return group
      const catalog = await getCatalog(formId)
      if (!catalog || catalog.has(eventId)) return group
      report(`${city.slug}:${eventId}`, `${city.slug} / „${name}”: kursu ${eventId} nie ma w formularzu ${formId} — link prowadzi do listy zajęć`)
      const { aipax_event_id: _dropped, ...rest } = group
      return rest
    })
  )

  return { ...city, groups_info: checked }
}
