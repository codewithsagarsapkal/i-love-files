<?php
/**
 * Contact form endpoint for the static site on Hostinger.
 * Receives JSON {name, email, subject, message, website} and emails it to support via Resend.
 *
 * The Resend API key is NOT stored here (this file is public in the repo and in public_html).
 * Create this file on the server, one level ABOVE public_html:
 *   domains/ilovefiles.in/ilovefiles-config.php
 *   <?php return ['resend_api_key' => 're_xxx'];
 * For local testing the RESEND_API_KEY environment variable is used instead.
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $code, array $body): void
{
    http_response_code($code);
    echo json_encode($body);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Method not allowed.']);
}

// Only accept posts from our own pages.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigin = '#^https?://(www\.)?ilovefiles\.in$|^http://(localhost|127\.0\.0\.1)(:\d+)?$#';
if ($origin !== '' && !preg_match($allowedOrigin, $origin)) {
    respond(403, ['error' => 'Forbidden.']);
}

$data = json_decode(file_get_contents('php://input') ?: '', true);
if (!is_array($data)) {
    respond(400, ['error' => 'Invalid request.']);
}

// Honeypot: real visitors never see or fill this field. Pretend success for bots.
if (!empty($data['website'])) {
    respond(200, ['success' => true]);
}

$clean = fn($v, int $max) => mb_substr(trim(str_replace(["\r", "\0"], '', (string)($v ?? ''))), 0, $max);
$name    = $clean($data['name'] ?? '', 100);
$email   = $clean($data['email'] ?? '', 200);
$subject = preg_replace('/\s+/', ' ', $clean($data['subject'] ?? '', 150));
$message = $clean($data['message'] ?? '', 5000);
$name    = preg_replace('/\s+/', ' ', $name);

if ($name === '' || $email === '' || $message === '') {
    respond(400, ['error' => 'All required fields must be filled.']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(400, ['error' => 'Please enter a valid email address.']);
}

// Simple rate limit: at most 5 messages per IP per hour.
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = sys_get_temp_dir() . '/ilf_contact_' . md5($ip);
$now = time();
$hits = [];
if (is_file($rateFile)) {
    $hits = array_filter(
        array_map('intval', explode(',', (string)file_get_contents($rateFile))),
        fn($t) => $t > $now - 3600
    );
}
if (count($hits) >= 5) {
    respond(429, ['error' => 'Too many messages. Please try again in an hour.']);
}
$hits[] = $now;
@file_put_contents($rateFile, implode(',', $hits), LOCK_EX);

// Load the API key from outside the web root, or from the environment.
$apiKey = getenv('RESEND_API_KEY') ?: '';
$configFile = dirname(__DIR__, 2) . '/ilovefiles-config.php';
if ($apiKey === '' && is_file($configFile)) {
    $config = require $configFile;
    $apiKey = is_array($config) ? (string)($config['resend_api_key'] ?? '') : '';
}
if ($apiKey === '') {
    error_log('contact.php: Resend API key is not configured.');
    respond(500, ['error' => 'Email service is not configured. Please email support@ilovefiles.in directly.']);
}

$h = fn($v) => htmlspecialchars($v, ENT_QUOTES | ENT_HTML5, 'UTF-8');
$html = '<h3>New Contact Form Submission</h3>'
    . '<p><strong>Name:</strong> ' . $h($name) . '</p>'
    . '<p><strong>Email:</strong> ' . $h($email) . '</p>'
    . '<p><strong>Subject:</strong> ' . $h($subject !== '' ? $subject : 'N/A') . '</p>'
    . '<p><strong>Message:</strong></p>'
    . '<p style="background:#f4f4f4;padding:10px;border-radius:5px;">' . nl2br($h($message)) . '</p>';

$payload = json_encode([
    'from'     => 'I Love Files Contact <support@ilovefiles.in>',
    'to'       => ['support@ilovefiles.in'],
    'reply_to' => $email,
    'subject'  => '[Contact Form] ' . ($subject !== '' ? $subject : 'New Inquiry') . ' from ' . $name,
    'html'     => $html,
]);

$ch = curl_init('https://api.resend.com/emails');
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 15,
    CURLOPT_HTTPHEADER     => [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json',
    ],
    CURLOPT_POSTFIELDS     => $payload,
]);
$result = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($result === false || $status < 200 || $status >= 300) {
    error_log('contact.php: Resend failed (' . $status . ') ' . $curlError . ' ' . substr((string)$result, 0, 300));
    respond(502, ['error' => 'Could not send your message right now. Please email support@ilovefiles.in directly.']);
}

respond(200, ['success' => true]);
