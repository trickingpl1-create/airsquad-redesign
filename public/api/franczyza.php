<?php
// Formularz /franczyza/ (components/franczyza/franchise-form.tsx) — wysyła zgłoszenie
// e-mailem do biura klubu. Strona jest statyczna, a baza Supabase nie jest dostępna,
// więc nic nie zapisujemy na serwerze poza krótkotrwałym śladem limitu (skrót IP, 1 dzień).
// Zmiana odbiorcy albo zakresu danych = zmiana polityki prywatności (sekcja „Franczyza”).

declare(strict_types=1);

const TO = 'klub.airsquad@gmail.com';
const FROM = 'formularz@airsquad.pl';
const RATE_WINDOW = 3600;   // 1 h
const RATE_MAX = 5;         // zgłoszeń z jednego IP w oknie
const ALLOWED_ORIGINS = ['https://new.airsquad.pl', 'https://airsquad.pl', 'https://www.airsquad.pl'];
const ROLES = [
    'trener' => 'Trener / absolwent AWF',
    'klub' => 'Klub lub szkoła tańca',
    'inwestor' => 'Inwestor',
    'inne' => 'Inne',
];

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function out(bool $ok, int $status = 200, string $error = ''): void {
    http_response_code($status);
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $error], JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(false, 405, 'method');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !in_array($origin, ALLOWED_ORIGINS, true)) out(false, 403, 'origin');

$body = json_decode((string) file_get_contents('php://input', false, null, 0, 8000), true);
if (!is_array($body)) out(false, 400, 'body');

// Pole-pułapka wypełnione przez bota: udajemy sukces, nic nie wysyłamy.
if (trim((string) ($body['website'] ?? '')) !== '') out(true);

// Jedna linia, bez znaków sterujących (ochrona przed wstrzyknięciem nagłówków).
$line = fn($v, int $max) => mb_substr(trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', (string) $v)), 0, $max);
$name = $line($body['name'] ?? '', 120);
$email = $line($body['email'] ?? '', 160);
$phone = $line($body['phone'] ?? '', 40);
$city = $line($body['city'] ?? '', 80);
$role = (string) ($body['role'] ?? '');
$source = $line($body['source'] ?? 'franczyza', 30);
$message = mb_substr(trim(str_replace("\r", '', (string) ($body['message'] ?? ''))), 0, 1000);
$consent = ($body['consent'] ?? false) === true;

if ($name === '' || $city === '' || !isset(ROLES[$role]) || !$consent
    || !filter_var($email, FILTER_VALIDATE_EMAIL)) out(false, 422, 'invalid');

// Limit na IP — skrót, nie sam adres; plik usuwany po dobie.
$dir = sys_get_temp_dir() . '/airsquad-franczyza';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
foreach (glob($dir . '/rl-*.json') ?: [] as $f) {
    if (time() - (int) @filemtime($f) > 86400) @unlink($f);
}
$rl = $dir . '/rl-' . substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|airsquad-fr'), 0, 20) . '.json';
$fh = @fopen($rl, 'c+');
if ($fh) {
    flock($fh, LOCK_EX);
    $now = time();
    $list = array_values(array_filter(json_decode((string) stream_get_contents($fh), true) ?: [], fn($t) => $now - $t < RATE_WINDOW));
    $list[] = $now;
    ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($list));
    flock($fh, LOCK_UN); fclose($fh);
    if (count($list) > RATE_MAX) out(false, 429, 'rate');
}

$text = "Nowe zgłoszenie na listę zainteresowanych franczyzą Air Squad\n\n"
    . "Imię i nazwisko: {$name}\n"
    . "E-mail: {$email}\n"
    . 'Telefon: ' . ($phone !== '' ? $phone : '—') . "\n"
    . "Miasto: {$city}\n"
    . 'Kim jest: ' . ROLES[$role] . "\n"
    . "Źródło: {$source}\n"
    . 'Data: ' . date('Y-m-d H:i') . "\n\n"
    . "Wiadomość:\n" . ($message !== '' ? $message : '—') . "\n\n"
    . "Zgoda na kontakt w sprawie franczyzy: TAK\n"
    . "Odpowiedz na tego maila, żeby napisać bezpośrednio do zgłaszającego.\n";

$subject = '=?UTF-8?B?' . base64_encode("Franczyza — {$name}, {$city}") . '?=';
$headers = implode("\r\n", [
    'From: =?UTF-8?B?' . base64_encode('Air Squad — formularz') . '?= <' . FROM . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);

$sent = @mail(TO, $subject, $text, $headers, '-f' . FROM);
out($sent, $sent ? 200 : 502, $sent ? '' : 'mail');
