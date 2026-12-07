<?php
// Приём обращений граждан (форма на главной странице) -> письмо на почту учреждения
header('Content-Type: text/plain; charset=UTF-8');
require __DIR__ . '/lib.php';

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Метод не поддерживается');
}
// Скрытое поле-ловушка: его заполняют только боты
if (!empty($_POST['website'])) { exit('Обращение отправлено'); }

$name    = clean_line(isset($_POST['name']) ? $_POST['name'] : '', 150);
$email   = clean_line(isset($_POST['email']) ? $_POST['email'] : '', 150);
$message = clean_text(isset($_POST['message']) ? $_POST['message'] : '', 5000);

if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    exit('Проверьте заполнение полей');
}
if (empty($_POST['consent'])) {
    http_response_code(422);
    exit('Необходимо согласие на обработку персональных данных');
}
if (rate_limited('appeal', 30)) {
    http_response_code(429);
    exit('Слишком частые отправки, повторите через минуту');
}

$body = "Новое обращение гражданина\n\n"
      . "ФИО: $name\n"
      . "Email: $email\n"
      . 'Дата: ' . date('d.m.Y H:i') . "\n\n"
      . "Сообщение:\n$message\n";

$mailed = send_mail('Обращение гражданина: ' . $name, $body, $email);
$logged = log_submission('appeals', array('name' => $name, 'email' => $email, 'message' => $message, 'mailed' => $mailed));
if (!$mailed) { error_log('send.php: mail() не сработала, обращение сохранено в submissions/appeals.jsonl'); }

if ($mailed || $logged) {
    echo 'Обращение отправлено';
} else {
    http_response_code(500);
    echo 'Не удалось отправить обращение';
}
