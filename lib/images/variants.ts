// Warianty rozmiarowe zdjęć generowane przez scripts/make-image-variants.mjs
// (<nazwa>-w<szerokość>.webp obok oryginału). Strona ma images.unoptimized
// (wymuszone przez output: 'export'), więc srcset trzeba podać ręcznie — ta mapa
// pozwala komponentom (CoverImage, galeria, film) dobrać go po samym `src`,
// bez przepisywania adresów w treściach (lib/content/*.ts).
//
// Trzymaj w zgodzie z ZADANIA_PLIKI w skrypcie: wpis bez wygenerowanych plików
// dałby 404 na wariantach.
const VARIANTS: Record<string, number[]> = {
  '/images/old-site/longboard.jpg': [480, 960],
  '/images/old-site/dorosli-ekipa.jpg': [480, 960],
  '/images/old-site/aircamp-wodny.webp': [480, 960],
  '/images/old-site/mlodziez-oboz.webp': [480, 960],
  '/images/letni/galeria-paintball.jpg': [480, 960],
  '/images/letni/galeria-akro.jpg': [480, 960],
  '/images/letni/galeria-kajaki.jpg': [480, 960],
  '/images/letni/akro-airmeeting.webp': [480],
  '/images/letni/taniec-airmeeting.webp': [480],
  '/images/letni/hero.webp': [800, 1280],
  '/images/letni/film-premiera.jpg': [640, 960],
  '/images/akrobatyka/hero-salto.webp': [800, 1280],
  '/images/airnocka/film.jpg': [640, 960, 1280],
  // Wygenerowane wcześniej dla hero strony głównej.
  '/images/old-site/dzieci-airtrack.webp': [400, 800],
  '/images/old-site/hala-airspace.webp': [280, 560],
}

// Szerokość oryginału — ostatni, największy kandydat w srcset, gdy wariant
// nie pokrywa ekranu o dużej gęstości.
// Dzięki temu zdjęcie użyte jako hero na całą szerokość (np. longboard.jpg na
// /longboard/) na dużym ekranie dalej dostaje oryginał — bez utraty ostrości.
const ORIGINAL_WIDTH: Record<string, number> = {
  '/images/letni/akro-airmeeting.webp': 960,
  '/images/letni/taniec-airmeeting.webp': 960,
  '/images/old-site/longboard.jpg': 1600,
  '/images/old-site/dorosli-ekipa.jpg': 1600,
  '/images/old-site/aircamp-wodny.webp': 1600,
  '/images/old-site/mlodziez-oboz.webp': 1600,
  '/images/letni/galeria-paintball.jpg': 1600,
  '/images/letni/galeria-akro.jpg': 1600,
  '/images/letni/galeria-kajaki.jpg': 1600,
  '/images/letni/hero.webp': 1600,
  '/images/letni/film-premiera.jpg': 1280,
  '/images/akrobatyka/hero-salto.webp': 1600,
  '/images/old-site/dzieci-airtrack.webp': 1600,
  '/images/old-site/hala-airspace.webp': 1600,
}

function variantPath(src: string, width: number): string {
  return src.replace(/\.(jpe?g|webp|png)$/i, `-w${width}.webp`)
}

/** `srcset` dla zdjęcia z wariantami albo undefined, gdy ich nie ma. */
export function variantSrcSet(src: string): string | undefined {
  const widths = VARIANTS[src]
  if (!widths) return undefined
  const parts = widths.map((w) => `${variantPath(src, w)} ${w}w`)
  const original = ORIGINAL_WIDTH[src]
  if (original) parts.push(`${src} ${original}w`)
  return parts.join(', ')
}

/** Najmniejszy wariant jako `src` (zapas dla przeglądarek bez srcset). */
export function variantSrc(src: string): string {
  const widths = VARIANTS[src]
  return widths ? variantPath(src, widths[0]) : src
}

// Wymiary oryginałów — atrybuty width/height dla <img> bez stałego pudełka
// (galeria), żeby przeglądarka zarezerwowała miejsce przed pobraniem (CLS).
const SIZES: Record<string, [number, number]> = {
  '/images/letni/galeria-akro.jpg': [1600, 1200],
  '/images/letni/galeria-kajaki.jpg': [1600, 902],
  '/images/letni/galeria-paintball.jpg': [1600, 1067],
  '/images/old-site/dzieci-airtrack.webp': [1600, 1200],
  '/images/old-site/tricking.jpg': [1600, 1200],
  '/images/old-site/tumbling.webp': [1600, 1066],
  '/images/old-site/dorosli-ekipa.jpg': [1600, 1067],
  '/images/old-site/mlodziez-oboz.webp': [1600, 1067],
  '/images/old-site/hala-airspace.webp': [1600, 1066],
}

/** Atrybuty <img> (src, srcSet, width, height) dla znanego zdjęcia. */
export function imageAttrs(src: string) {
  const size = SIZES[src]
  return {
    src: variantSrcSet(src) ? variantSrc(src) : src,
    srcSet: variantSrcSet(src),
    width: size?.[0],
    height: size?.[1],
  }
}
