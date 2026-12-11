<?php
/**
 * Contact form endpoint for the static site on Hostinger.
 * Receives JSON {name, email, subject, message, website} and emails it to the
 * support mailbox with PHP mail(), which Hostinger sends through its own mail servers.
 *
 * No API key or password is needed. Requirements on Hostinger:
 * - the mailbox in SUPPORT_EMAIL must exist (hPanel > Emails), because Hostinger only
 *   sends mail() whose From address is a real mailbox on the domain;
 * - shared hosting allows about 100 mail() messages a day, plenty for a contact form.
 */

const SUPPORT_EMAIL = 'support@ilovefiles.in';
const SITE_NAME = 'I Love Files';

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

// Trim, cap length and remove characters that could break mail headers.
$clean = fn($v, int $max) => mb_substr(trim(str_replace(["\r", "\0"], '', (string)($v ?? ''))), 0, $max);
$oneLine = fn(string $v) => trim(preg_replace('/\s+/', ' ', $v));

$name    = $oneLine($clean($data['name'] ?? '', 100));
$email   = $oneLine($clean($data['email'] ?? '', 200));
$subject = $oneLine($clean($data['subject'] ?? '', 150));
$message = $clean($data['message'] ?? '', 5000);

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

// Plain-text email: nothing the visitor types is ever rendered as HTML.
$body = "New message from the contact form on ilovefiles.in\n\n"
    . "Name:    {$name}\n"
    . "Email:   {$email}\n"
    . 'Subject: ' . ($subject !== '' ? $subject : 'N/A') . "\n"
    . 'Sent:    ' . gmdate('Y-m-d H:i') . " UTC\n"
    . "\n----------------------------------------\n\n"
    . $message . "\n";

$mailSubject = '[Contact Form] ' . ($subject !== '' ? $subject : 'New Inquiry') . ' from ' . $name;
$encodedSubject = mb_encode_mimeheader($mailSubject, 'UTF-8', 'B', "\r\n");

$headers = implode("\r\n", [
    'From: ' . mb_encode_mimeheader(SITE_NAME . ' Contact', 'UTF-8', 'B') . ' <' . SUPPORT_EMAIL . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'X-Mailer: ilovefiles-contact',
]);

// -f sets the envelope sender so bounces go to the support mailbox.
$sent = @mail(SUPPORT_EMAIL, $encodedSubject, $body, $headers, '-f' . SUPPORT_EMAIL);

if (!$sent) {
    error_log('contact.php: mail() returned false');
    respond(502, ['error' => 'Could not send your message right now. Please email ' . SUPPORT_EMAIL . ' directly.']);
}

respond(200, ['success' => true]);
