// Film premierowy Air Camp na /letni/ — wspólne helpery dla serwera (JSON-LD,
// etykiety mm:ss) i dla klienta (szyna „skocz do rozdziału").
//
// Przyciski „Zobacz w filmie" są rozsiane po całej stronie (karty atrakcji,
// cennik, FAQ), a odtwarzacz żyje w jednej sekcji (#film). Łączy je zdarzenie
// okna zamiast wspólnego stanu Reacta, bo CampView zostaje komponentem
// serwerowym — wyspy klienckie nie mają wspólnego rodzica.

export const SEEK_EVENT = 'aircamp:seek'

export interface SeekDetail {
  t: number
  label: string
}

/** 329 → „05:29" */
export function fmtTime(t: number): string {
  const m = Math.floor(t / 60)
  const s = t % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** ISO 8601 duration dla schema.org, np. 780 → „PT13M0S" */
export function isoDuration(sec: number): string {
  return `PT${Math.floor(sec / 60)}M${sec % 60}S`
}

export function youtubeAt(youtubeId: string, t: number): string {
  return t > 0 ? `https://youtu.be/${youtubeId}?t=${t}` : `https://youtu.be/${youtubeId}`
}

// Żądanie zapamiętane, gdy odtwarzacz jeszcze się nie zamontował (klik przed
// hydracją sekcji #film) — sekcja odbiera je przy montażu.
let pending: SeekDetail | null = null

export function requestSeek(detail: SeekDetail): void {
  pending = detail
  window.dispatchEvent(new CustomEvent<SeekDetail>(SEEK_EVENT, { detail }))
}

export function takePendingSeek(): SeekDetail | null {
  const p = pending
  pending = null
  return p
}

/** Promocja aktywna do końca dnia `until` (czas polski). */
export function isPromoActive(until: string, now: Date = new Date()): boolean {
  return now.getTime() <= new Date(`${until}T23:59:59+01:00`).getTime()
}
