// WebMCP — formularze strony jako „narzędzia" dla agentów AI w przeglądarce.
// https://developer.chrome.com/docs/ai/webmcp/declarative-api
//
// Standard jest w fazie origin trial (Chrome 149+). Przeglądarka bez WebMCP
// ignoruje te atrybuty, więc nie zmieniają niczego dla zwykłego użytkownika.
// Lighthouse sprawdza je w kategorii Agentic Browsing („Forms missing
// declarative WebMCP").
//
// Jak to działa: <form toolname tooldescription> rejestruje formularz jako
// narzędzie; parametry to pola z atrybutem `name` (opis z <label> albo
// `toolparamdescription`), wymagane = pola z `required`. `toolautosubmit`
// pozwala agentowi wysłać formularz bez kliknięcia użytkownika — dajemy go
// WYŁĄCZNIE tam, gdzie nic nie wychodzi z przeglądarki (wyszukiwarka, otwarcie
// kalendarza zapisów). Zgłoszenia z danymi osobowymi (franczyza, zamówienie)
// agent tylko wypełnia; „Wyślij" klika człowiek.

declare module 'react' {
  interface FormHTMLAttributes<T> {
    toolname?: string
    tooldescription?: string
    /** Atrybut logiczny — przekazuj pusty string (`toolautosubmit=""`), bo React
     *  nie renderuje nieznanych atrybutów z wartością `true`. */
    toolautosubmit?: ''
  }
  interface InputHTMLAttributes<T> {
    toolparamdescription?: string
  }
  interface SelectHTMLAttributes<T> {
    toolparamdescription?: string
  }
  interface TextareaHTMLAttributes<T> {
    toolparamdescription?: string
  }
}

/** SubmitEvent z rozszerzeniem WebMCP: `agentInvoked` i `respondWith`. */
type AgentSubmitEvent = SubmitEvent & {
  agentInvoked?: boolean
  respondWith?: (result: Promise<string>) => void
}

/**
 * Gdy formularz wysłał agent (nie człowiek), przekazuje mu tekstowy wynik
 * działania — np. listę znalezionych miast albo informację, co się otworzyło.
 * Dla zwykłego wysłania nic nie robi. Wołać w onSubmit PO e.preventDefault().
 */
export function respondToAgent(nativeEvent: Event, result: string) {
  const e = nativeEvent as AgentSubmitEvent
  if (e.agentInvoked && typeof e.respondWith === 'function') {
    e.respondWith(Promise.resolve(result))
  }
}
