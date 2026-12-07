<?php
// Приём заявок в кружки (JSON от формы на странице «Новости и кружки») -> письмо на почту учреждения
header('Content-Type: application/json; charset=UTF-8');
require __DIR__ . '/lib.php';

function reply($code, $ok, $error = '') {
    http_response_code($code);
    echo json_encode(array('ok' => $ok, 'error' => $error), JSON_UNESCAPED_UNICODE);
    exit;
}

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') { reply(405, false, 'Метод не поддерживается'); }
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) { reply(400, false, 'Неверный формат заявки'); }

$club     = clean_line(isset($in['clubTitle']) ? $in['clubTitle'] : '', 150);
$manager  = clean_line(isset($in['manager']) ? $in['manager'] : '', 150);
$schedule = clean_line(isset($in['schedule']) ? $in['schedule'] : '', 100);
$child    = clean_line(isset($in['childName']) ? $in['childName'] : '', 100);
$age      = (int)(isset($in['childAge']) ? $in['childAge'] : 0);
$parent   = clean_line(isset($in['parentName']) ? $in['parentName'] : '', 100);
$phone    = clean_line(isset($in['phone']) ? $in['phone'] : '', 25);

if ($club === '' || $child === '' || $parent === '') { reply(422, false, 'Заполните все обязательные поля'); }
if ($age < 1 || $age > 18) { reply(422, false, 'Возраст ребёнка — от 1 до 18 лет'); }
if (!preg_match('/^[0-9+()\-\s]{6,25}$/', $phone)) { reply(422, false, 'Проверьте номер телефона'); }
if (empty($in['consent'])) { reply(422, false, 'Необходимо согласие на обработку данных'); }
if (rate_limited('booking', 20)) { reply(429, false, 'Слишком частые отправки, повторите через минуту'); }

$body = "Новая заявка на запись в кружок\n\n"
      . "Кружок: $club\n"
      . ($manager !== '' ? "Руководитель: $manager\n" : '')
      . 'Выбранное время: ' . ($schedule !== '' ? $schedule : 'по согласованию') . "\n\n"
      . "Ребёнок: $child, $age лет\n"
      . "Родитель / законный представитель: $parent\n"
      . "Телефон для связи: $phone\n"
      . 'Заявка получена: ' . date('d.m.Y H:i') . "\n";

$mailed = send_mail('Запись в кружок «' . $club . '»: ' . $child, $body);
$logged = log_submission('bookings', array('club' => $club, 'schedule' => $schedule, 'child' => $child, 'age' => $age, 'parent' => $parent, 'phone' => $phone, 'mailed' => $mailed));
if (!$mailed) { error_log('booking.php: mail() не сработала, заявка сохранена в submissions/bookings.jsonl'); }

if ($mailed || $logged) { reply(200, true); }
reply(500, false, 'Не удалось отправить заявку');
