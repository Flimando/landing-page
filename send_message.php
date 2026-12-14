<?php
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: kontakt.html');
    exit;
}

function field($key) {
    return is_string($_POST[$key] ?? null) ? trim($_POST[$key]) : '';
}
$name = field('name');
$email = field('email');
$message = field('message');
$sent = false;
if ($name === '' || $message === '' || strlen($name) > 400 ||
    strlen($message) > 20000 || !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    preg_match('/[\r\n]/', $email)) {
    http_response_code(422);
} else {
    $headers = "From: support@flimando.com\r\nReply-To: $email\r\nContent-Type: text/plain; charset=UTF-8";
    $body = "Name: $name\nE-Mail: $email\n\n$message";
    $sent = mail('support@flimando.com', 'Kontaktanfrage | Flimando', $body, $headers);
    if (!$sent) http_response_code(503);
}

if (strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false) {
    header('Content-Type: application/json');
    echo json_encode(['sent' => $sent]);
} else {
    header('Content-Type: text/html; charset=UTF-8');
    echo $sent ? 'Vielen Dank. Deine Nachricht wurde versendet.' : 'Versand fehlgeschlagen. Bitte schreibe an support@flimando.com.';
    echo ' <a href="kontakt.html">Zurück zum Kontakt</a>';
}
