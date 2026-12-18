import type { CityPage } from '@/lib/types/database'

// Fallbacki landingów miast — treść przeniesiona 1:1 z oryginalnych podstron
// airsquad.pl (WordPress). Wiersz z bazy (city_pages) ma pierwszeństwo nad
// fallbackiem (data ?? FALLBACK — jak dyscypliny/eventy), więc po podłączeniu
// realnego Supabase te dane trzeba przenieść do seeda, inaczej chude wiersze
// z 005_seed_seo_pages.sql nadpiszą bogatą treść.
//
// Grafiki grup: stan z airsquad.pl (sezon 2025/26) — do samodzielnej edycji
// przez klub; UI dopisuje „grafik może ulec zmianie — potwierdź w AIPAX".
//
// Filmy „Nasze Zajawki": oryginalne MP4 hostowane na WordPressie (12–63 MB,
// za duże do repo) — linkujemy bezpośrednio; przenieść do Supabase Storage
// przed wygaszeniem starego WordPressa.

/** Wspólne dane kontaktowe klubu (NAP) — widok + schema.org */
export const CLUB_CONTACT = {
  phone: '728 559 101',
  phoneTrainer: '728 559 101', // trener Gabriel
  phoneSchema: '+48728559101',
  email: 'klub.airsquad@gmail.com',
} as const

/** Zasady płatności — treść oryginalna z airsquad.pl */
export const PAYMENT_INFO = {
  deadline: 'Płatność za zajęcia do 10. dnia każdego miesiąca, za bieżący miesiąc.',
  lateFee: 'Po terminie obowiązuje pełna stawka z regulaminu (zwykle o 30 zł wyższa).',
  account:
    'Zapłacisz przelewem, gotówką u trenera albo w aplikacji AIPAX — dane do przelewu są w potwierdzeniu zapisu.',
} as const

/**
 * Akro Dorośli Dębica ma własny formularz AIPAX (nie wspólny formularz
 * kontynuacji miasta). `eventId` = kurs „Akro Dorośli (Dębica)” — formularz
 * otwiera się od razu na kroku 2 (sposób rozliczenia). Karnetu nie da się
 * wybrać z adresu: formularz czyta tylko formId, mode, eventId, catalogueView
 * i embedMode (sprawdzone 2026-12-17) — domyślny karnet ustawia się w AIPAX.
 */
export const DEBICA_ADULT_ENROL_URL =
  'https://aipax.pro/pl/external/enrolment-form-v2/34020c74-7dd5-45ba-8615-6848307cbf7d?eventId=c57ab0cd-50c0-4599-a977-1b8745f97b1d'

// `aipax_event_id` w grupach = ID kursu z katalogu formularza, do którego karta
// linkuje (nabór → aipax_form_id, kontynuacja → aipax_form_id_continuation).
// Lista: GET https://api.aipax.eu/v1/enrolment-wizard/forms/<formId>/catalog
// (stan 2026-12-18). Karty zwijające warianty 2x/3x w tyg. celowo nie mają ID —
// wariant wybiera się na liście w formularzu.

const WP_UPLOADS ='https://airsquad.pl/wp-content/uploads'

export const FALLBACK_CITY_PAGES: Record<string, CityPage> = {
  rzeszow: {
    id: 'fallback-rzeszow',
    location_id: '',
    slug: 'rzeszow',
    // Bez sufiksu "| Air Squad" — dokleja go szablon title z app/layout.tsx
    meta_title: 'Akrobatyka Rzeszów — zajęcia dla dzieci i dorosłych',
    meta_description:
      'Akrobatyka dla dzieci, młodzieży i dorosłych w Rzeszowie — sala AIR SPACE. Małe grupy, dwóch trenerów na zajęciach, maty AirTrack. Zapisz się na trening próbny.',
    h1_title: 'Akrobatyka Rzeszów',
    hero_tagline: null,
    hero_content:
      '<p>Akrobatyka, tricking i tumbling dla dzieci, młodzieży i dorosłych. Każde zajęcia prowadzi <strong>dwóch wykwalifikowanych trenerów</strong> na super-miękkich matach AirTrack.</p>',
    // Nagłówek H2 z frazą lokalną: żaden z pozostałych nagłówków na tej stronie
    // jej nie nosił („Którą grupę wybrać?", „Sala AIR SPACE Rzeszów", „Kadra
    // Rzeszów", „Wybierz swój plan"), a Google czyta nagłówki jako mapę tematu.
    // Akapit o Tyczynie domyka audyt F76: /tyczyn/ przekierowuje 301 tutaj, więc
    // ta strona powinna przejąć temat po adresie, który zastąpiła.
    // „od 7. roku życia" wprost z grafiku (groups_info: AcroRzeszów NABÓR 7+) —
    // nie z ogólnego „od 4 lat", które jest nieprawdą (audyt F10).
    main_content:
      '<h2>Akrobatyka dla dzieci w Rzeszowie</h2><p>Nabór prowadzimy od 7. roku życia. Dzieci zaczynają od przewrotów, mostków i równowagi, a przez rundak i przerzuty dochodzą do flik-flaka i salt. Grupy dobieramy według poziomu, nie rocznika, więc nikt nie zostaje w tyle ani się nie nudzi.</p><p>Zajęcia w Tyczynie są zawieszone — zapraszamy do sali AIR SPACE w Rzeszowie.</p><p><strong>Tricking</strong> to połączenie akrobatyki z elementami sztuk walki (np. kopnięcia) oraz elementami breakdance&rsquo;u — widowiskowa forma ruchu dla młodzieży i dorosłych.</p><p><strong>Tumbling</strong>, czyli skoki na ścieżce, to nauka przewrotów, przerzutów i salt — od podstaw po zaawansowane akrobacje.</p>',
    schedule_content: null,
    // Grafik 1:1 z kalendarzy AIPAX Rzeszów (stan 2026-10-23): formularz naborowy
    // (aipax_form_id) + formularz kontynuacji (aipax_form_id_continuation).
    // Warianty dni tej samej grupy (2x/3x w tyg.) zwinięte do jednej karty —
    // dokładny wybór wariantu robi się w kalendarzu AIPAX w sekcji #zapisy.
    groups_info: [
      { name: 'AcroRzeszów NABÓR 7+', days: 'wt · czw', hours: '16:00–17:00', age: 'od 7 lat', level: 'nowe dzieci', enrolling: true, tier: 'nabor', aipax_event_id: 'ea1db515-297e-4304-852e-d8bc77717b8d' },
      { name: 'AcroRzeszów NABÓR 9+', days: 'pn / śr / pt', hours: '16:00–17:00', age: 'od 9 lat', level: 'nowe dzieci · 2 lub 3 treningi w tyg.', enrolling: true, tier: 'nabor' },
      { name: 'AcroRzeszów NABÓR podstawa', days: 'pn / śr / pt', hours: '17:00–18:00', level: 'nowe dzieci · podstawa · 2 lub 3 treningi w tyg.', enrolling: true, tier: 'nabor' },
      { name: 'Tricking NABÓR Rzeszów 9+', days: 'wt · czw', hours: '18:00–19:00', age: 'od 9 lat', level: 'tricking · nowe osoby', enrolling: true, tier: 't0', aipax_event_id: '57a61282-7e55-43a2-a971-4a2ee48328a2' },
      { name: 'Acro Kids Rzeszów', days: 'wt · czw', hours: '17:00–18:00', level: 'kontynuacja zajęć', tier: 'l1', aipax_event_id: 'd66d2656-5b81-47f1-9ac3-14c46e01d886' },
      { name: 'Acro Junior Rzeszów', days: 'pn / śr / pt', hours: '18:00–19:00', level: 'kontynuacja · 2 lub 3 treningi w tyg.', tier: 'l2' },
      { name: 'Acro Junior PRO Rzeszów', days: 'pn · śr · pt', hours: '19:00–20:15', level: 'kontynuacja · grupa zaawansowana', tier: 'pro', aipax_event_id: 'e412646b-6116-4835-9ca7-2cfb259d54dd' },
      { name: 'Tricking PRO Rzeszów', days: 'wt · czw', hours: '18:00–19:00', level: 'kontynuacja · zaawansowani', tier: 't1', aipax_event_id: 'f494ca4a-ccd6-490b-a011-8f97f83b97bc' },
      { name: 'Akrobatyka Dorośli', days: 'pn · śr', hours: '20:15–21:30', age: 'dorośli', level: 'karnet miesięczny', tier: 'adult', aipax_event_id: '646beb43-ce0d-45e5-bc12-5da6f38e60fd' },
    ],
    faq: [
      {
        question: 'Od ilu lat dziecko może zacząć akrobatykę w Rzeszowie?',
        answer:
          'Grupy naborowe AcroRzeszów przyjmują dzieci od 7 lat (grupa 7+) i od 9 lat (grupy 9+ w wariantach 2 lub 3 treningów w tygodniu). Nabór do trickingu — od 9 lat.',
      },
      {
        question: 'Gdzie odbywają się treningi w Rzeszowie?',
        answer:
          'W sali AIR SPACE przy ul. Boya-Żeleńskiego 15 w Rzeszowie — profesjonalne maty AirTrack i pełne zaplecze akrobatyczne.',
      },
      {
        question: 'Jak zapisać dziecko na zajęcia?',
        answer:
          'Zapisy prowadzimy online przez system AIPAX — wybierz grupę w kalendarzu i wypełnij formularz. O ostatecznym przydziale do grupy decyduje trener (tel. 728 559 101).',
      },
      {
        question: 'Ile kosztują zajęcia i jak płacić?',
        answer:
          'Płatność do 10. dnia każdego miesiąca za bieżący miesiąc — przelewem, gotówką u trenera albo w aplikacji AIPAX (dane do przelewu są w potwierdzeniu zapisu AIPAX). Po terminie obowiązuje pełna stawka: 270 zł zamiast 240 zł (2 treningi w tygodniu) i 310 zł zamiast 280 zł (3 treningi).',
      },
      {
        question: 'W czym dziecko ma ćwiczyć?',
        answer:
          'Wystarczy wygodny strój sportowy i woda. Ćwiczymy boso lub w skarpetkach — na super-miękkich matach AirTrack.',
      },
    ],
    aipax_form_id: 'ce4c6cf2-3bbf-42b9-8433-9dd0a99cd9c4',
    aipax_form_id_continuation: 'cb0ef3b1-03c8-4c96-92be-b61302e7a25f',
    // Zapisy jako pełny kalendarz zajęć (mode=calendar), nie zwarty launcher.
    // Na mobile komponent i tak wymusza launcher — kalendarz się tam nie mieści.
    aipax_embed_view: 'calendar',
    is_published: true,
    created_at: '',
    updated_at: '',
    city_name: 'Rzeszów',
    city_locative: 'w Rzeszowie',
    hero_image_url: '/images/miasta/rzeszow-hero.webp',
    // Rolka z YT (youtube.com/shorts/yrYqJvyhZLA) jako tło hero — ten sam
    // wzorzec co Dębica/Jasło. hero_image_url zostaje jako poster pod iframe'em.
    hero_youtube_id: 'yrYqJvyhZLA',
    hero_image_position: 'right 78%',
    training_days_label: 'od poniedziałku do piątku',
    hall: {
      name: 'Sala AIR SPACE Rzeszów',
      address: 'ul. Boya-Żeleńskiego 15',
      city: 'Rzeszów',
      mapQuery: 'Air Space, Boya-Żeleńskiego 15, Rzeszów',
      image_url: '/images/miasta/rzeszow-sala.webp',
      hideMap: true,
    },
    trainers: [
      { name: 'Gabriel Myśliwiec', role: 'instruktor akrobatyki, trener trickingu' },
      { name: 'Łukasz Pacocha', role: 'instruktor akrobatyki' },
    ],
    trainers_image_url: '/images/miasta/rzeszow-trenerzy.webp',
    first_training: [
      { title: 'Wygodny strój i woda', desc: 'Nic więcej nie potrzebujesz na start.' },
      { title: 'Rozgrzewka z grupą', desc: 'Pod okiem dwóch trenerów.' },
      { title: 'Bezpieczne upadki', desc: 'Podstawy asekuracji na matach AirTrack.' },
      { title: 'Pierwsze elementy', desc: 'Ćwiczenia dobrane do poziomu dziecka.' },
    ],
    benefits: ['prawidłowa postawa', 'motoryka i koordynacja', 'równowaga', 'koncentracja', 'pewność siebie'],
    gallery: [
      { url: '/images/miasta/rzeszow-galeria-1.webp', caption: 'Trening akrobatyki w Air Space' },
      { url: '/images/miasta/rzeszow-galeria-2.webp', caption: 'Salto na ścieżce' },
      { url: '/images/miasta/rzeszow-galeria-3.webp', caption: 'Zajęcia grupowe' },
      { url: '/images/miasta/rzeszow-galeria-4.webp', caption: 'Skoki na AirTracku' },
    ],
    videos: [
      {
        url: 'https://youtube.com/shorts/yrYqJvyhZLA',
        poster: '/images/miasta/rzeszow-zajawka.webp',
        label: 'Skoki na ścieżce / Tumbling',
      },
      {
        url: `${WP_UPLOADS}/2023/09/InShot_20230829_174952099.mp4`,
        label: 'Trening w Air Space',
      },
    ],
  },

  debica: {
    id: 'fallback-debica',
    location_id: '',
    slug: 'debica',
    meta_title: 'Akrobatyka Dębica — zajęcia dla dzieci i dorosłych',
    meta_description:
      'Zajęcia akrobatyki w Dębicy dla dzieci od 7 lat, młodzieży i dorosłych. Małe grupy i doświadczeni trenerzy. Zapisz się na zajęcia próbne.',
    h1_title: 'Akrobatyka Dębica',
    hero_tagline: null,
    hero_content:
      '<p>Prowadzimy zapisy do nowych grup na nowo powstałej sali akrobatycznej <strong>AIR SPACE Dębica</strong>. Grupy ok. 20-osobowe (12 osób na 1 trenera), sprzęt AirTrack i doświadczeni trenerzy.</p>',
    main_content:
      '<p>Treningi akrobatyki dla dzieci od 7. roku życia prowadzimy w salach Szkoły Podstawowej nr 4 i nr 10 w Dębicy. Zajęcia rozwijają koordynację, siłę i pewność ruchu — od pierwszych przewrotów po salta na matach AirTrack.</p>',
    schedule_content: null,
    // Grupy w Dębicy spotykają się 1–3× w tygodniu (różne warianty). Zamiast
    // sklejać dni wszystkich grup w nieczytelny ciąg, w pasku info pokazujemy
    // czytelną częstotliwość zamiast konkretnych dni.
    training_days_label: '1, 2 lub 3 razy w tyg',
    training_days_detail: 'otwarte od poniedziałku do piątku',
    // Dębica trenuje w salach szkolnych (SP nr 4 i nr 10), więc plan Basic (1×/tydz.)
    // doprecyzowujemy „tylko w szkołach" — tylko tutaj, inne miasta bez zmian.
    pricing_feature_overrides: { '1 trening / tydzień': '1 trening / tydzień tylko w szkołach' },
    // Baner pod grafikiem → landing grupy dla dorosłych (2026-11-19).
    promo: {
      kicker: 'Nowość · grupa dla dorosłych',
      title: 'Akrobatyka dla dorosłych w Dębicy',
      text: 'Wtorki 19:00–20:15, każdy poziom — także od zera. Start w grudniu, zapisy już otwarte.',
      href: '/akrobatyka-dla-doroslych-debica/',
      cta: 'Sprawdź szczegóły',
    },
    // Grafik 1:1 z formularzy AIPAX Dębica (stan 2026-10-20): nabór (aipax_form_id)
    // + kontynuacja (aipax_form_id_continuation).
    groups_info: [
      { name: 'AcroDębica NABÓR (Air Space)', days: 'wt · czw', hours: '16:00–17:00', level: 'nowe dzieci', enrolling: true, waitlist: true, tier: 'nabor', aipax_event_id: 'c46d4171-9fab-4ca7-9eee-615fdf59e0df' },
      { name: 'AcroDębica NABÓR (SP4)', days: 'pn', hours: '16:00–17:00', level: 'nowe dzieci', enrolling: true, waitlist: true, tier: 'nabor', aipax_event_id: 'b4eb806d-2b92-4a37-bb01-0f378e581350' },
      { name: 'AcroDębica NABÓR 3 (SP4)', days: 'pn', hours: '17:00–18:00', level: 'nowe dzieci', enrolling: true, waitlist: true, tier: 'nabor', aipax_event_id: 'b3c73a3b-fbd2-4508-9ee0-65b0c3d09d92' },
      { name: 'AcroDębica NABÓR 2 (SP10)', days: 'pt', hours: '16:00–17:00', level: 'nowe dzieci', enrolling: true, waitlist: true, tier: 'nabor', aipax_event_id: '5d9817dd-e30b-4b7f-a234-4a64202e75f4' },
      { name: 'AcroDębica 1', days: 'wt · czw', hours: '17:00–18:00', level: 'kontynuacja · podstawa', tier: 'l1', aipax_event_id: '6caee85d-19b3-4e84-bee3-a7ac65d9cf18' },
      { name: 'AcroDębica 1.1 (SP10)', days: 'pt', hours: '17:00–18:00', level: 'kontynuacja · podstawa 1x w tyg.', tier: 'l1', aipax_event_id: '2d564b6e-926c-4b38-ab67-0281b697f5d1' },
      { name: 'AcroDębica 1.2', days: 'wt · czw', hours: '18:00–19:00', level: 'kontynuacja · średniozaawansowana', tier: 'l12', aipax_event_id: 'ce698848-63cd-4306-a2f1-783af668c479' },
      { name: 'AcroDębica 2', days: 'pn · śr · pt', hours: '17:00–18:00', level: 'kontynuacja · 2 lub 3 treningi w tyg.', tier: 'l2' },
      { name: 'AcroDębica 3', days: 'pn · śr · pt', hours: '18:00–19:00', level: 'kontynuacja · zaawansowani', tier: 'l3', aipax_event_id: 'eed6914e-18ee-468e-8754-679fd4454ab1' },
      { name: 'Akro Dorośli', days: 'wt', hours: '19:00–20:15', age: 'dorośli', level: 'zapisy otwarte · start w grudniu', tier: 'adult', enrol_url: DEBICA_ADULT_ENROL_URL, more_href: '/akrobatyka-dla-doroslych-debica/', more_label: 'Wszystko o grupie dla dorosłych' },
    ],
    faq: [
      {
        question: 'Od ilu lat dziecko może zacząć akrobatykę w Dębicy?',
        answer: 'Grupy naborowe w Dębicy przyjmują dzieci od 7. roku życia. Grupy są małe — maksymalnie 20 osób.',
      },
      {
        question: 'Gdzie odbywają się treningi w Dębicy?',
        answer: 'Na sali AIR SPACE Dębica przy ul. Lwowskiej 51 oraz w salach Szkoły Podstawowej nr 4 i nr 10 w Dębicy — na profesjonalnym sprzęcie AirTrack.',
      },
      {
        question: 'Jak zapisać dziecko na zajęcia w Dębicy?',
        answer: 'Nabór oraz kontynuacja — przez formularz online AIPAX. O przydziale do grupy decyduje trener (tel. 728 559 101).',
      },
      {
        question: 'Jak wyglądają płatności?',
        answer: 'Do 10. dnia miesiąca za bieżący miesiąc — przelewem, gotówką u trenera albo w aplikacji AIPAX (dane do przelewu są w potwierdzeniu zapisu AIPAX). Po terminie obowiązuje pełna stawka: 270 zł zamiast 240 zł (2 treningi w tygodniu), 310 zł zamiast 280 zł (3 treningi), 180 zł zamiast 150 zł w grupach raz w tygodniu.',
      },
    ],
    aipax_form_id: 'd6e6c70e-8b26-406e-8f0c-aa8e60d336d8',
    aipax_form_id_continuation: '0d83a047-6a6c-4114-b825-8d3da95a2ffc',
    is_published: true,
    created_at: '',
    updated_at: '',
    city_name: 'Dębica',
    city_locative: 'w Dębicy',
    hero_image_url: '/images/miasta/debica-hero.webp',
    // Rolka z zajęć w Dębicy (YouTube Short) — grana jako tło hero
    hero_youtube_id: 'x3iyx0UW76w',
    hero_image_position: 'right 46%',
    hall: {
      name: 'AIR SPACE Dębica',
      address: 'ul. Lwowska 51 · SP nr 4 i nr 10',
      city: 'Dębica',
      mapQuery: 'Szkoła Podstawowa nr 4, Dębica',
      note: 'Zajęcia odbywają się w salach Szkoły Podstawowej nr 4 i nr 10 w Dębicy.',
      routes: [
        { label: 'SP nr 4', mapQuery: 'Szkoła Podstawowa nr 4, Dębica' },
        { label: 'SP nr 10', mapQuery: 'Szkoła Podstawowa nr 10, Dębica' },
        { label: 'AirSpace Dębica', mapQuery: 'AirSpace Dębica, Lwowska 51, Dębica', color: 'primary' },
      ],
      hideMap: true,
    },
    trainers: [
      { name: 'Patryk Dębski', role: 'licencjat fizjoterapii' },
      { name: 'Paulina Bester-Myśliwiec' },
    ],
    trainers_image_url: '/images/miasta/debica-trenerzy.webp',
    first_training: [
      { title: 'Wygodny strój i woda', desc: 'To wszystko, czego potrzebuje dziecko na start.' },
      { title: 'Poznanie grupy', desc: 'Rozgrzewka i pierwsze ćwiczenia z trenerami.' },
      { title: 'Bezpieczne podstawy', desc: 'Nauka asekuracji i upadków na AirTracku.' },
      { title: 'Dobór grupy', desc: 'Trener oceni poziom i zaproponuje właściwą grupę.' },
    ],
    benefits: ['prawidłowa postawa', 'koordynacja', 'siła i gibkość', 'praca w grupie', 'dyscyplina'],
    videos: [
      {
        url: 'https://youtube.com/shorts/x3iyx0UW76w',
        poster: '/images/miasta/debica-zajawka.webp',
        label: 'Trening w AIR SPACE Dębica',
      },
    ],
  },

  jaslo: {
    id: 'fallback-jaslo',
    location_id: '',
    slug: 'jaslo',
    meta_title: 'Akrobatyka Jasło — zajęcia dla dzieci i dorosłych',
    meta_description:
      'Zajęcia akrobatyki w Jaśle dla dzieci od 7 lat, młodzieży i dorosłych. Małe grupy i doświadczeni trenerzy. Zapisz się na zajęcia próbne.',
    h1_title: 'Akrobatyka Jasło',
    hero_tagline: null,
    hero_content:
      '<p>Treningi akrobatyki w Jaśle — grupy maksymalnie 20-osobowe, wykwalifikowani trenerzy i profesjonalny sprzęt <strong>AirTrack</strong>. Zajęcia wzbogacone o elementy trickingu.</p>',
    main_content:
      '<p>Regularne treningi akrobatyki poprawiają sylwetkę i pomagają eliminować wady postawy. Dzieci rozwijają zdolności motoryczne, równowagę i orientację w przestrzeni, a praca w grupie uczy koncentracji, zaangażowania i dyscypliny.</p>',
    schedule_content: null,
    // Grafik 1:1 z kalendarzy AIPAX Jasło (stan 2026-10-23): nabór + kontynuacja.
    groups_info: [
      { name: 'AcroJasło NABÓR (nowe dzieci)', days: 'śr', hours: '16:45–17:45', level: 'nowe dzieci', enrolling: true, tier: 'nabor', aipax_event_id: '19d1f345-9089-4e8a-ad2b-a38457c97b28' },
      { name: 'AcroJasło NABÓR 2', days: 'pt', hours: '16:45–17:45', level: 'nowe dzieci', enrolling: true, tier: 'nabor', aipax_event_id: '956b11ac-809b-460a-9cfc-74db417578f3' },
      { name: 'AcroJasło NABÓR 3', days: 'pt', hours: '17:45–18:45', level: 'nowe dzieci', enrolling: true, tier: 'nabor', aipax_event_id: '567cbfff-295a-4cc4-843b-c1c6b9c6415e' },
      { name: 'AcroJasło 1', days: 'pn', hours: '16:00–17:00', level: 'kontynuacja · podstawa', tier: 'l1', aipax_event_id: '80c04b89-a94e-47d7-86c9-471e1f25dac4' },
      { name: 'AcroJasło 2', days: 'śr · pt', hours: '15:45–16:45', level: 'kontynuacja', tier: 'l2', aipax_event_id: '99a2f61a-71a0-4a1f-b4a5-3a194f7f271d' },
      { name: 'AcroJasło 3', days: 'pn · śr · pt', hours: '16:00–17:15', level: 'kontynuacja · zaawansowani (pn 15:45–16:45)', tier: 'l3', aipax_event_id: '6504a121-2823-47cb-9a13-7db6cbbbb91e' },
    ],
    faq: [
      {
        question: 'Od ilu lat dziecko może trenować w Jaśle?',
        answer: 'Grupy naborowe w Jaśle przyjmują dzieci od 7. roku życia. Poziom grupy dobiera trener po pierwszych zajęciach.',
      },
      {
        question: 'Gdzie odbywają się zajęcia w Jaśle?',
        answer: 'W Podkarpackim Centrum Sportów Walki w Jaśle — na profesjonalnych matach AirTrack.',
      },
      {
        question: 'Jak zapisać dziecko?',
        answer: 'Zapisy prowadzimy online przez system AIPAX — zarówno nabór, jak i kontynuację. Pytania: tel. 728 559 101 (trener Gabriel).',
      },
      {
        question: 'Ile kosztują zajęcia i jak płacić?',
        answer: 'Do 10. dnia miesiąca za bieżący miesiąc — przelewem, gotówką u trenera albo w aplikacji AIPAX (dane do przelewu są w potwierdzeniu zapisu AIPAX). Po terminie obowiązuje pełna stawka, o 30 zł wyższa.',
      },
    ],
    aipax_form_id: 'f39a476f-ecf2-49e0-8f14-68aad8f6e0e8',
    aipax_form_id_continuation: '3d6e2798-7124-4abf-ab5c-21d6f54a1e44',
    is_published: true,
    created_at: '',
    updated_at: '',
    city_name: 'Jasło',
    training_days_label: 'poniedziałki, środy i piątki',
    city_locative: 'w Jaśle',
    hero_image_url: '/images/miasta/jaslo-hero.webp',
    // Rolka z zajęć w Jaśle (YouTube Short, pion 9:16) — grana jako tło hero
    hero_youtube_id: 'cVqSuMi2WEc',
    // Zapisy jako kalendarz AIPAX (desktop; na mobile launcher) — decyzja 2026-10-23
    aipax_embed_view: 'calendar',
    hall: {
      name: 'Podkarpackie Centrum Sportów Walki',
      address: 'Podkarpackie Centrum Sportów Walki',
      city: 'Jasło',
      mapQuery: 'Podkarpackie Centrum Sportów Walki Jasło',
    },
    trainers: [
      { name: 'Gabriel Myśliwiec', role: 'akrobatyka, tricking' },
      { name: 'Agnieszka Sobczyk', role: 'samoobrona, judo, trening personalny' },
      { name: 'Łukasz Pacocha', role: 'akrobatyka, judo, ratownik' },
    ],
    trainers_image_url: '/images/miasta/jaslo-biecz-trenerzy.webp',
    first_training: [
      { title: 'Strój sportowy i woda', desc: 'Ćwiczymy boso lub w skarpetkach.' },
      { title: 'Rozgrzewka', desc: 'Wspólny start całej grupy z trenerami.' },
      { title: 'Podstawy akrobatyki', desc: 'Przewroty i bezpieczne lądowania na AirTracku.' },
      { title: 'Informacja dla rodzica', desc: 'Trener podpowie, która grupa będzie najlepsza.' },
    ],
    benefits: ['lepsza sylwetka', 'motoryka', 'równowaga', 'orientacja w przestrzeni', 'zaangażowanie'],
    videos: [
      {
        url: `${WP_UPLOADS}/2025/07/akrobatyka-jaslo.mp4`,
        poster: '/images/miasta/jaslo-zajawka.jpg',
        label: 'Akrobatyka Jasło w akcji',
      },
    ],
  },

  biecz: {
    id: 'fallback-biecz',
    location_id: '',
    slug: 'biecz',
    meta_title: 'Akrobatyka Biecz — zajęcia dla dzieci i dorosłych',
    meta_description:
      'Zajęcia akrobatyki w Bieczu dla dzieci od 7 lat, młodzieży i dorosłych. Małe grupy i doświadczeni trenerzy. Zapisz się na zajęcia próbne.',
    h1_title: 'Akrobatyka Biecz',
    hero_tagline: null,
    hero_content:
      '<p>Akrobatyka w Bieczu dla dzieci i młodzieży — od grup początkujących po zawodniczą. Małe grupy, dwóch trenerów i maty <strong>AirTrack</strong> na każdych zajęciach.</p>',
    main_content:
      '<p>Sekcja w Bieczu prowadzi pełną ścieżkę rozwoju: od pierwszych przewrotów w grupach naborowych, przez grupę podstawową i średniozaawansowaną, aż po treningi zawodnicze w poniedziałki i środy.</p>',
    schedule_content: null,
    groups_info: [
      { name: 'Acro Biecz NABÓR (nowe dzieci)', days: 'pn', hours: '17:20–18:20', age: 'od 7 lat', level: 'grupa początkująca', enrolling: true, waitlist: true, tier: 'nabor', aipax_event_id: 'fc501f56-5cfb-4bbe-9c18-6eea7af092c6' },
      { name: 'Acro Biecz NABÓR 2 (nowe dzieci)', days: 'śr', hours: '17:20–18:20', age: 'od 7 lat', level: 'grupa początkująca', enrolling: true, waitlist: true, tier: 'nabor', aipax_event_id: '8095c4bb-a3f8-45e8-ae9d-03915cf39f45' },
      { name: 'Acro Biecz 1', days: 'pn', hours: '18:20–19:20', age: 'od 7 lat', level: 'grupa podstawowa (kontynuacja)', tier: 'l1', aipax_event_id: '97b357ce-7743-48ce-83e2-1fe48599ed43' },
      { name: 'Acro Biecz 1.1', days: 'śr', hours: '18:20–19:20', age: 'od 7 lat', level: 'grupa podstawowa (kontynuacja)', tier: 'l1', aipax_event_id: 'b71c039a-ef10-46f7-a1b4-ffaf44b0a3f3' },
      { name: 'Acro Biecz 2', days: 'pn · śr', hours: '18:20–19:20', level: 'średniozaawansowana (kontynuacja)', tier: 'l2', aipax_event_id: '821e3d83-d97f-4ca6-a50e-0b221419bf74' },
      { name: 'Acro Biecz 3', days: 'pn · śr', hours: '19:20–20:20', level: 'grupa zaawansowana (kontynuacja)', tier: 'l3', aipax_event_id: 'd91545ed-0d61-4d6f-b83b-ec072c03ee3c' },
    ],
    faq: [
      {
        question: 'Od ilu lat są zajęcia w Bieczu?',
        answer: 'Grupy naborowe przyjmują dzieci od 7. roku życia — w poniedziałki i środy o 17:20.',
      },
      {
        question: 'Gdzie dokładnie odbywają się treningi?',
        answer: 'Na Hali Sportowej przy Zespole Szkół Zawodowych im. Świętej Jadwigi Królowej, ul. Tysiąclecia w Bieczu.',
      },
      {
        question: 'Jak wygląda zapis?',
        answer: 'Wybierz grupę z listy i wyślij zgłoszenie przez system AIPAX. Nabór i kontynuacja mają osobne formularze — oba znajdziesz w sekcji zapisów.',
      },
      {
        question: 'Jak płacić za zajęcia?',
        answer: 'Do 10. dnia miesiąca za bieżący miesiąc — przelewem, gotówką u trenera albo w aplikacji AIPAX (dane do przelewu są w potwierdzeniu zapisu AIPAX). Po terminie obowiązuje pełna stawka: 150 zł zamiast 130 zł (1 trening w tygodniu) i 220 zł zamiast 190 zł (2 treningi).',
      },
    ],
    aipax_form_id: '6e3402f5-695a-41dd-92a1-790528a019b1',
    aipax_form_id_continuation: 'c6412e85-cb36-4201-bbf3-80b0e7deed6d',
    is_published: true,
    created_at: '',
    updated_at: '',
    city_name: 'Biecz',
    city_locative: 'w Bieczu',
    training_days_label: 'poniedziałki i środy',
    group_ratio_label: '12 uczestników na trenera',
    pricing_hide_plans: ['Premium'],
    // Biecz nie oferuje tych form (decyzja klubu) — zostaje tylko trening próbny.
    // Nazwy muszą pasować znak w znak do tablicy dropIn w components/home/pricing-section.tsx,
    // bo filtr działa przez includes() i literówka po cichu przestaje ukrywać pozycję.
    pricing_hide_drop_ins: ['Pojedynczy trening', 'Open Training', 'Trening w małej grupie', 'Pakiet 4 treningi'],
    pricing_enrol_via_aipax: true,
    hero_image_url: '/images/miasta/biecz-hero.webp',
    hero_video_url: `${WP_UPLOADS}/2025/07/akro-biecz.mp4`,
    hall: {
      name: 'Hala Sportowa (ZSZ im. Św. Jadwigi Królowej)',
      address: 'ul. Tysiąclecia',
      city: 'Biecz',
      mapQuery: 'Hala Sportowa, Zespół Szkół Zawodowych im. Świętej Jadwigi Królowej, Tysiąclecia, Biecz',
    },
    trainers: [
      { name: 'Gabriel Myśliwiec', role: 'akrobatyka, tricking' },
      { name: 'Agnieszka Sobczyk', role: 'samoobrona, judo, trening personalny' },
      { name: 'Łukasz Pacocha', role: 'akrobatyka, judo, ratownik' },
    ],
    trainers_image_url: '/images/miasta/jaslo-biecz-trenerzy.webp',
    first_training: [
      { title: 'Wygodny strój', desc: 'Plus woda — nic więcej nie trzeba.' },
      { title: 'Wspólna rozgrzewka', desc: 'Całą grupą, pod okiem trenerów.' },
      { title: 'Pierwsze elementy', desc: 'Przewroty i podstawy na miękkich matach.' },
      { title: 'Kwalifikacja do grupy', desc: 'O przydziale ostatecznie decyduje trener.' },
    ],
    benefits: ['postawa', 'koordynacja', 'równowaga', 'pewność siebie', 'praca zespołowa'],
    // Bez sekcji "Nasze zajawki" — ta sama rolka (akro-biecz.mp4) gra już w hero
  },

  brzostek: {
    id: 'fallback-brzostek',
    location_id: '',
    slug: 'brzostek',
    meta_title: 'Akrobatyka Brzostek — zajęcia dla dzieci i dorosłych',
    meta_description:
      'Zajęcia akrobatyki w Brzostku dla dzieci od 7 lat, młodzieży i dorosłych. Małe grupy i doświadczeni trenerzy. Zapisz się na zajęcia próbne.',
    h1_title: 'Akrobatyka Brzostek',
    hero_tagline: null,
    hero_content:
      '<p>Treningi akrobatyki w Hali Widowiskowo-Sportowej w Brzostku — od grupy naborowej dla dzieci od 7 lat po grupę zawodniczą. Zajęcia na profesjonalnych matach <strong>AirTrack</strong>.</p>',
    main_content:
      '<p>Zapisy online obowiązują wszystkich uczestników — zarówno nowe dzieci, jak i kontynuujących. O ostatecznej kwalifikacji do grupy decyduje trener prowadzący sekcję.</p>',
    schedule_content: null,
    // Grafik 1:1 z kalendarza AIPAX Brzostek (stan 2026-10-23) — jeden wspólny
    // formularz dla naboru i kontynuacji.
    groups_info: [
      { name: 'AcroBrzostek NABÓR (nowe dzieci)', days: 'wt', hours: '15:45–16:45', level: 'nowe dzieci', enrolling: true, tier: 'nabor', aipax_event_id: '701ecfb9-d54b-4cbe-a7de-4f5d164ab95d' },
      { name: 'AcroBrzostek 1', days: 'czw', hours: '16:00–17:00', level: 'kontynuacja', tier: 'l1', aipax_event_id: '1587256e-65bb-445e-9598-31efb2775a9f' },
      { name: 'AcroBrzostek 2', days: 'czw', hours: '17:00–18:00', level: 'kontynuacja', tier: 'l2', aipax_event_id: 'aeb9f0a9-8d3a-41ea-8526-3d32ed26ae52' },
      { name: 'AcroBrzostek 3', days: 'wt 16:30–17:45 · czw 18:00–19:15', hours: '', level: 'kontynuacja · zaawansowani', tier: 'l3', aipax_event_id: 'b017eef8-3afd-4cfd-ab36-a4b0f6dfaa70' },
    ],
    faq: [
      {
        question: 'Kiedy trenuje grupa naborowa w Brzostku?',
        answer: 'We wtorki o 15:45 — dla nowych dzieci. Grupy kontynuujące trenują we wtorki i czwartki.',
      },
      {
        question: 'Gdzie odbywają się zajęcia?',
        answer: 'W Hali Widowiskowo-Sportowej w Brzostku, na profesjonalnym sprzęcie AirTrack.',
      },
      {
        question: 'Jak zapisać dziecko?',
        answer: 'Wybierz grupę i wyślij zgłoszenie online przez AIPAX. Zapisy obowiązują wszystkich — także kontynuujących.',
      },
      {
        question: 'Jak wyglądają płatności?',
        answer: 'Do 10. dnia miesiąca za bieżący miesiąc — przelewem, gotówką u trenera albo w aplikacji AIPAX (dane do przelewu są w potwierdzeniu zapisu AIPAX). Po terminie obowiązuje pełna stawka, o 30 zł wyższa.',
      },
    ],
    aipax_form_id: '8454628d-c28f-4ccc-987f-74d0cc862f46',
    is_published: true,
    created_at: '',
    updated_at: '',
    city_name: 'Brzostek',
    training_days_label: 'wtorki i czwartki',
    city_locative: 'w Brzostku',
    hero_image_url: '/images/miasta/brzostek-hero.webp',
    hall: {
      name: 'Hala Widowiskowo-Sportowa w Brzostku',
      address: 'Hala Widowiskowo-Sportowa',
      city: 'Brzostek',
      mapQuery: 'Hala Widowiskowo-Sportowa Brzostek',
    },
    trainers: [{ name: 'Zespół trenerski Air Squad', role: 'trenerzy sekcji Brzostek' }],
    trainers_image_url: '/images/miasta/brzostek-trenerzy.webp',
    first_training: [
      { title: 'Strój i woda', desc: 'Wygodny strój sportowy wystarczy na start.' },
      { title: 'Rozgrzewka z grupą', desc: 'Wprowadzenie w trening pod okiem trenerów.' },
      { title: 'Podstawy na AirTracku', desc: 'Bezpieczne przewroty i pierwsze skoki.' },
      { title: 'Dobór poziomu', desc: 'Trener zdecyduje o właściwej grupie dla dziecka.' },
    ],
    benefits: ['motoryka', 'skoczność', 'równowaga', 'koncentracja', 'dyscyplina'],
    videos: [
      {
        url: `${WP_UPLOADS}/2025/07/VID_20250725_102259_049.mp4`,
        poster: '/images/miasta/brzostek-zajawka.jpg',
        label: 'Trening sekcji — zajawka',
      },
    ],
  },

  pilzno: {
    id: 'fallback-pilzno',
    location_id: '',
    slug: 'pilzno',
    meta_title: 'Akrobatyka Pilzno — zajęcia dla dzieci i dorosłych',
    meta_description:
      'Zajęcia akrobatyki w Pilźnie dla dzieci od 7 lat, młodzieży i dorosłych. Małe grupy i doświadczeni trenerzy. Zapisz się na zajęcia próbne.',
    h1_title: 'Akrobatyka Pilzno',
    hero_tagline: null,
    hero_content:
      '<p>ACRO Pilzno — wtorkowe treningi akrobatyki w Strzegocicach. Zajęcia maksymalnie 25-osobowe na profesjonalnym sprzęcie <strong>AirTrack</strong>, prowadzone przez dwóch wykwalifikowanych trenerów.</p>',
    main_content:
      '<p>Trening akrobatyki w Pilźnie to poprawa postawy, rozwój motoryki i orientacji przestrzennej, a przy tym nauka pracy zespołowej, koncentracji i dyscypliny — od 7. roku życia po grupy zaawansowane.</p>',
    schedule_content: null,
    groups_info: [
      // Grafik 1:1 z kalendarza AIPAX Pilzno/Strzegocice (stan 2026-10-23).
      { name: 'ACRO Pilzno NABÓR', days: 'wt', hours: '16:30–17:30', age: 'od 7 lat', level: 'grupa naborowa', enrolling: true, tier: 'nabor', aipax_event_id: 'e1bd093d-566c-4e71-9225-8f06287eac11' },
      { name: 'ACRO Pilzno 1', days: 'wt', hours: '16:30–17:30', age: 'od 7 lat', level: 'kontynuacja · poziom podstawowy', tier: 'l1', aipax_event_id: '2c933533-a6be-42bd-97aa-8840cd566213' },
      { name: 'ACRO Pilzno 1.2', days: 'wt', hours: '17:30–18:30', level: 'kontynuacja · średniozaawansowani', tier: 'l12', aipax_event_id: 'fd0fa4a1-6ca0-41ef-8084-f675935238b0' },
      { name: 'ACRO Pilzno 2', days: 'wt', hours: '17:30–18:30', age: 'od 10 lat', level: 'kontynuacja · zaawansowani', tier: 'l3', aipax_event_id: 'e7f74a64-5bab-42d8-b747-4c486a112e08' },
    ],
    faq: [
      {
        question: 'Kiedy odbywają się treningi w Pilźnie?',
        answer: 'We wtorki: nabór i grupa podstawowa 16:30–17:30, grupy średniozaawansowana i zaawansowana 17:30–18:30 — w Szkole Podstawowej w Strzegocicach.',
      },
      {
        question: 'Od ilu lat można zapisać dziecko?',
        answer: 'Grupa naborowa przyjmuje dzieci od 7. roku życia; grupy zaawansowane od 10 lat.',
      },
      {
        question: 'Jak duże są grupy?',
        answer: 'Maksymalnie 25 osób — zawsze z dwoma wykwalifikowanymi trenerami i sprzętem AirTrack.',
      },
      {
        question: 'Jak płacić za zajęcia?',
        answer: 'Do 10. dnia miesiąca za bieżący miesiąc — przelewem, gotówką u trenera albo w aplikacji AIPAX (dane do przelewu są w potwierdzeniu zapisu AIPAX). Po terminie obowiązuje pełna stawka, o 30 zł wyższa.',
      },
    ],
    // Formularz AIPAX Pilzno — kursy opublikowane (katalog sprawdzony 2026-12-18).
    aipax_form_id: '9e605c24-26fd-4f43-b345-446446e20d1d',
    is_published: true,
    created_at: '',
    updated_at: '',
    city_name: 'Pilzno',
    city_locative: 'w Pilźnie',
    hero_image_url: '/images/miasta/pilzno-hero.webp',
    // Pilzno bez planu Premium; najczęściej wybierany jest Basic (decyzja 2026-10-23).
    pricing_hide_plans: ['Premium'],
    pricing_popular_plan: 'Basic',
    hall: {
      name: 'Szkoła Podstawowa w Strzegocicach',
      address: 'Strzegocice 54',
      city: 'Pilzno',
      mapQuery: 'Szkoła Podstawowa Strzegocice 54',
    },
    first_training: [
      { title: 'Wygodny strój i woda', desc: 'Ćwiczymy boso lub w skarpetkach.' },
      { title: 'Rozgrzewka', desc: 'Wspólny start z całą grupą.' },
      { title: 'Pierwsze ćwiczenia', desc: 'Podstawy akrobatyki na matach AirTrack.' },
      { title: 'Przydział do grupy', desc: 'Trener dobierze poziom po pierwszych zajęciach.' },
    ],
    benefits: ['postawa', 'motoryka', 'orientacja przestrzenna', 'praca zespołowa', 'koncentracja'],
    gallery: [
      { url: '/images/miasta/pilzno-galeria-1.webp', caption: 'Trening ACRO Pilzno' },
      { url: '/images/miasta/pilzno-galeria-2.webp', caption: 'Ćwiczenia na sali' },
      { url: '/images/miasta/pilzno-galeria-3.webp', caption: 'Zajęcia grupowe' },
      { url: '/images/miasta/pilzno-galeria-4.webp', caption: 'Akrobatyka dzieci' },
    ],
    videos: [
      {
        url: `${WP_UPLOADS}/2024/07/rolka-akro-dzien-34-1.mp4`,
        poster: '/images/miasta/pilzno-zajawka.jpg',
        label: 'Rolka z treningów',
      },
    ],
  },

  tyczyn: {
    id: 'fallback-tyczyn',
    location_id: '',
    slug: 'tyczyn',
    meta_title: 'Akrobatyka Tyczyn — zajęcia dla dzieci i dorosłych',
    meta_description:
      'Zajęcia akrobatyki w Tyczynie dla dzieci od 7 lat, młodzieży i dorosłych. Małe grupy i doświadczeni trenerzy. Zapisz się na zajęcia próbne.',
    h1_title: 'Akrobatyka Tyczyn',
    hero_tagline: null,
    hero_content:
      '<p>Wtorkowe treningi akrobatyki w Tyczynie — grupy maksymalnie 20-osobowe dla dzieci od 7. roku życia, na profesjonalnym sprzęcie <strong>AirTrack</strong>. Zajęcia wzbogacone o tricking.</p>',
    main_content:
      '<p>Akrobatyka w Tyczynie to poprawa sylwetki i wad postawy, rozwój zdolności motorycznych, równowagi i orientacji w przestrzeni. Uczymy pracy indywidualnej i zespołowej, skupienia oraz dyscypliny.</p>',
    schedule_content: null,
    groups_info: [
      { name: 'Acro Tyczyn — grupy wg wieku', days: 'wt', hours: '15:30–18:30', age: 'od 7 lat', enrolling: true },
    ],
    faq: [
      {
        question: 'Kiedy odbywają się zajęcia w Tyczynie?',
        answer: 'We wtorki w godzinach 15:30–18:30 — grupy podzielone według wieku i poziomu.',
      },
      {
        question: 'Gdzie trenujemy?',
        answer: 'W Miejsko-Gminnym Ośrodku Kultury w Tyczynie, na profesjonalnych matach AirTrack.',
      },
      {
        question: 'Jak zapisać dziecko?',
        answer: 'Online przez system AIPAX (wymagane założenie konta). Pytania: trener Gabriel, tel. 728 559 101.',
      },
      {
        question: 'Jak wyglądają płatności?',
        answer: 'Do 10. dnia miesiąca za bieżący miesiąc — przelewem, gotówką u trenera albo w aplikacji AIPAX (dane do przelewu są w potwierdzeniu zapisu AIPAX). Po terminie obowiązuje pełna stawka, o 30 zł wyższa.',
      },
    ],
    // Formularz z oryginalnej strony /tyczyn/ (WordPress, system AIPAX v1) —
    // w widoku v2 kalendarz jest obecnie pusty; grafik poniżej wg starej strony.
    aipax_form_id: '8fa31a2e-ce36-4a75-ad0f-13df8492d1a3',
    is_published: true,
    created_at: '',
    updated_at: '',
    city_name: 'Tyczyn',
    city_locative: 'w Tyczynie',
    hero_image_url: '/images/miasta/tyczyn-hero.jpg',
    hall: {
      name: 'Miejsko-Gminny Ośrodek Kultury w Tyczynie',
      address: 'MGOK Tyczyn',
      city: 'Tyczyn',
      mapQuery: 'Miejsko-Gminny Ośrodek Kultury Tyczyn',
    },
    first_training: [
      { title: 'Strój sportowy i woda', desc: 'Nic więcej nie potrzeba na pierwszy trening.' },
      { title: 'Rozgrzewka z grupą', desc: 'Wprowadzenie pod okiem trenerów.' },
      { title: 'Bezpieczne podstawy', desc: 'Przewroty i lądowania na miękkich matach.' },
      { title: 'Dobór grupy wiekowej', desc: 'Trener przydzieli dziecko do właściwej grupy.' },
    ],
    benefits: ['sylwetka', 'motoryka', 'równowaga', 'skupienie', 'dyscyplina'],
    videos: [
      {
        url: `${WP_UPLOADS}/2024/07/rolka-akro-dzien-34-1.mp4`,
        poster: '/images/miasta/tyczyn-zajawka.webp',
        label: 'Rolka z treningów',
      },
    ],
  },
}
