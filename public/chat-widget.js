// Widżet czatu AI Air Squad. Rozmawia z /api/chat.php (public/api/chat.php).
// Ładowany z app/layout.tsx; startuje TYLKO na hostach z listy niżej (produkcja
// od 2026-12-05). Na hoście z listy musi leżeć prywatny katalog _chat/ —
// wysyła go scripts/deploy-chat-private.sh staging|production.
// Shadow DOM: style widżetu nie mieszają się z Tailwindem strony.
// Poniżej 1024px nie ma własnego przycisku — czat otwiera zakładka „Zapytaj"
// dolnego paska (components/layout/mobile-tab-bar.tsx) przez window.airsquadChat;
// widżet ogłasza gotowość zdarzeniem "airsquad-chat:ready".
// Historia rozmowy żyje tylko w sessionStorage tej karty — nic nie trafia do cookies.
;(function () {
  var HOSTS = ['airsquad.pl', 'www.airsquad.pl', 'new.airsquad.pl', 'localhost', '127.0.0.1'] // localhost: podgląd w dev (bez PHP odpowie błędem)
  if (HOSTS.indexOf(location.hostname) < 0 || window.__airsquadChat) return
  window.__airsquadChat = true

  var ENDPOINT = '/api/chat.php'
  var STORE = 'airsquad-chat-v1'
  var SUGGESTIONS = [
    'Od ilu lat przyjmujecie dzieci?',
    'Grafik naboru w Rzeszowie',
    'Ile kosztują zajęcia w Dębicy?',
    'Zajęcia dla dorosłych',
    'Kiedy jest Air Camp 2027?',
    'Co zabrać na pierwszy trening?',
  ]
  var GREETING =
    'Cześć, tu **Flik**, asystent AI klubu Air Squad. Pomogę dobrać miasto, grupę i termin pierwszego treningu. Zapytaj o grafik, ceny, zapisy albo Air Camp.'

  var CSS = `
  :host { all: initial; }
  .w {
    --card: #ffffff; --bg: #f5f3ff; --fg: #1c1733; --muted: #6b6787; --border: #e4e0f5;
    --blue-deep: #3b34d6; --violet: #7b5cf0; --pink: #c2418f; --link: #3b34d6; --key: #2e27b8; --key-bg: #e6e0ff;
    --user: linear-gradient(135deg, #3b34d6, #7b5cf0);
    --shadow: 0 24px 60px -12px rgba(40, 20, 120, .35);
    font-family: "Work Sans Variable", system-ui, sans-serif; color: var(--fg);
    -webkit-font-smoothing: antialiased;
  }
  .w.dark {
    --card: #19152c; --bg: #0f0c1d; --fg: #f1eefc; --muted: #a39fbe; --border: #2c2645; --link: #a99bff; --key: #ffffff; --key-bg: #5b45d6;
    --shadow: 0 24px 60px -12px rgba(0, 0, 0, .6);
  }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }

  .launcher {
    /* Komputer: prawy dolny róg, nad przyciskiem „Zapisz się" (EnrolFab: bottom 24px, ~46px wys.) */
    position: fixed; right: 24px; bottom: 82px; z-index: 58; display: flex; align-items: center; gap: 10px;
    border: 0; cursor: pointer; padding: 8px 18px 8px 8px; border-radius: 999px;
    background: linear-gradient(135deg, #16c45a 0%, #3ddc5f 45%, #b6f03c 100%); color: #06301a;
    box-shadow: 0 14px 34px -10px rgba(22, 196, 90, .65);
    font: 600 14px/1 "Work Sans Variable", system-ui, sans-serif; transition: transform .15s;
  }
  .launcher:hover { transform: scale(1.04); }
  .launcher .dot { width: 34px; height: 34px; border-radius: 50%; background: rgba(255,255,255,.45); display: grid; place-items: center; font-size: 17px; }
  .launcher .dot svg { width: 20px; height: 20px; display: block; }
  @media (max-width: 1023px) { .launcher { display: none !important; } }

  .panel {
    position: fixed; right: 24px; bottom: 24px; z-index: 70; width: 390px; height: min(640px, calc(100vh - 48px));
    display: flex; flex-direction: column; overflow: hidden;
    background: var(--card); border: 1px solid var(--border); border-radius: 28px; box-shadow: var(--shadow);
    transform-origin: bottom right; animation: pop .18s ease-out;
  }
  @keyframes pop { from { opacity: 0; transform: scale(.94) translateY(8px); } }
  .scrim { display: none; }
  @media (max-width: 1023px) {
    /* Telefon i tablet: arkusz wysuwany od dołu na 80% ekranu, strona widoczna nad nim */
    .panel {
      left: 0; right: 0; bottom: 0; width: 100%; height: 80vh; height: 80dvh;
      border-radius: 24px 24px 0 0; border-bottom: 0; animation: sheet .24s cubic-bezier(.2,.8,.2,1);
    }
    .scrim { display: block; position: fixed; inset: 0; z-index: 69; background: rgba(10, 8, 25, .45); animation: fade .2s; }
    header { padding-top: 22px; position: relative; }
    header::before { content: ""; position: absolute; top: 8px; left: 50%; width: 40px; height: 4px; margin-left: -20px; border-radius: 4px; background: var(--border); }
  }
  @keyframes sheet { from { transform: translateY(100%); } }
  @keyframes fade { from { opacity: 0; } }

  header { display: flex; align-items: center; gap: 12px; padding: 16px 18px; border-bottom: 1px solid var(--border); }
  .avatar { width: 42px; height: 42px; display: grid; place-items: center; flex: none; }
  .avatar svg { width: 100%; height: 100%; display: block; }
  .t { flex: 1; min-width: 0; }
  .name { font-weight: 600; font-size: 17px; line-height: 1.2; letter-spacing: -.01em; }
  .sub { font-size: 12.5px; line-height: 1.35; color: var(--muted); margin-top: 3px; }
  .close { border: 0; background: transparent; color: var(--muted); font-size: 22px; cursor: pointer; width: 36px; height: 36px; border-radius: 50%; }
  .close:hover { background: var(--bg); color: var(--fg); }

  .log { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 10px; overscroll-behavior: contain; }
  .msg { max-width: 88%; padding: 10px 14px; border-radius: 18px; font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
  .msg.bot { align-self: flex-start; background: var(--bg); border-bottom-left-radius: 6px; }
  .msg.user { align-self: flex-end; background: var(--user); color: #fff; border-bottom-right-radius: 6px; }
  .msg.err { align-self: stretch; max-width: none; background: color-mix(in oklab, var(--pink) 12%, transparent); color: var(--pink); font-size: 13px; }
  .msg a { color: var(--link); font-weight: 600; }
  /* Najważniejsze dane (pogrubione przez model): większe, jasna „pigułka" w kolorze marki.
     box-decoration-break: przy zawinięciu każda linia dostaje pełne tło, bez efektu przekreślenia. */
  .msg.bot b {
    font-weight: 700; font-size: 1.06em; color: var(--key); background: var(--key-bg);
    padding: 1px 6px; border-radius: 6px; white-space: nowrap;
    -webkit-box-decoration-break: clone; box-decoration-break: clone;
  }
  .msg ul { margin: 6px 0; padding-left: 18px; }
  .msg p { margin: 0 0 6px; } .msg p:last-child { margin: 0; }
  .typing span { display: inline-block; width: 6px; height: 6px; margin-right: 3px; border-radius: 50%; background: var(--muted); animation: blink 1s infinite; }
  .typing span:nth-child(2) { animation-delay: .15s; } .typing span:nth-child(3) { animation-delay: .3s; }
  @keyframes blink { 50% { opacity: .25; } }

  .chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 16px 10px; }
  .chips button {
    border: 1px solid var(--border); background: var(--card); color: var(--fg); cursor: pointer;
    font: 500 12px/1.2 "Work Sans Variable", system-ui, sans-serif; padding: 7px 11px; border-radius: 999px;
  }
  .chips button:hover { border-color: var(--violet); color: var(--violet); }

  form { display: flex; gap: 8px; padding: 12px; border-top: 1px solid var(--border); margin: 0; }
  textarea {
    flex: 1; resize: none; border: 1px solid var(--border); border-radius: 18px; padding: 10px 14px; max-height: 120px;
    font: 16px/1.4 "Work Sans Variable", system-ui, sans-serif; background: var(--bg); color: var(--fg); outline: none;
  }
  @media (min-width: 1024px) { textarea { font-size: 14px; } }
  textarea:focus { border-color: var(--violet); }
  .send { flex: none; width: 44px; height: 44px; align-self: flex-end; border: 0; border-radius: 50%; background: var(--user); color: #fff; font-size: 18px; cursor: pointer; }
  .send:disabled { opacity: .4; cursor: default; }
  .mic { flex: none; width: 44px; height: 44px; align-self: flex-end; border: 1px solid var(--border); border-radius: 50%; background: var(--card); color: var(--fg); cursor: pointer; display: grid; place-items: center; }
  .mic:hover { border-color: var(--violet); color: var(--violet); }
  .mic svg { width: 20px; height: 20px; }
  .mic.on { background: var(--pink); border-color: var(--pink); color: #fff; animation: pulse 1.2s infinite; }
  @keyframes pulse { 0% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--pink) 55%, transparent); } 100% { box-shadow: 0 0 0 12px transparent; } }
  .foot { padding: 0 16px 12px; font-size: 11.5px; line-height: 1.45; color: var(--muted); text-align: center; }
  `

  var HTML = `
  <div class="w">
    <button class="launcher" type="button" aria-label="Otwórz czat z Flikiem, asystentem AI Air Squad">
      <span class="dot" aria-hidden="true"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 8H54a8 8 0 0 1 8 8V40a8 8 0 0 1-8 8H28L16 60V48H10a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8Z" fill="#fff"/><path d="M18 36C18 16 46 16 46 32" fill="none" stroke="#0f8a3c" stroke-width="5" stroke-linecap="round"/><path d="M38 28l8 6 7-8" fill="none" stroke="#0f8a3c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="label">Zapytaj Flika</span>
    </button>
    <div class="scrim" hidden></div>
    <section class="panel" hidden role="dialog" aria-label="Czat z Flikiem, asystentem AI Air Squad">
      <header>
        <div class="avatar" aria-hidden="true"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 8H54a8 8 0 0 1 8 8V40a8 8 0 0 1-8 8H28L16 60V48H10a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8Z" fill="#6d4ff0"/><path d="M18 36C18 16 46 16 46 32" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M38 28l8 6 7-8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <div class="t">
          <div class="name">Flik</div>
          <div class="sub">Asystent AI Air Squad · wie to, co strona i grafik AIPAX</div>
        </div>
        <button class="close" type="button" aria-label="Zamknij czat">×</button>
      </header>
      <div class="log" aria-live="polite"></div>
      <div class="chips"></div>
      <form>
        <textarea id="flik-pytanie" name="pytanie" autocomplete="off" rows="1" maxlength="800" placeholder="Napisz do Flika…" aria-label="Twoje pytanie"></textarea>
        <button class="mic" type="button" hidden aria-label="Powiedz pytanie" title="Powiedz pytanie">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5"/></svg>
        </button>
        <button class="send" type="submit" aria-label="Wyślij">➤</button>
      </form>
      <div class="foot">Flik to asystent AI i może się pomylić. Zapisy i przydział do grup potwierdza biuro: 728 559 101.</div>
    </section>
  </div>`

  var host = document.createElement('div')
  host.id = 'airsquad-chat-widget'
  // Microsoft Clarity nagrywa też otwarty shadow DOM, a treść rozmowy to zwykły
  // tekst (nie pole formularza), więc domyślne maskowanie jej nie obejmuje.
  // Cały widget maskujemy — pytania użytkowników nie trafiają do nagrań.
  host.setAttribute('data-clarity-mask', 'True')
  var root = host.attachShadow({ mode: 'open' })
  root.innerHTML = '<style>' + CSS + '</style>' + HTML
  document.body.appendChild(host)

  var q = function (s) { return root.querySelector(s) }
  var wrap = q('.w'), launcher = q('.launcher'), panel = q('.panel'), log = q('.log')
  var chipsEl = q('.chips'), form = q('form'), input = q('textarea'), sendBtn = q('.send')

  // Motyw strony: domyślnie ciemny (:root w globals.css), jasny = klasa "light" na <html> (next-themes)
  function syncTheme() { wrap.classList.toggle('dark', !document.documentElement.classList.contains('light')) }
  syncTheme()
  new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

  var history = []
  try { history = JSON.parse(sessionStorage.getItem(STORE) || '[]') } catch (e) { history = [] }
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-20))) } catch (e) {} }
  var busy = false

  // Bezpieczne renderowanie: najpierw escape, potem **pogrubienie**, linki i listy.
  function render(text) {
    var esc = text.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] })
    function inline(s) {
      return s
        .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
        .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g, function (m, pre, url) {
          var label = url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/enrolment-form-v2\/.*/, '/… formularz zapisów')
          return pre + '<a href="' + url + '" target="_blank" rel="noopener">' + label + '</a>'
        })
    }
    return esc.split(/\n{2,}/).map(function (block) {
      var lines = block.split('\n')
      if (lines.every(function (l) { return /^\s*[-•*]\s+/.test(l) }))
        return '<ul>' + lines.map(function (l) { return '<li>' + inline(l.replace(/^\s*[-•*]\s+/, '')) + '</li>' }).join('') + '</ul>'
      return '<p>' + lines.map(inline).join('<br>') + '</p>'
    }).join('')
  }

  function bubble(role, html) {
    var el = document.createElement('div')
    el.className = 'msg ' + role
    el.innerHTML = html
    log.appendChild(el)
    log.scrollTop = log.scrollHeight
    return el
  }

  function chips() {
    chipsEl.innerHTML = ''
    if (history.length) return
    SUGGESTIONS.forEach(function (s) {
      var b = document.createElement('button')
      b.type = 'button'; b.textContent = s
      b.onclick = function () { ask(s) }
      chipsEl.appendChild(b)
    })
  }

  async function ask(text) {
    text = text.trim()
    if (!text || busy) return
    busy = true; sendBtn.disabled = true
    input.value = ''; input.style.height = ''
    history.push({ role: 'user', content: text })
    bubble('user', render(text))
    chips()
    var out = bubble('bot', '<span class="typing"><span></span><span></span><span></span></span>')
    var answer = '', failed = false

    try {
      var res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      })
      var reader = res.body.getReader()
      var dec = new TextDecoder()
      var buf = ''
      for (;;) {
        var r = await reader.read()
        if (r.done) break
        buf += dec.decode(r.value, { stream: true })
        var i
        while ((i = buf.indexOf('\n\n')) >= 0) {
          var chunk = buf.slice(0, i); buf = buf.slice(i + 2)
          var ev = (chunk.match(/^event: (.*)$/m) || [])[1]
          var raw = (chunk.match(/^data: (.*)$/m) || [])[1]
          if (!ev || !raw) continue
          var data = JSON.parse(raw)
          if (ev === 'delta') { answer += data.text; out.innerHTML = render(answer); log.scrollTop = log.scrollHeight }
          if (ev === 'error') { failed = true; out.remove(); bubble('err', render(data.message)) }
        }
      }
    } catch (e) {
      failed = true
      out.remove(); bubble('err', 'Brak połączenia. Spróbuj ponownie albo zadzwoń: 728 559 101.')
    }
    if (answer) history.push({ role: 'assistant', content: answer })
    else { history.pop(); if (!failed) out.remove() } // nieudane pytanie nie zostaje w historii
    save()
    busy = false; sendBtn.disabled = false
    if (!mobile.matches) input.focus()
  }

  var scrim = q('.scrim')
  var mobile = window.matchMedia('(max-width: 1023px)')
  function open() {
    panel.hidden = false; scrim.hidden = false; launcher.hidden = true
    if (!mobile.matches) input.focus() // na telefonie nie wyskakuje od razu klawiatura
  }
  function close() { stopMic(); panel.hidden = true; scrim.hidden = true; launcher.hidden = false }
  scrim.onclick = close
  launcher.onclick = open
  q('.close').onclick = close
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close() })
  form.onsubmit = function (e) { e.preventDefault(); ask(input.value) }
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input.value) } })
  input.addEventListener('input', function () { input.style.height = ''; input.style.height = input.scrollHeight + 'px' })

  // ── Mówienie do czatu: rozpoznawanie mowy przeglądarki (Chrome, Edge, Safari), po polsku.
  // Firefox go nie ma — wtedy przycisk mikrofonu po prostu się nie pokazuje.
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition
  var mic = q('.mic'), rec = null, listening = false
  function stopMic() { if (rec && listening) rec.stop() }
  if (Rec) {
    mic.hidden = false
    mic.onclick = function () {
      if (listening) { rec.stop(); return }
      if (busy) return
      rec = new Rec()
      rec.lang = 'pl-PL'
      rec.interimResults = true
      rec.continuous = false
      var finalText = ''
      rec.onstart = function () {
        listening = true; mic.classList.add('on')
        mic.setAttribute('aria-label', 'Zatrzymaj nagrywanie')
        input.placeholder = 'Słucham… mów po polsku'
      }
      rec.onresult = function (e) {
        var interim = ''
        for (var k = e.resultIndex; k < e.results.length; k++) {
          if (e.results[k].isFinal) finalText += e.results[k][0].transcript
          else interim += e.results[k][0].transcript
        }
        input.value = (finalText + interim).trim()
      }
      rec.onerror = function (e) {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed')
          bubble('err', render('Brak dostępu do mikrofonu — zezwól na niego w ustawieniach przeglądarki albo napisz pytanie.'))
      }
      rec.onend = function () {
        listening = false; mic.classList.remove('on')
        mic.setAttribute('aria-label', 'Powiedz pytanie')
        input.placeholder = 'Napisz pytanie…'
        if (finalText.trim()) ask(finalText) // powiedziane pytanie wysyłamy od razu
      }
      rec.start()
    }
  }

  window.airsquadChat = { open: open, close: close }
  window.dispatchEvent(new Event('airsquad-chat:ready'))

  bubble('bot', render(GREETING))
  history.forEach(function (m) { bubble(m.role === 'user' ? 'user' : 'bot', render(m.content)) })
  chips()
})()
