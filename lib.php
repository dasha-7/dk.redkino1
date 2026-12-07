<?php
// Общие функции для send.php и booking.php
date_default_timezone_set('Europe/Moscow');

function cfg() {
    static $c = null;
    if ($c === null) { $c = require __DIR__ . '/config.php'; }
    return $c;
}

function cut($s, $max) {
    return function_exists('mb_substr') ? mb_substr($s, 0, $max, 'UTF-8') : substr($s, 0, $max);
}

// Однострочное поле: убираем переводы строк (защита от подмены заголовков письма)
function clean_line($s, $max) {
    $s = preg_replace('/[\r\n\t\0]+/u', ' ', (string)$s);
    return cut(trim($s), $max);
}

// Многострочный текст
function clean_text($s, $max) {
    $s = str_replace(array("\0", "\r\n", "\r"), array('', "\n", "\n"), (string)$s);
    return cut(trim($s), $max);
}

// Не чаще одного запроса за $seconds секунд с одного IP (защита от спама)
function rate_limited($key, $seconds) {
    $dir = __DIR__ . '/submissions';
    if (!is_dir($dir) && !@mkdir($dir, 0750, true)) { return false; }
    $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'unknown';
    $f = $dir . '/rate_' . md5($key . $ip) . '.tmp';
    if (is_file($f) && (time() - filemtime($f)) < $seconds) { return true; }
    @touch($f);
    return false;
}

// Письмо на адрес из config.php
function send_mail($subject, $body, $replyTo = null) {
    $c = cfg();
    $host = isset($_SERVER['SERVER_NAME']) ? $_SERVER['SERVER_NAME'] : 'localhost';
    $host = preg_replace('/[^a-z0-9.\-]/i', '', preg_replace('/^www\./i', '', $host));
    $from = $c['from'] !== '' ? $c['from'] : 'no-reply@' . $host;
    $headers = array(
        'From: =?UTF-8?B?' . base64_encode($c['site_name']) . '?= <' . $from . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
    );
    if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
        $headers[] = 'Reply-To: ' . $replyTo;
    }
    $subj = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    return @mail($c['to'], $subj, $body, implode("\r\n", $headers));
}

// Резервная запись в файл: заявка не потеряется, даже если почта на хостинге не настроена
function log_submission($type, $data) {
    $dir = __DIR__ . '/submissions';
    if (!is_dir($dir) && !@mkdir($dir, 0750, true)) { return false; }
    if (!is_file($dir . '/.htaccess')) {
        @file_put_contents($dir . '/.htaccess', "Require all denied\nDeny from all\n");
    }
    $row = json_encode(array_merge(array('time' => date('c')), $data), JSON_UNESCAPED_UNICODE) . "\n";
    return @file_put_contents($dir . '/' . $type . '.jsonl', $row, FILE_APPEND | LOCK_EX) !== false;
}
