import type { Event } from '@/lib/types/database'
// Numer trenera z jednego miejsca — cities.ts nie importuje letni.ts, więc
// cyklu nie ma. Wcześniej numer bywał wpisywany ręcznie i rozjeżdżał się
// przy zmianie (ostatnia: 722 248 546 → 728 559 101).
import { CLUB_CONTACT } from '@/lib/content/cities'

// Fallback treści strony /letni/ (Air Camp — obóz letni) na czas, gdy Supabase
// nie jest podłączony. Treść zaimportowana z projektu Claude Design
// ("Air Squad - Letni (Obóz).dc.html", projekt 23a11689-…) — ośrodek ZOOM
// Przygoda w Janowie Lubelskim. Edycja 2027: 24–31.07.2027, 8 dni. Renderowana przez
// dedykowany CampView (components/seo/camp-view.tsx), nie generyczny EventView.
// Filmy i część galerii linkują bezpośrednio do plików na airsquad.pl (WordPress,
// wciąż live) — przenieść do Supabase Storage przed wygaszeniem WordPressa.
// Po podłączeniu i zaseedowaniu bazy wiersz z DB ma priorytet. Patrz [[supabase-before-launch]].
export const LETNI_EVENT: Event = {
  id: 'fallback-letni',
  slug: 'letni',
  title: 'Air Camp 2027',
  // Bez sufiksu "| Air Squad" — dokleja go szablon title z app/layout.tsx
  // (ta sama konwencja co w lib/content/cities.ts; wiersze w DB też jej wymagają)
  meta_title: 'Air Camp 2027 — letni obóz sportowy dla dzieci i młodzieży',
  meta_description:
    'Air Camp 2027: akrobatyka, tricking, kajaki, longboardy, paintball. 24–31 lipca 2027, Janów Lubelski. Małe grupy, dwóch trenerów. Zarezerwuj turnus!',
  event_type: 'oboz',
  event_date: '2027-07-24',
  event_end_date: '2027-07-31',
  event_time: null,
  location: 'Janów Lubelski, Ośrodek ZOOM Przygoda',
  image_url: '/images/letni/hero.webp',
  editionBadge: '12. edycja · zapisy otwarte',
  heroLine1: 'Letni obóz, na który',
  heroLine2: 'czeka się cały rok.',
  heroSubtitle:
    '24–31 lipca 2027 · Janów Lubelski, Ośrodek ZOOM Przygoda. Akrobatyka, tricking, kajaki, longboardy, paintball i przyjaźnie na całe życie.',
  description:
    '<p>Air Camp to obóz sportowo-rekreacyjny prowadzony przez trenerów Air Squad. To nie jest siedzenie w stołówce — to sport i ruch, nowi przyjaciele, przygody i pewność siebie, którą dziecko przywozi do domu razem z pamiątkami.</p><p>To już dwunasta edycja obozu — organizujemy je nieprzerwanie od 2016 roku. Edycja 2027 odbędzie się w ośrodku ZOOM Przygoda w Janowie Lubelskim, tuż przy zbiorniku wodnym, a program dnia dopasowujemy do wieku i poziomu sprawności uczestników. Opiekę sprawuje 12-osobowy zespół trenerów — od akrobatyki i trickingu, przez judo i street workout, po showdance i fizjoterapię — pod kierownictwem Gabriela Myśliwca i Łukasza Pacochy. W cenie: zakwaterowanie w 8-osobowych domkach z pełnym węzłem sanitarnym, pełne wyżywienie, transport na miejsce i z powrotem, ubezpieczenie NNW, pamiątkowa koszulka oraz zdjęcia i filmiki z obozu.</p>',
  stats: [
    { value: '8', label: 'dni obozu' },
    { value: '20', label: 'kadra trenerów' },
    { value: '20+', label: 'aktywności' },
    { value: '12.', label: 'edycja Air Camp' },
  ],
  // chapterT = sekunda rozdziału filmu premierowego (premiere.chapters) dla
  // przycisku „Zobacz w filmie" na karcie; chapterT2 = drugi rozdział (chip ≥ md).
  activityCards: [
    { label: 'Akrobatyka i Tricking', desc: 'Salta, przerzuty i efektowne tricki — od podstaw do zaawansowania.', accent: 'var(--primary)', img: '/images/letni/akro-airmeeting.webp', chapterT: 82, chapterT2: 428 },
    { label: 'Longboardy', desc: 'Pierwsza jazda albo dopracowanie triku — deski do wypożyczenia.', accent: 'var(--blue-deep)', img: '/images/old-site/longboard.jpg', chapterT: 329 },
    { label: 'SUP / Kajaki', desc: 'Wolność na wodzie pod okiem instruktorów WOPR.', accent: 'var(--accent)', img: '/images/old-site/aircamp-wodny.webp', chapterT: 273 },
    { label: 'Taniec i Showdance', desc: 'Nowoczesne choreografie w stylu commercial.', accent: 'var(--pink)', img: '/images/letni/taniec-airmeeting.webp', chapterT: 398 },
    { label: 'Paintball', desc: 'Adrenalina gwarantowana — sprzęt i amunicja zapewnione.', accent: 'var(--amber)', img: '/images/letni/galeria-paintball.jpg', chapterT: 169 },
    { label: 'Terenówki', desc: 'Off-road po bagiennym terenie — ekscytująco i bezpiecznie.', accent: 'var(--violet-soft)', img: '/images/old-site/dorosli-ekipa.jpg', chapterT: 515 },
    { label: 'Gry terenowe', desc: 'Marsz na orientację, biegi przeszkodowe, integracja.', accent: 'var(--amber)', img: '/images/old-site/mlodziez-oboz.webp', chapterT: 654, chapterT2: 608 },
    { label: 'Plaża i ogniska', desc: 'Skimboard za dnia, karaoke i ognisko wieczorem.', accent: 'var(--blue-deep)', img: '/images/letni/hero.webp', chapterT: 141, chapterT2: 273 },
  ],
  videos: [
    { url: 'https://airsquad.pl/wp-content/uploads/2025/03/aircamp25zapowiedzig.mp4' },
    { url: 'https://airsquad.pl/wp-content/uploads/2025/03/rolka-wpadanie-do-wody-3.mp4' },
    { url: 'https://airsquad.pl/wp-content/uploads/2024/02/VID_375100831_130120_230.mp4' },
    { url: 'https://airsquad.pl/wp-content/uploads/2025/12/reels-tor-przeszkod-dzien-3.mp4' },
  ],
  youtubeId: '-P1J3YntBpY',
  // Pełny film z Air Camp 2026 (premiera 17.10.2026). Rozdziały 1:1 z opisu
  // filmu na YouTube — jeśli klient je tam zmieni, zsynchronizuj tę listę.
  premiere: {
    youtubeId: 'sua-i7vdkZs',
    // Miniatura filmu z YouTube przeniesiona na nasz serwer (warianty WebP).
    poster: '/images/letni/film-premiera.jpg',
    title: 'Air Camp 2026 — film z obozu',
    date: '2026-10-17',
    durationSec: 780,
    chapters: [
      { t: 0, label: 'Zbiórka i wyjazd' },
      { t: 23, label: 'Przyjazd na ośrodek' },
      { t: 29, label: 'Zabawa zapoznawcza' },
      { t: 82, label: 'Pierwszy trening' },
      { t: 141, label: 'Przeprowadzka i ognisko' },
      { t: 169, label: 'Archery, paintball, park linowy' },
      { t: 176, label: 'Zajęcia kreatywne' },
      { t: 273, label: 'Plaża, kajaki, SUP' },
      { t: 329, label: 'Longboardy' },
      { t: 398, label: 'Wieczorny pokaz' },
      { t: 428, label: 'Trening w plenerze' },
      { t: 515, label: 'Wyprawa w błoto' },
      { t: 566, label: 'Koszulki obozowe' },
      { t: 608, label: 'Bitwa na balony' },
      { t: 654, label: 'Nocne podchody' },
      { t: 712, label: 'Co mówią uczestnicy' },
      { t: 756, label: 'Podsumowanie' },
    ],
    // Klatki taśmy. `img` to na razie zdjęcia z poprzednich edycji (jedyne
    // prawdziwe kadry obozowe w repo; bg-*.webp to stocki — nie używać).
    // Docelowo: stopklatki z filmu w sekundach rozdziałów → public/images/letni/film/.
    highlights: [
      { t: 0, tag: 'Rozdziały 1–2', title: 'Zbiórka i wyjazd', short: 'Autokar z Rzeszowa, plecaki i pierwsze miny — tak zaczyna się obóz.', copy: 'Autokar z Rzeszowa, plecaki i pierwsze miny — tak zaczyna się obóz. Pierwsze pół minuty filmu to droga i przyjazd na ośrodek.', img: '/images/old-site/dorosli-ekipa.jpg' },
      { t: 29, tag: 'Rozdział 3', title: 'Zabawa zapoznawcza', short: 'Nikt nie zostaje sam pierwszego dnia — zabawa zapoznawcza łamie lody.', copy: 'Nikt nie zostaje sam pierwszego dnia. Zabawa zapoznawcza łamie lody, zanim ktokolwiek zdąży zatęsknić za domem — zobacz, jak szybko z obcych imion robi się ekipa.', img: '/images/ig/post-04.jpg' },
      { t: 82, tag: 'Rozdziały 4 i 11', title: 'Akrobatyka i tricking', short: 'Salta, przerzuty i tricki pod okiem trenerów — grupy według wieku i poziomu.', copy: 'Salta, przerzuty i tricki pod okiem trenerów Air Squad — najpierw pierwszy trening, potem zajęcia w plenerze (od 07:08). Grupy dobieramy według wieku i poziomu.', img: '/images/old-site/dzieci-airtrack.webp' },
      { t: 141, tag: 'Rozdział 5', title: 'Domki i ognisko', short: 'Przeprowadzka do domków i ognisko na dobry początek obozu.', copy: 'Przeprowadzka do domków i ognisko na dobry początek. Zobacz, gdzie dziecko będzie spać i jak wygląda obozowy wieczór przy ogniu.', img: '/images/letni/hero.webp' },
      { t: 169, tag: 'Rozdział 6', title: 'Paintball, łuki, park linowy', short: 'Trzy atrakcje w jednym: łuki, paintball i park linowy.', copy: 'Trzy atrakcje w jednym rozdziale: strzelanie z łuku, paintball i park linowy. Tu „nie dam rady" zwykle kończy się na „jeszcze raz!".', img: '/images/letni/galeria-paintball.jpg' },
      { t: 176, tag: 'Rozdział 7', title: 'Zajęcia kreatywne', short: 'Spokojniejsza część dnia, w której pracują ręce i wyobraźnia.', copy: 'Obóz to nie tylko sport. Między treningami jest czas na zajęcia kreatywne — spokojniejsza część dnia, w której pracują ręce i wyobraźnia.', img: '/images/letni/galeria-akro.jpg' },
      { t: 273, tag: 'Rozdział 8', title: 'Plaża, kajaki, SUP', short: 'Kajaki, SUP i plaża tuż przy ośrodku — nad wodą czuwają instruktorzy WOPR.', copy: 'Kajaki, deski SUP i plaża na wyciągnięcie ręki. Nad bezpieczeństwem czuwają instruktorzy WOPR — nie trzeba umieć pływać, żeby ruszyć na wodę.', img: '/images/letni/galeria-kajaki.jpg' },
      { t: 329, tag: 'Rozdział 9', title: 'Longboardy', short: 'Deski do wypożyczenia na miejscu — nauka od pierwszego odepchnięcia.', copy: 'Pierwsza jazda albo dopracowanie triku — deski są do wypożyczenia na miejscu. Zobacz, jak wygląda nauka od pierwszego odepchnięcia.', img: '/images/old-site/longboard.jpg' },
      { t: 398, tag: 'Rozdział 10', title: 'Wieczorny pokaz', short: 'Trening zamienia się w występ przed całym obozem.', copy: 'Moment, w którym trening zamienia się w występ przed całym obozem. Tu rodzi się pewność siebie, którą dziecko przywozi do domu razem z pamiątkami.', img: '/images/old-site/dzieci-airtrack.webp' },
      { t: 515, tag: 'Rozdział 12', title: 'Wyprawa w błoto', short: 'Błoto, śmiech i brud po uszy — to dzieci pamiętają najdłużej.', copy: 'Ten rozdział tłumaczy, po co pakować ubrania na zmianę. Błoto, śmiech i brud po uszy — czyli to, co dzieci zapamiętują z wakacji najdłużej.', img: '/images/letni/hero.webp' },
      { t: 566, tag: 'Rozdział 13', title: 'Koszulki obozowe', short: 'Pamiątkowa koszulka w cenie obozu zamienia grupę w drużynę.', copy: 'Pamiątkowa koszulka Air Camp jest w cenie obozu. Zobacz, jak jedna koszulka zamienia grupę dzieciaków w drużynę.', img: '/images/old-site/mlodziez-oboz.webp' },
      { t: 608, tag: 'Rozdziały 14–15', title: 'Balony i nocne podchody', short: 'Bitwa na balony, a po zmroku nocne podchody.', copy: 'Bitwa na balony, a po zmroku nocne podchody (od 10:54) — dwie gry terenowe, o których dzieci opowiadają jeszcze w autokarze do domu.', img: '/images/letni/galeria-paintball.jpg' },
      { t: 712, tag: 'Rozdział 16', title: 'Co mówią uczestnicy', short: 'Od 11:52 głos mają sami uczestnicy — posłuchaj, co mówią o obozie.', copy: 'Nie wierz nam na słowo — od 11:52 głos mają sami uczestnicy. To najkrótsza odpowiedź na pytanie „czy mu się spodoba?".', img: '/images/old-site/dorosli-ekipa.jpg' },
    ],
    testimonialsT: 712,
  },
  // Cena premierowa: dwa tygodnie od premiery filmu (17.10), do końca października.
  promo: { until: '2026-10-31', label: 'Cena premierowa do 31.10', code: 'CAMP27' },
  program: [],
  pricing: [
    {
      badge: 'Dla klubowiczów',
      dates: '24.07 – 31.07 2027',
      price: '2 600',
      promoPrice: '2 500',
      accent: 'cyan',
      features: [
        'Cena obowiązuje członków klubu',
        'Codzienne zajęcia z akrobatyki',
        'Warsztaty i zajęcia podzielone na stopień zaawansowania',
      ],
    },
    {
      badge: 'Acro Open',
      dates: '24.07 – 31.07 2027',
      price: '2 800',
      promoPrice: '2 700',
      accent: 'primary',
      features: [
        'Cena dla osób spoza klubu Air Squad',
        'Wszystkie atrakcje i opieka w cenie obozu',
        'Zajęcia z akrobatyki zależnie od poziomu uczestnika',
      ],
    },
  ],
  includes: null,
  form_url: null,
  // Formularz zapisów Air Camp 2027 (AIPAX, tryb launcher) — od 2026-10-19.
  aipaxFormId: '7a2bc6fc-3c8f-43b1-a472-53de24925acc',
  faq: [
    { question: 'Od jakiego wieku dziecko może jechać na Air Camp?', answer: 'Obóz jest dla dzieci i młodzieży od 8 do 16 lat. Grupy dobierane są wg wieku i poziomu sprawności.' },
    { question: 'Co jest wliczone w cenę?', answer: 'Nocleg, pełne wyżywienie, opieka trenerów 24h, sprzęt do wszystkich aktywności, transport na atrakcje oraz koszulka i pamiątki obozowe.', chapterT: 566, chapterLabel: 'Koszulki obozowe' },
    { question: 'Czy trzeba umieć pływać albo jeździć na longboardzie?', answer: 'Nie — wszystkie zajęcia zaczynają się od podstaw. Instruktorzy WOPR nadzorują aktywności wodne niezależnie od poziomu umiejętności.', chapterT: 273, chapterLabel: 'Plaża, kajaki, SUP' },
    { question: 'Jak wygląda transport na obóz?', answer: 'Organizujemy zbiórkę i transport autokarowy z Rzeszowa — szczegóły otrzymasz w potwierdzeniu zapisu.', chapterT: 0, chapterLabel: 'Zobacz zbiórkę i wyjazd' },
    { question: 'Jak wygląda dzień na Air Campie?', answer: 'Najlepiej zobaczyć: film z Air Camp 2026 pokazuje cały obóz od zbiórki po podsumowanie w 13 minut — trening, woda, longboardy, gry terenowe i wieczory przy ognisku.', chapterT: 0, chapterLabel: 'Obejrzyj film' },
  ],
  gallery: [
    { url: '/images/letni/galeria-akro.jpg', caption: '// akrobatyka na plaży' },
    { url: '/images/letni/galeria-kajaki.jpg', caption: '// kajaki i SUP na jeziorze' },
    { url: '/images/letni/galeria-paintball.jpg', caption: '// paintball w lesie' },
    { url: '/images/old-site/dzieci-airtrack.webp' },
    { url: '/images/old-site/tricking.jpg' },
    { url: '/images/old-site/tumbling.webp' },
    { url: '/images/old-site/dorosli-ekipa.jpg' },
    { url: '/images/old-site/mlodziez-oboz.webp' },
    { url: '/images/old-site/hala-airspace.webp' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/f87b4285-28ae-45d3-8e4d-24c9c0457539.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/f83f19a4-9701-4425-bbef-b593dcc0b91c.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/f78ca1e4-2d35-42a5-957b-cf11b0d46d71.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/f11df621-5cb3-48a4-bc17-a9882e03a5fd.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/e9e68528-1541-43a3-af8b-f39c8ff0d62f.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/e1459793-8899-481a-ae59-e2a6db94169a.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/df806088-7151-4648-86bc-cb8872358a9b.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/d776cd51-0bae-4ce5-a238-ef7d132bf83c.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/d71f5f44-9fe4-4fb3-bd50-914131939ad9.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/d17128e1-ec4b-4f51-8ea6-2fa38b79b3e7.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/cfd79c5a-0b72-4a8e-9403-113b1a831c38.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/cfbede5c-2b05-403d-a584-8f6bd457370d.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/cda053ab-fdf2-46fd-8939-17e62f446fd4.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/cbe76872-0b95-474e-a28b-a0fd7da99ff5.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/cb5a3e55-eae3-4947-834d-3fcff62e69e5.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/c77f1a2c-4373-4c65-88bb-464a6c6a7f2c.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/c48aded3-4c60-46c8-961c-a838c96706e0.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/c061055a-043b-44df-bbef-40cffb4e721e.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/b93ba08d-4b6a-4915-ad4c-e58ddee52d42.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/b82eba2e-ae75-4c3b-b92f-9db7ec524bf4.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/b258aa84-0fa7-4271-a90d-f6b8895a6a18.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/b01449f0-6a3f-4000-9ac0-8498c68e73f5.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/a67735ea-f943-4677-a8ff-2731dafc856d.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/a2db1363-acb3-472e-ac70-bf4bc8b3ce50.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/a25fd8f4-e44d-4783-bd2c-6ec2625f1d5a.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/a215198a-6c1c-4a1f-9c9d-422eb151371c.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/8fb081e7-c89f-4c11-92d5-500e2f2dfc8c.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/8ed2ee61-d886-439a-a1bd-f09aa74c416b.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/83e9c04d-b6db-44d3-bdc7-6d7c9f95331d.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/6fa37cfd-bed8-49fc-bb18-06df12891d32.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/67fad3fa-82d9-49a3-ab17-b258c2849142.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/5f18f1e4-4ae9-47bc-85f8-9713d875639a.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/5cddc16d-fcc2-4785-963a-8529ceb3f6ef.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/58c23da1-fd26-4458-913e-caa2b1e5f2e8.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/508bf8e2-3be3-4dcc-85b3-fe5f48dd22e7.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/501eca49-fff2-4ddb-a522-98a8e9ea78ef.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/4f438eb0-7dcf-4b6c-812f-12ef7aedd1c6.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/482249de-4c8c-4d6c-8a93-f7bcfc1e4ed1.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/43a2d3a5-33be-4cd6-871f-8796f337ab2d.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/3bea93cd-ae9b-492e-b3bf-d734debacdbd.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/29d6c59f-3cbe-4faa-bfa2-b4461bb6fdc6.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/26e3923f-d25f-4d28-874a-7885af9a026c.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/249b5429-1975-4f70-97c2-c83581f7d21c.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/1f219eab-5d2e-42ff-bffc-d1024906ce9a.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/1dfe504e-d303-4d40-bc30-4c6fc65b122e.jpg' },
    { url: 'https://airsquad.pl/wp-content/uploads/2026/01/1d4ad34c-c654-4e6e-9379-29459f43b822.jpg' },
  ],
  is_active: true,
  is_published: true,
  created_at: '',
  updated_at: '',
}

// Fallback treści /airmeeting/. Po podłączeniu i zaseedowaniu bazy wiersz
// z DB ma priorytet.
//
// GRAVITYJAM_EVENT usunięty 2026-10-12 (decyzja klubu). Sam adres
// /gravityjam/ ŻYJE DALEJ jako 301 na /wydarzenia/ — jest w kontrakcie
// chronionych URL-i (docs/03-mapa-url.md) i w starej sitemapie Yoasta,
// więc zwykłe skasowanie dałoby 404 na adresie z historią w Google.
// Reguła: lib/content/legacy-redirects.json.
export const AIRMEETING_EVENT: Event = {
  id: 'fallback-airmeeting',
  slug: 'airmeeting',
  // Treść odtworzona 2026-10-12 z oryginalnego wpisu Elementora w zrzucie bazy
  // starego WordPressa (airsquad-archiwum/stara-strona-wordpress-baza-danych.zip,
  // dup-database → wp_postmeta, _elementor_data). Wcześniej strona miała 46 słów
  // wobec 269 na starej wersji — audyt nazywał to jedyną realną regresją SEO na
  // chronionym adresie (docs/zamiana_strony.md 7.6).
  //
  // Tytuł CELOWO bez rocznika: /airmeeting/ to adres stały, obsługujący każdą
  // edycję. Rocznik w tytule starzeje się wraz ze stroną — edycja 2026 odbyła
  // się 18 kwietnia, więc „Air Meeting 2026" jako H1 sugerowałoby wydarzenie,
  // którego już nie ma.
  title: 'Air Meeting',
  // Bez „Air Squad" na końcu — szablon dokleja sufiks „| Air Squad" sam
  // (app/layout.tsx, title.template), inaczej wychodzi „…Air Squad | Air Squad".
  meta_title: 'Air Meeting — klubowy zlot akrobatyczny',
  meta_description:
    'Air Meeting — doroczny zlot klubu Air Squad: wspólne warsztaty akrobatyki, tumblingu, trickingu i szarf, wewnętrzne zawody, medale i integracja wszystkich sekcji.',
  event_type: 'airmeeting',
  // Data minionej edycji, nie nadchodzącej. Widok podpisuje ją neutralnie
  // („Data"), a pierwsze zdanie opisu mówi wprost, że edycja już się odbyła —
  // dzięki temu dane strukturalne Event mają poprawny startDate, a czytelnik
  // nie bierze archiwum za zaproszenie (wymóg checklisty publikacji:
  // „archiwalne wydarzenia jasno oznaczone").
  // Strona /airmeeting ma własny, stylizowany route (app/airmeeting/page.tsx);
  // ten obiekt zasila już tylko listę /wydarzenia i sitemapę. Data pusta, bo
  // edycja 2027 jest w przygotowaniu — szczegóły podajemy na stronie, nie tutaj.
  event_date: null,
  event_time: null,
  location: null,
  tagline: 'spotkanie, zawody, wspólne emocje.',
  image_url: null,
  description:
    '<p><strong>Edycja 2027 jest w przygotowaniu</strong> — termin, miejsce i szczegóły dojazdu podamy wkrótce u trenerów i na stronie Air Meeting.</p>' +
    '<p>Air Meeting to niezapomniane, przepełnione pozytywną energią spotkanie dla członków klubu. W programie wspólny trening, na którym poznajesz osoby z innych sekcji trenujących z nami, gry i zabawy integracyjne, wewnętrzne zawody oraz posiłek dla każdego uczestnika. Każdy dostaje pamiątkowy medal, a oprócz koszulki — AIR MEETINGOWE gadżety niespodzianki.</p>' +
    '<h2>Dla kogo jest Air Meeting</h2>' +
    '<p>Wydarzenie jest skierowane do osób trenujących w klubie. <strong>Grupy naborowe zapraszamy na kolejną edycję za rok</strong> — pierwszy sezon to czas na oswojenie się z treningami.</p>' +
    '<p>Udział w wydarzeniu nie jest jednoznaczny z udziałem w zawodach. Osoby chętne zgłaszają się do swojego trenera.</p>' +
    '<h2>Dojazd</h2>' +
    `<p>Z Jasła i Dębicy organizujemy wspólny dojazd autobusem z trenerami. Szczegóły u trenerów prowadzących albo pod numerem <a href="tel:${CLUB_CONTACT.phoneSchema}">${CLUB_CONTACT.phone}</a>.</p>`,
  // Plan 1:1 z oryginalnej strony (blok „PLAN WYDARZENIA").
  program: [
    { time: '9:00', title: 'Rozpoczęcie wydarzenia', description: 'Rejestracja uczestników.' },
    { time: '9:30', title: 'Wspólna rozgrzewka' },
    { time: '10:00', title: 'Warsztaty — blok I', description: 'Akrobatyka / tumbling / szarfy / tricking.' },
    { time: '11:00', title: 'Warsztaty — blok II', description: 'Akrobatyka / tumbling / szarfy / tricking.' },
    { time: '12:30', title: 'Przerwa obiadowa', description: 'Animacje i konkursy.' },
    { time: '14:30', title: 'Rozpoczęcie zawodów' },
    { time: '17:00', title: 'Wolny trening', description: 'Konkursy.' },
    { time: '17:30', title: 'Dekoracja' },
    { time: '18:00', title: 'Zakończenie wydarzenia' },
  ],
  pricing: [],
  includes:
    '<p>Udział w warsztatach, wewnętrzne zawody, posiłek, pamiątkowy medal, koszulka AIR MEETING oraz gadżety niespodzianki.</p>' +
    '<p><strong>Płatność</strong> u trenera prowadzącego, najpóźniej trzy dni przed wydarzeniem.</p>' +
    '<p><strong>Rozmiary koszulek:</strong> 7–8 (128–134 cm), 9–11 (134–140 cm), 12–14 (146–152 cm), XS, S, M.</p>',
  form_url: null,
  stats: [],
  attractions: [
    {
      title: 'Warsztaty w sześciu dyscyplinach',
      desc: 'Tumbling, akrobatyka, tricking, taniec, szarfy i longboardy. Uczestnicy sami wybierają, w czym biorą udział.',
    },
    {
      title: 'Wewnętrzne zawody',
      desc: 'Rywalizacja w gronie klubowiczów, zakończona dekoracją. Udział dobrowolny — zgłoszenia u trenera.',
    },
    {
      title: 'Integracja wszystkich sekcji',
      desc: 'Wspólna rozgrzewka, gry i konkursy. Okazja, żeby poznać osoby trenujące w pozostałych miastach.',
    },
  ],
  gallery: [],
  is_active: true,
  is_published: true,
  created_at: '',
  updated_at: '',
}


export const FALLBACK_EVENTS: Record<string, Event> = {
  letni: LETNI_EVENT,
  airmeeting: AIRMEETING_EVENT,
}
