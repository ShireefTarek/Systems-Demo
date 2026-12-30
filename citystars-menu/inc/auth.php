<?php
if (!defined('CST')) { http_response_code(404); exit; }

const SESSION = 'cst_menu';
const TRIES = 6;          // كام محاولة غلط
const WAIT = 900;         // وبعدها يستنى كام ثانية

function is_https() {
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
}
function session_open() {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', '43200');
    $path = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/') . '/';
    session_name(SESSION);
    session_set_cookie_params(['lifetime' => 0, 'path' => $path, 'secure' => is_https(), 'httponly' => true, 'samesite' => 'Lax']);
    session_start();
}
function account() { return file_get('account'); }
function has_account() { $a = account(); return is_array($a) && !empty($a['hash']); }
/** Changing the password signs every other device out: the session keeps a mark of the hash it was opened with. */
function mark($hash) { return hash('sha256', 'cst' . $hash); }
function signed_in() {
    if (session_status() !== PHP_SESSION_ACTIVE || empty($_SESSION['mark'])) return false;
    $a = account();
    if (!$a || !hash_equals(mark($a['hash']), $_SESSION['mark'])) return false;
    if (time() - ($_SESSION['seen'] ?? 0) > 43200) return false;
    $_SESSION['seen'] = time();
    return true;
}
function sign_in($hash) {
    session_regenerate_id(true);
    $_SESSION = ['mark' => mark($hash), 'seen' => time(), 'csrf' => bin2hex(random_bytes(24))];
}
function sign_out() {
    $_SESSION = [];
    $p = session_get_cookie_params();
    setcookie(SESSION, '', ['expires' => 1, 'path' => $p['path'], 'secure' => $p['secure'], 'httponly' => true, 'samesite' => 'Lax']);
    session_destroy();
}
function csrf() {
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(24));
    return $_SESSION['csrf'];
}
function csrf_field() { return '<input type="hidden" name="csrf" value="' . h(csrf()) . '">'; }
function csrf_ok() { return isset($_POST['csrf']) && is_string($_POST['csrf']) && !empty($_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $_POST['csrf']); }

/* ---------- slows down anyone guessing the password ---------- */
function who() { return substr(hash('sha256', $_SERVER['REMOTE_ADDR'] ?? ''), 0, 20); }
function tries_left_wait() {
    $all = file_get('tries', []); $me = $all[who()] ?? null;
    return $me && $me[0] >= TRIES && $me[1] > time() ? $me[1] - time() : 0;
}
function tries_note($good) {
    $all = array_filter((array) file_get('tries', []), function ($v) { return $v[1] > time(); });
    $me = who();
    if ($good) unset($all[$me]); else $all[$me] = [($all[$me][0] ?? 0) + 1, time() + WAIT];
    file_put('tries', array_slice($all, -500, null, true));
}
