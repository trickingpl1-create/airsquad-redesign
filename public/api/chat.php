<?php
// Czat AI Air Squad — pośrednik między widżetem (public/chat-widget.js) a Claude API.
//
// Strona jest statyczna, więc to jedyny kod serwerowy: trzyma klucz API po stronie
// serwera i strumieniuje odpowiedź do przeglądarki jako SSE (event: delta | error | done).
//
// Klucz, instrukcje i wiedza leżą w katalogu `_chat/` w korzeniu strony (obok `api/`).
// Hosting ogranicza PHP (open_basedir) do katalogu strony — dla new.airsquad.pl to
// public_html/new — więc katalogu poza docrootem nie da się czytać. Ochrona:
// `_chat/.htaccess` blokuje wszelki dostęp z sieci, a klucz jest w pliku .php
// (wykonywany, nigdy nie wyświetlany). Katalog wysyła scripts/deploy-chat-private.sh;
// mirror strony (deploy-ftp.sh) go pomija, więc --delete go nie kasuje.
//
// Wywołanie przez surowe HTTP (curl), nie SDK: hosting współdzielony bez Composera.
// Kształt zapytania jest ten sam co w prototypie (chatbot-prototyp/server.mjs).

declare(strict_types=1);

const MAX_HISTORY = 12;          // ostatnie wiadomości wysyłane do modelu
const MAX_USER_CHARS = 800;      // limit długości pytania
const RATE_WINDOW = 600;         // 10 min
const RATE_MAX = 20;             // pytań na IP w oknie
const ALLOWED_ORIGINS = ['https://new.airsquad.pl', 'https://airsquad.pl', 'https://www.airsquad.pl'];

function find_private_dir(): ?string {
    $dir = dirname(__DIR__) . '/_chat';
    return is_file($dir . '/config.php') ? $dir : null;
}

function sse(string $event, array $data): void {
    echo "event: {$event}\ndata: " . json_encode($data, JSON_UNESCAPED_UNICODE) . "\n\n";
    @ob_flush();
    flush();
}

function fail(string $message, int $status = 200): void {
    if ($status !== 200) http_response_code($status);
    sse('error', ['message' => $message]);
    exit;
}

// ── Nagłówki strumienia: wyłączamy każde buforowanie, inaczej tekst przychodzi naraz ──
header('Content-Type: text/event-stream; charset=utf-8');
header('Cache-Control: no-cache, no-store, no-transform');
header('X-Accel-Buffering: no');
header('X-LiteSpeed-Cache-Control: no-cache');
header('X-Robots-Tag: noindex');
@ini_set('zlib.output_compression', '0');
@ini_set('output_buffering', '0');
@ini_set('implicit_flush', '1');
while (ob_get_level() > 0) ob_end_flush();
set_time_limit(90);

$OFFICE = ' Zadzwoń proszę do biura: 728 559 101.';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail('Nieobsługiwana metoda.', 405);

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !in_array($origin, ALLOWED_ORIGINS, true)) fail('Niedozwolone źródło.', 403);

$priv = find_private_dir();
if ($priv === null) fail('Czat jest chwilowo niedostępny.' . $OFFICE);
$cfg = require $priv . '/config.php';
$key = $cfg['api_key'] ?? '';
if ($key === '') fail('Czat jest chwilowo niedostępny.' . $OFFICE);

$dataDir = $priv . '/data';
if (!is_dir($dataDir)) @mkdir($dataDir, 0700, true);

// Sprzątanie (okresy podane w polityce prywatności, sekcja o czacie — zmieniasz
// tu, zmień i tam): ślady limitu IP po 1 dniu, liczniki dzienne po 40 dniach,
// statystyki bez treści po 12 miesiącach. Co ~50. zapytanie, żeby nie skanować za każdym razem.
if (random_int(1, 50) === 1) {
    $now = time();
    foreach ([['rl-*.json', 86400], ['day-*.txt', 40 * 86400], ['log-*.jsonl', 366 * 86400]] as [$pattern, $maxAge]) {
        foreach (glob($dataDir . '/' . $pattern) ?: [] as $f) {
            if ($now - (int) @filemtime($f) > $maxAge) @unlink($f);
        }
    }
}

function log_line(string $dataDir, array $row): void {
    @file_put_contents($dataDir . '/log-' . date('Y-m') . '.jsonl',
        json_encode(['t' => date('c')] + $row, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);
}

// ── Limity: na IP (okno 10 min) i dzienny limit całego czatu (ochrona kosztów) ──
function rate_limited(string $dataDir, string $ip): bool {
    $f = $dataDir . '/rl-' . substr(hash('sha256', $ip . '|airsquad'), 0, 20) . '.json';
    $fh = @fopen($f, 'c+');
    if (!$fh) return false;
    flock($fh, LOCK_EX);
    $now = time();
    $list = json_decode((string) stream_get_contents($fh), true) ?: [];
    $list = array_values(array_filter($list, fn($t) => $now - $t < RATE_WINDOW));
    $list[] = $now;
    ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($list));
    flock($fh, LOCK_UN); fclose($fh);
    return count($list) > RATE_MAX;
}

function daily_cap_reached(string $dataDir, int $cap): bool {
    $fh = @fopen($dataDir . '/day-' . date('Y-m-d') . '.txt', 'c+');
    if (!$fh) return false;
    flock($fh, LOCK_EX);
    $n = (int) stream_get_contents($fh) + 1;
    ftruncate($fh, 0); rewind($fh); fwrite($fh, (string) $n);
    flock($fh, LOCK_UN); fclose($fh);
    return $n > $cap;
}

$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
if (rate_limited($dataDir, $ip)) fail('Za dużo pytań w krótkim czasie. Spróbuj za kilka minut albo zadzwoń: 728 559 101.');
if (daily_cap_reached($dataDir, (int) ($cfg['daily_cap'] ?? 300))) fail('Czat ma dziś przerwę.' . $OFFICE);

// ── Wejście: tylko {role:'user'|'assistant', content:string}, przycięte ──
$raw = file_get_contents('php://input', false, null, 0, 64000);
$body = json_decode((string) $raw, true);
$messages = [];
foreach ((is_array($body['messages'] ?? null) ? $body['messages'] : []) as $m) {
    $role = $m['role'] ?? '';
    $content = $m['content'] ?? null;
    if (($role !== 'user' && $role !== 'assistant') || !is_string($content) || trim($content) === '') continue;
    $messages[] = ['role' => $role, 'content' => mb_substr($content, 0, $role === 'user' ? MAX_USER_CHARS : 4000)];
}
$messages = array_slice($messages, -MAX_HISTORY);
while ($messages && $messages[0]['role'] !== 'user') array_shift($messages);
if (!$messages || end($messages)['role'] !== 'user') fail('Brak pytania.', 400);

// ── Kontekst: instrukcje + wiedza (stałe → cache 1 h po stronie Anthropic) ──
$read = fn(string $name) => (string) @file_get_contents($priv . '/knowledge/' . $name);
$system = [
    ['type' => 'text', 'text' => trim($read('instructions.md'))],
    [
        'type' => 'text',
        'text' => "<strona>\n" . $read('site.md') . "\n</strona>\n\n<aipax>\n" . $read('aipax.md') . "\n</aipax>",
        'cache_control' => ['type' => 'ephemeral', 'ttl' => '1h'],
    ],
];

$model = $cfg['model'] ?? 'claude-sonnet-5-5';
$payload = [
    'model' => $model,
    'max_tokens' => 2000,
    'stream' => true,
    'fallbacks' => 'default',
    'output_config' => ['effort' => $cfg['effort'] ?? 'low'],
    'system' => $system,
    'messages' => $messages,
];

// ── Strumień z Anthropic → nasze zdarzenia SSE ──
$started = microtime(true);
$stats = ['input' => 0, 'cacheRead' => 0, 'cacheWrite' => 0, 'output' => 0];
$stop = null;
$apiError = null;
$gotText = false;
$buf = '';
$errBody = '';

$handleEvent = function (array $ev) use (&$stats, &$stop, &$apiError, &$gotText) {
    switch ($ev['type'] ?? '') {
        case 'message_start':
            $u = $ev['message']['usage'] ?? [];
            $stats['input'] = $u['input_tokens'] ?? 0;
            $stats['cacheRead'] = $u['cache_read_input_tokens'] ?? 0;
            $stats['cacheWrite'] = $u['cache_creation_input_tokens'] ?? 0;
            break;
        case 'content_block_delta':
            if (($ev['delta']['type'] ?? '') === 'text_delta') {
                $gotText = true;
                sse('delta', ['text' => $ev['delta']['text']]);
            }
            break;
        case 'message_delta':
            $stop = $ev['delta']['stop_reason'] ?? $stop;
            $stats['output'] = $ev['usage']['output_tokens'] ?? $stats['output'];
            break;
        case 'error':
            $apiError = $ev['error']['type'] ?? 'error';
            break;
    }
};

$ch = curl_init('https://api.anthropic.com/v1/messages');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'content-type: application/json',
        'x-api-key: ' . $key,
        'anthropic-version: 2023-06-01',
        'anthropic-beta: server-side-fallback-2026-07-01',
    ],
    CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 85,
    CURLOPT_WRITEFUNCTION => function ($ch, string $chunk) use (&$buf, &$errBody, $handleEvent) {
        if (curl_getinfo($ch, CURLINFO_RESPONSE_CODE) !== 200) {
            $errBody .= $chunk;
            return strlen($chunk);
        }
        $buf .= str_replace("\r\n", "\n", $chunk);
        while (($i = strpos($buf, "\n\n")) !== false) {
            $block = substr($buf, 0, $i);
            $buf = substr($buf, $i + 2);
            foreach (explode("\n", $block) as $line) {
                if (strncmp($line, 'data:', 5) === 0) {
                    $ev = json_decode(ltrim(substr($line, 5)), true);
                    if (is_array($ev)) $handleEvent($ev);
                }
            }
        }
        return strlen($chunk);
    },
]);
$ok = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

$ms = (int) round((microtime(true) - $started) * 1000);

if ($status !== 200 || $ok === false || $apiError !== null) {
    $type = json_decode($errBody, true)['error']['type'] ?? ($apiError ?? ($curlErr ?: 'unknown'));
    log_line($dataDir, ['status' => $status, 'error' => $type, 'ms' => $ms, 'model' => $model]);
    if ($gotText) sse('delta', ['text' => "\n\n(Odpowiedź przerwana.)" . $OFFICE]);
    else if ($status === 429 || $status === 529 || $type === 'overloaded_error') fail('Asystent jest chwilowo zajęty — spróbuj za minutę.');
    else fail('Coś poszło nie tak.' . $OFFICE);
    exit;
}

if ($stop === 'refusal') sse('delta', ['text' => "\n\nNa to pytanie nie odpowiem." . $OFFICE]);
elseif ($stop === 'max_tokens') sse('delta', ['text' => "…\n\n(Odpowiedź ucięta — zapytaj o szczegół.)"]);

$done = ['ms' => $ms, 'model' => $model] + $stats;
log_line($dataDir, $done + ['stop' => $stop]);
sse('done', $done);
