// KOPIA. Oryginał: airsquad-web/lib/types/database.ts
//
// Panel jest wdrażany z CLI wprost z tego katalogu (`vercel --prod`), więc nie
// może importować niczego spoza admin-app/ — deploy wysyła tylko ten katalog.
// Dlatego zamiast re-eksportu trzymamy tu zsynchronizowaną kopię.
//
// Rozjazd typów oznaczałby ciche błędy w CRUD-zie, więc pilnuje tego
// scripts/check-types-sync.mjs (hook `prebuild`): build panelu przerwie się,
// jeśli ten plik różni się od oryginału. Nowe pola dopisuj w ORYGINALE,
// potem uruchom `npm run sync-types`.

// Database types for AirSquad

export interface Location {
  id: string
  name: string
  address: string | null
  city: string
  maps_url: string | null
  image_url: string | null
  description: string | null
  is_active: boolean
  display_order: number
  created_at: string
  updated_at: string
  // SEO fields
  slug?: string | null
  meta_title?: string | null
  meta_description?: string | null
  h1_title?: string | null
  seo_content?: string | null
  faq?: Record<string, unknown>[]
}

export interface Trainer {
  id: string
  name: string
  role: string | null
  bio: string | null
  photo_url: string | null
  instagram_url: string | null
  specializations: string[]
  is_active: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface TrainingType {
  id: string
  name: string
  slug: string
  description: string | null
  min_age: number | null
  max_age: number | null
  icon: string | null
  color: string | null
  is_active: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface TrainingSession {
  id: string
  training_type_id: string | null
  location_id: string | null
  trainer_id: string | null
  day_of_week: number
  start_time: string
  end_time: string
  age_group: string | null
  spots_total: number | null
  spots_taken: number
  price_monthly: number | null
  is_active: boolean
  notes: string | null
  created_at: string
  updated_at: string
  // Joined relations
  training_type?: TrainingType
  location?: Location
  trainer?: Trainer
}

export interface Camp {
  id: string
  name: string
  slug: string
  type: 'letni' | 'zimowy' | 'weekendowy' | 'inny'
  start_date: string
  end_date: string
  location: string | null
  description: string | null
  price: number | null
  spots_total: number | null
  spots_taken: number
  image_url: string | null
  gallery: string[]
  is_featured: boolean
  registration_open: boolean
  is_active: boolean
  created_at: string
  updated_at: string
  // SEO fields
  meta_title?: string | null
  meta_description?: string | null
  h1_title?: string | null
  program?: Record<string, unknown>[]
  pricing?: Record<string, unknown>[]
  includes?: string | null
  faq?: Record<string, unknown>[]
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  category: 'odziez' | 'akcesoria' | 'inne'
  sizes: string[]
  colors: string[]
  image_url: string | null
  gallery: string[]
  stock_status: 'available' | 'low' | 'out_of_stock'
  is_active: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface OrderItem {
  product_id: string
  product_name: string
  quantity: number
  size: string | null
  color: string | null
  price: number
}

export interface Order {
  id: string
  order_number: string
  customer_name: string
  customer_email: string
  customer_phone: string
  items: OrderItem[]
  total_amount: number
  preferred_location_id: string | null
  notes: string | null
  status: 'pending' | 'confirmed' | 'ready' | 'completed' | 'cancelled'
  created_at: string
  updated_at: string
  // Joined relations
  preferred_location?: Location
}

export type FranchiseLeadRole = 'trener' | 'klub' | 'inwestor' | 'inne'

// Lista zainteresowanych franczyzą (scripts/006_franchise_leads.sql)
export interface FranchiseLead {
  id: string
  created_at: string
  name: string
  email: string
  phone: string | null
  city: string
  role: FranchiseLeadRole
  message: string | null
  consent: boolean
  source: string | null
}

export interface ContentBlock {
  id: string
  page: string
  section: string
  content: Record<string, unknown>
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface InstagramPost {
  id: string
  post_url: string
  image_url: string
  caption: string | null
  is_active: boolean
  display_order: number
  created_at: string
}

// SEO-related types for cities, events, disciplines, and static pages

export interface CityPage {
  id: string
  location_id: string
  slug: string
  meta_title: string
  meta_description: string | null
  h1_title: string
  hero_content: string | null
  main_content: string | null
  schedule_content: string | null
  groups_info: Record<string, unknown>[]
  faq: Record<string, unknown>[]
  // ID formularza AIPAX dla tego miasta (kalendarz zapisów filtrowany do jego grup)
  aipax_form_id?: string | null
  /** Osobny formularz AIPAX kontynuacji zajęć — gdy ustawiony, sekcja #zapisy renderuje
   *  drugi kalendarz, a karty grup bez `enrolling` linkują do niego zamiast do naboru */
  aipax_form_id_continuation?: string | null
  is_published: boolean
  created_at: string
  updated_at: string
  // Bogaty landing miasta — pola opcjonalne renderowane warunkowo przez CityPageView
  // (wzorzec jak Discipline; wiersze z DB bez tych pól renderują wersję bazową)
  hero_tagline?: string | null
  hero_image_url?: string | null
  /** Opcjonalny kadr/zoom zdjęcia hero (np. gdy domyślny bg-cover ucina istotny fragment) */
  hero_image_position?: string
  hero_image_size?: string
  /** Wideo w tle baneru hero zamiast zdjęcia (autoplay, muted, loop) — hero_image_url służy jako poster */
  hero_video_url?: string
  /** ID filmu YouTube jako tło hero (iframe autoplay/mute/loop) — ma pierwszeństwo
   *  przed hero_video_url; hero_image_url renderuje się pod spodem na czas ładowania */
  hero_youtube_id?: string
  /** Widok widgetu AIPAX w sekcji #zapisy: 'form' = pełny formularz zgłoszeniowy
   *  zamiast domyślnego tygodniowego kalendarza */
  aipax_embed_view?: 'calendar' | 'form'
  /** Nadpisuje wyliczane z groups_info podsumowanie dni treningów (pasek info) */
  training_days_label?: string
  /** Wiersz szczegółu pod wartością „Treningi" w pasku info (np. „otwarte od
   *  poniedziałku do piątku"). Gdy pusty, pod spodem pokazuje się pełny
   *  training_days_label — ale tylko gdy wartość główną skrócono. */
  training_days_detail?: string
  /** Nadpisuje domyślny opis "dzieci · młodzież · dorośli" w karcie "Małe grupy" (pasek info) */
  group_ratio_label?: string
  /** Nazwa miasta w mianowniku, np. "Rzeszów" (badge, breadcrumb) */
  city_name?: string
  /** Miejscownik do CTA, np. "w Rzeszowie" — "Zapisz dziecko w Rzeszowie" */
  city_locative?: string
  /** Ukrywa wskazane plany w sekcji #cennik dla tego miasta (dopasowanie po nazwie, np. ['Premium']) */
  pricing_hide_plans?: string[]
  /** Ukrywa wskazane wejścia jednorazowe w sekcji #cennik dla tego miasta */
  pricing_hide_drop_ins?: string[]
  /** Per-miasto podmiana treści cech planów w #cennik: mapa „oryginalna cecha" → „nowa treść"
   *  (np. Dębica: { '1 trening / tydzień': '1 trening / tydzień tylko w szkołach' }) */
  pricing_feature_overrides?: Record<string, string>
  /** Plan z badge „Najpopularniejszy" w #cennik dla tego miasta (np. 'Basic'); domyślnie Standard */
  pricing_popular_plan?: string
  /** Baner promocyjny pod grafikiem grup (np. Dębica → landing grupy dla dorosłych) */
  promo?: { kicker: string; title: string; text: string; href: string; cta: string }
  /** Gdy true, przyciski planów w #cennik prowadzą do formularza AIPAX tego miasta (aipax_form_id)
   *  zamiast /kontakt, a etykieta traci nazwę planu */
  pricing_enrol_via_aipax?: boolean
  hall?: {
    name: string
    address: string
    city: string
    /** Query do Google Maps (adres lub nazwa obiektu) */
    mapQuery: string
    /** np. "zajęcia w SP nr 4 i SP nr 10" */
    note?: string
    image_url?: string
    /** Osobne przyciski „Wyznacz trasę" gdy zajęcia odbywają się w kilku miejscach */
    routes?: { label: string; mapQuery: string; color?: 'amber' | 'primary' }[]
    /** Ukrywa osadzoną mini-mapkę Google Maps w karcie „Gdzie trenujemy" */
    hideMap?: boolean
  }
  trainers?: { name: string; role?: string }[]
  /** Wspólne zdjęcie kadry sekcji (oryginał ze starej strony) */
  trainers_image_url?: string | null
  first_training?: { title: string; desc: string }[]
  benefits?: string[]
  gallery?: { url: string; caption?: string }[]
  /** Filmy „Nasze Zajawki" — oryginalne MP4 linkowane ze starej strony */
  videos?: { url: string; poster?: string; label?: string }[]
}

export interface Event {
  id: string
  slug: string
  title: string
  meta_title: string | null
  meta_description: string | null
  event_type: 'airmeeting' | 'spotkanie' | 'gravityjam' | 'oboz'
  event_date: string | null
  /** Ostatni dzień wydarzenia — dla obozów kilkudniowych. Bez niego dane
   *  strukturalne podają Google'owi endDate = startDate, czyli wydarzenie
   *  jednodniowe (Air Camp trwa 8 dni). */
  event_end_date?: string | null
  event_time: string | null
  location: string | null
  description: string | null
  program: Record<string, unknown>[]
  pricing: Record<string, unknown>[]
  includes: string | null
  image_url: string | null
  form_url: string | null
  // Bogaty landing (obozy) — renderowane warunkowo przez EventView
  tagline?: string | null
  stats?: { value: string; label: string }[]
  attractions?: { icon?: string; title: string; desc: string }[]
  gallery?: { url: string; caption?: string }[]
  // Bogaty landing /letni/ (Air Camp) — renderowany przez CampView, nie EventView
  heroLine1?: string
  heroLine2?: string
  heroSubtitle?: string
  editionBadge?: string
  /** chapterT/chapterT2 — sekunda rozdziału filmu premierowego, do której
   *  prowadzi przycisk „Zobacz w filmie" na karcie (patrz `premiere`). */
  activityCards?: {
    label: string
    desc: string
    accent: string
    img: string
    chapterT?: number
    chapterT2?: number
  }[]
  videos?: { url: string; poster?: string; label?: string }[]
  /** Zajawka (krótki film) — sekcja „Zapowiedź". */
  youtubeId?: string
  /** Pełny film z poprzedniej edycji z rozdziałami — sekcja #film. */
  premiere?: {
    youtubeId: string
    /** Kadr przed kliknięciem ▶ z własnego serwera (z wariantami w
     *  lib/images/variants.ts). Bez niego: maxresdefault.jpg z i.ytimg.com. */
    poster?: string
    title: string
    /** Data premiery (ISO). */
    date: string
    /** Długość w sekundach — duration i endOffset ostatniego Clip w JSON-LD. */
    durationSec: number
    chapters: { t: number; label: string }[]
    /** Klatki taśmy „Zobacz to w filmie" — jeden rozdział = jedna klatka.
     *  `short` ≤ 90 znaków (jedno zdanie pod tytułem), `img` = kadr 16:9
     *  (do czasu stopklatek z filmu: zdjęcia z poprzednich edycji). */
    highlights: { t: number; title: string; tag: string; copy: string; short: string; img: string }[]
    /** Blok „Co mówią uczestnicy". */
    testimonialsT: number
  }
  /** Promocja czasowa — ceny z pricing[].promoPrice obowiązują do `until`
   *  (ISO, włącznie). Po tej dacie przeglądarka chowa promocję; rebuild usuwa ją z HTML. */
  promo?: { until: string; label: string; /** Kod rabatowy do wpisania w formularzu AIPAX. */ code?: string }
  faq?: { question: string; answer: string; chapterT?: number; chapterLabel?: string }[]
  aipaxFormId?: string
  is_active: boolean
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface Discipline {
  id: string
  slug: string
  name: string
  meta_title: string | null
  meta_description: string | null
  h1_title: string | null
  hero_tagline?: string | null
  hero_image_url: string | null
  hero_video_url: string | null
  short_description: string | null
  full_description: string | null
  age_requirement: string | null
  benefits: Record<string, unknown>[]
  // Bogata treść landingu — renderowana warunkowo (puste = sekcja pominięta)
  stats?: { value: string; label: string }[]
  levels?: { num: string; title: string; desc: string; tag?: string }[]
  session_flow?: { title: string; desc: string }[]
  age_groups?: { age: string; name: string; desc: string }[]
  gallery?: { url: string; caption?: string }[]
  faq: Record<string, unknown>[]
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface StaticPage {
  id: string
  slug: string
  meta_title: string
  meta_description: string | null
  h1_title: string | null
  content: string | null
  page_type: 'zapisy' | 'aktualnosci' | 'airspace' | 'akrobatyka' | 'legal' | 'archiwum'
  is_published: boolean
  created_at: string
  updated_at: string
}

// Input types for forms
export type CityPageInput = Omit<CityPage, 'id' | 'created_at' | 'updated_at'>
export type EventInput = Omit<Event, 'id' | 'created_at' | 'updated_at'>
export type DisciplineInput = Omit<Discipline, 'id' | 'created_at' | 'updated_at'>
export type StaticPageInput = Omit<StaticPage, 'id' | 'created_at' | 'updated_at'>

// Helper types for forms
export type LocationInput = Omit<Location, 'id' | 'created_at' | 'updated_at'>
export type TrainerInput = Omit<Trainer, 'id' | 'created_at' | 'updated_at'>
export type TrainingTypeInput = Omit<TrainingType, 'id' | 'created_at' | 'updated_at'>
export type TrainingSessionInput = Omit<TrainingSession, 'id' | 'created_at' | 'updated_at' | 'training_type' | 'location' | 'trainer'>
export type CampInput = Omit<Camp, 'id' | 'created_at' | 'updated_at'>
export type ProductInput = Omit<Product, 'id' | 'created_at' | 'updated_at'>
export type OrderInput = Omit<Order, 'id' | 'order_number' | 'created_at' | 'updated_at' | 'preferred_location'>
export type FranchiseLeadInput = Omit<FranchiseLead, 'id' | 'created_at'>
export type ContentBlockInput = Omit<ContentBlock, 'id' | 'created_at' | 'updated_at'>
export type InstagramPostInput = Omit<InstagramPost, 'id' | 'created_at'>

// Day names in Polish
export const DAY_NAMES = [
  'Niedziela',
  'Poniedzialek',
  'Wtorek',
  'Sroda',
  'Czwartek',
  'Piatek',
  'Sobota',
] as const

export const CAMP_TYPES = {
  letni: 'Letni',
  zimowy: 'Zimowy',
  weekendowy: 'Weekendowy',
  inny: 'Inny',
} as const

export const PRODUCT_CATEGORIES = {
  odziez: 'Odzież',
  akcesoria: 'Akcesoria',
  inne: 'Inne',
} as const

export const ORDER_STATUSES = {
  pending: 'Oczekuje',
  confirmed: 'Potwierdzone',
  ready: 'Gotowe do odbioru',
  completed: 'Zrealizowane',
  cancelled: 'Anulowane',
} as const

export const STOCK_STATUSES = {
  available: 'Dostępny',
  low: 'Ostatnie sztuki',
  out_of_stock: 'Niedostępny',
} as const
