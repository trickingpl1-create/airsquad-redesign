#!/usr/bin/env node
// Warianty rozmiarowe zdjęć kadry. Strona ma `images.unoptimized: true`
// (wymuszone przez `output: 'export'`), więc next/image NIE generuje srcset —
// każdy <img> pobiera dokładnie ten plik, który wskazuje `src`. Bez tego skryptu
// telefon ściągałby hero 1600 px i portret 768×1365 do awatara 64 px.
//
// Uruchomienie: `node scripts/make-image-variants.mjs` (idempotentne — pomija
// pliki, które już istnieją i są nowsze od źródła). sharp jest już w node_modules
// jako zależność Next.js, więc nic nie trzeba instalować.
//
// Konwencja nazw: <nazwa>-w<szerokość>.webp obok oryginału (litera „w", bo
// samo „-1600" kolidowało z rokiem w nazwach typu kadra-air-meeting-2025.jpg
// i skrypt brał oryginał za gotowy wariant). Oryginał .jpg zostaje nietknięty
// jako źródło; kod strony odwołuje się wyłącznie do wariantów
// (lib/content/team-photos.ts, lib/content/team.ts).
//
// FORMAT: WebP (było JPEG). Przy tej samej jakości wizualnej warianty schodzą
// o kolejne 20–30%, a generujemy je wprost z oryginału, więc nie ma mowy
// o nakładaniu straty na stratę — inaczej niż przy konwersji gotowego JPEG-a.
// Jakość dobrana pomiarem wobec starych wariantów JPEG q74 (ten sam oryginał,
// ta sama szerokość): portrety przy q80 są o 20–30% mniejsze, ale zdjęcia
// grupowe kadry przy q80 PUCHNĄ o 13–14% — skale jakości obu formatów nie są
// wymienne. q72 trzyma dla nich −12…−38%. Stare warianty .jpg zostają
// osierocone do ręcznego usunięcia.
import { readdirSync, statSync, existsSync } from 'node:fs'
import { join, basename, extname, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

// fileURLToPath, nie `.pathname`: ścieżka workspace ma „TWÓRCZOŚĆ" i spację,
// a `.pathname` zostawia je zakodowane procentowo (TWO%CC%81…) — ENOENT.
const ROOT = fileURLToPath(new URL('../public/images/', import.meta.url))

// Pojedyncze pliki, które nie pasują do schematu „katalog × szerokości".
const ZADANIA_PLIKI = [
  // Logo w nagłówku i stopce leci na KAŻDEJ podstronie, a plik 592×355 (51 kB)
  // jest wyświetlany na wysokości 42 px (nagłówek), 64 px (stopka), 72 px (404)
  // i 90 px (hero strony głównej). 400 px pokrywa największe z tych użyć przy
  // gęstości 2,7× i waży 30 kB — 21 kB mniej na każdej odsłonie.
  // alphaQuality 100: logo jest na przezroczystym tle, a brzegi poświaty
  // rozsypują się przy kompresji kanału alfa.
  { file: 'airsquad-logo.webp', widths: [400], quality: 88, alpha: 100 },
  // Dekoracje kafelków w hero strony głównej, wyświetlane na 30–35% krycia.
  // Oryginały (1600×1020, 1136×1066, 800×754) szły w pierwszym ekranie, a kafelek
  // ma 245–600 px szerokości — Lighthouse liczył ~315 kB nadmiaru. Źródłem jest
  // gotowy WebP, więc to druga kompresja, ale przy tym kryciu niewidoczna.
  { file: 'old-site/dzieci-airtrack.webp', widths: [400, 800], quality: 72 },
  { file: 'old-site/hala-airspace.webp', widths: [280, 560], quality: 72 },
  { file: 'hero/instagram.webp', widths: [240, 480], quality: 72 },
  // /letni/ (i te same zdjęcia na głównej): kafelki atrakcji ~350 px, karty
  // rozdziałów filmu ≤440 px, galeria ≤1/3 kontenera. Oryginały 1600 px po
  // 190–320 kB — Lighthouse liczył ~1,9 MB nadmiaru na jednej odsłonie.
  // Mapa wariantów dla komponentów: lib/images/variants.ts (trzymać w zgodzie).
  { file: 'old-site/longboard.jpg', widths: [480, 960], quality: 72 },
  { file: 'old-site/dorosli-ekipa.jpg', widths: [480, 960], quality: 72 },
  { file: 'old-site/aircamp-wodny.webp', widths: [480, 960], quality: 72 },
  { file: 'old-site/mlodziez-oboz.webp', widths: [480, 960], quality: 72 },
  { file: 'letni/galeria-paintball.jpg', widths: [480, 960], quality: 72 },
  { file: 'letni/galeria-akro.jpg', widths: [480, 960], quality: 72 },
  { file: 'letni/galeria-kajaki.jpg', widths: [480, 960], quality: 72 },
  { file: 'letni/akro-airmeeting.webp', widths: [480], quality: 72 },
  { file: 'letni/taniec-airmeeting.webp', widths: [480], quality: 72 },
  // Tło hero /letni/ na całą szerokość, pod gradientem.
  { file: 'letni/hero.webp', widths: [800, 1280], quality: 70 },
  // Kadr filmu premierowego zamiast maxresdefault.jpg z i.ytimg.com (449 kB,
  // wyświetlany na ~360 px). Źródło: miniatura filmu sua-i7vdkZs z YouTube.
  { file: 'letni/film-premiera.jpg', widths: [640, 960], quality: 62 },
  // Hero /akrobatyka/ (CoverImage priority). Pobierało się też na KAŻDEJ
  // podstronie: link „akrobatyka” w stopce wstępnie renderuje stronę docelową
  // (prefetch Next), a z nią to zdjęcie — 162 kB przy dojściu do stopki.
  { file: 'akrobatyka/hero-salto.webp', widths: [800, 1280], quality: 70 },
  // Kadr filmu na /airnocka/ (YouTubeFacade, do 1150 px szerokości na
  // desktopie). Miniatura hqdefault.jpg z i.ytimg.com ma 480 px — była rozmyta.
  // Źródło: maxresdefault filmu HDsJ4MABaCk.
  { file: 'airnocka/film.jpg', widths: [640, 960, 1280], quality: 62 },
]

const ZADANIA = [
  // Zdjęcia grupowe w hero /trenerzy/: 900 px na telefony, 1600 px na desktop.
  // Jakość 74 progressive/mozjpeg: oryginały 437–729 kB spadają do ~40–55%.
  { dir: 'kadra', widths: [900, 1600], quality: 72 },
  // Portrety: 192 px do awatarów 64 px (DPR 3), 480 px do kart 3:4 (~240 px
  // szerokości w siatce 4-kolumnowej na 1280, DPR 2).
  { dir: 'trenerzy', widths: [192, 480], quality: 80 },
]

const jestWariantem = (name) => /-w\d{3,4}\.(jpe?g|webp)$/i.test(name)

let zrobione = 0
let pominiete = 0

for (const { dir, widths, quality } of ZADANIA) {
  const katalog = join(ROOT, dir)
  const zrodla = readdirSync(katalog).filter(
    (f) => /\.jpe?g$/i.test(f) && !jestWariantem(f),
  )
  for (const plik of zrodla) {
    const src = join(katalog, plik)
    const baza = basename(plik, extname(plik))
    for (const w of widths) {
      const out = join(katalog, `${baza}-w${w}.webp`)
      if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) {
        pominiete++
        continue
      }
      await sharp(src)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality, effort: 6, smartSubsample: true })
        .toFile(out)
      zrobione++
    }
  }
}

for (const { file, widths, quality, alpha } of ZADANIA_PLIKI) {
  const src = join(ROOT, file)
  if (!existsSync(src)) continue
  const baza = basename(file, extname(file))
  for (const w of widths) {
    // dirname(file): wariant obok źródła, także dla plików w podkatalogach.
    const out = join(ROOT, dirname(file), `${baza}-w${w}.webp`)
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) {
      pominiete++
      continue
    }
    await sharp(src)
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality, effort: 6, alphaQuality: alpha ?? 100 })
      .toFile(out)
    zrobione++
  }
}

// Poświaty WYPALONE w plikach zamiast CSS `filter: drop-shadow(...)`.
// Oba loga leżą nad grającymi filmami (hero, pas Air Camp), więc filtr liczył
// się co klatkę. Lighthouse (telefon, mediana z 3, 2026-12-18): logo Air Squad
// z filtrem TBT 1630 ms vs 866 ms bez; logo Air Camp ~2075 ms vs ~1277 ms. Tu
// ten sam efekt powstaje raz, przy generowaniu pliku.
// Plik dostaje przezroczysty margines PAD z każdej strony; komponent wysuwa
// obraz o ten margines, więc samo logo ma dalej ten sam rozmiar i miejsce.
// SIGMA ≈ promień drop-shadow / 2, przeliczony na piksele źródła.
// PAD i wymiary źródeł muszą zgadzać się z komponentami (podane przy zadaniach).
async function wypalPoswiate({ file, out, pad, sigma, rgb, alpha, widths }) {
  const src = join(ROOT, file)
  const outy = widths.map((w) => join(ROOT, `${out}-w${w}.webp`))
  if (outy.every((o) => existsSync(o) && statSync(o).mtimeMs >= statSync(src).mtimeMs)) {
    pominiete += outy.length
    return
  }
  const padded = await sharp(src)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer()
  const meta = await sharp(padded).metadata()
  // Sylwetka z kanału alfa → krycie poświaty → rozmycie.
  const alfaPoswiaty = await sharp(padded).extractChannel(3).linear(alpha, 0).blur(sigma).toBuffer()
  const poswiata = await sharp({
    create: { width: meta.width, height: meta.height, channels: 3, background: rgb },
  })
    .joinChannel(alfaPoswiaty)
    .png()
    .toBuffer()
  const zPoswiata = await sharp(poswiata).composite([{ input: padded }]).png().toBuffer()
  for (const [i, w] of widths.entries()) {
    await sharp(zPoswiata).resize({ width: w }).webp({ quality: 88, effort: 6, alphaQuality: 90 }).toFile(outy[i])
    zrobione++
  }
}

// components/logo-image.tsx — oryginał 592×355; drop-shadow 24 px przy logo
// 90 px (hero): 12 px CSS × 355/90 ≈ 47 px źródła.
await wypalPoswiate({
  file: 'airsquad-logo.webp', out: 'airsquad-logo-glow', pad: 95, sigma: 47,
  rgb: { r: 168, g: 85, b: 247 }, alpha: 0.6, widths: [400, 560],
})
// components/home/camps-section.tsx — oryginał 1320×880; drop-shadow 32 px przy
// logo 300 px: 16 px CSS × 880/300 ≈ 47 px źródła. Szerokości: pas na telefonie
// ~376 px (×1,75–3), na desktopie 518 px (×2).
await wypalPoswiate({
  file: 'aircamp-2026-logo.webp', out: 'aircamp-2026-logo-glow', pad: 100, sigma: 47,
  rgb: { r: 16, g: 185, b: 129 }, alpha: 0.4, widths: [640, 1040],
})
// components/seo/camp-view.tsx (hero /letni/) — pomarańczowa poświata zamiast
// CSS drop-shadow(0 0 34px rgba(249,115,22,.5)) przy logo 440 px wysokości:
// 17 px CSS × 880/440 = 34 px źródła. Logo stoi w pierwszym ekranie, więc filtr
// kosztował przy każdym malowaniu. Szerokości: telefon ~345 px (×2–3),
// desktop ~760 px.
await wypalPoswiate({
  file: 'aircamp-2026-logo.webp', out: 'aircamp-2026-logo-glow-orange', pad: 100, sigma: 34,
  rgb: { r: 249, g: 115, b: 22 }, alpha: 0.5, widths: [480, 720, 960],
})

console.log(`warianty: ${zrobione} wygenerowane, ${pominiete} aktualne`)
