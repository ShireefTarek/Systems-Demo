<?php
if (!defined('CST')) { http_response_code(404); exit; }

const DATA = __DIR__ . '/../data';
const UPLOADS = __DIR__ . '/../uploads';
const GUARD = "<?php http_response_code(404); exit; ?>\n";
const PICTURES = [
    'haram' => 'الحرم وقت الشروق', 'kaaba' => 'الكعبة والمآذن', 'tower' => 'برج الساعة', 'night' => 'الكسوة بالليل', 'dome' => 'القبة الخضراء',
    'istanbul' => 'إسطنبول', 'petra' => 'البترا', 'ararat' => 'أرارات', 'balloon' => 'بالون الأقصر',
];
const PICTURE_GLOW = [
    'haram' => '#ffe3c4', 'kaaba' => '#eef0ea', 'tower' => '#a9d8f2', 'night' => '#e8c27a', 'dome' => '#cfe8d2',
    'istanbul' => '#ffc79a', 'petra' => '#ff9d7c', 'ararat' => '#8fa9dd', 'balloon' => '#ffb35c',
];

function h($s) { return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function money($n) { return number_format((int) $n); }

/* ---------- files: JSON behind a PHP guard line, so the server never shows it ---------- */
function file_get($name, $default = null) {
    $f = DATA . "/$name.php";
    if (!is_file($f)) return $default;
    $raw = (string) @file_get_contents($f);
    $v = json_decode(substr($raw, strlen(GUARD)), true);
    return $v === null ? $default : $v;
}
function file_put($name, $value) {
    $json = json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if ($json === false) return false;
    if (!is_dir(DATA)) @mkdir(DATA, 0755, true);
    $f = DATA . "/$name.php"; $tmp = $f . '.' . bin2hex(random_bytes(4)) . '.tmp.php';
    if (@file_put_contents($tmp, GUARD . $json, LOCK_EX) === false) return false;
    if (!@rename($tmp, $f)) { @unlink($tmp); return false; }
    if (function_exists('opcache_invalidate')) @opcache_invalidate($f, true);
    return true;
}

/* ---------- trips ---------- */
function trips() {
    $t = file_get('trips');
    return is_array($t) ? $t : require __DIR__ . '/seed.php';
}
/** Change the list while holding a lock, so two people saving together never lose a trip. */
function trips_change(callable $fn) {
    if (!is_dir(DATA)) @mkdir(DATA, 0755, true);
    $lock = @fopen(DATA . '/lock.php', 'c');
    if (!$lock) return false;
    flock($lock, LOCK_EX);
    $ok = file_put('trips', array_values($fn(trips())));
    flock($lock, LOCK_UN); fclose($lock);
    return $ok;
}
function trip_find($id) { foreach (trips() as $t) if ($t['id'] === $id) return $t; return null; }
function trip_expired($t) { return $t['date'] !== '' && $t['date'] < date('Y-m-d'); }
function trip_visible($t) { return !empty($t['on']) && !trip_expired($t); }
function trip_from($t) {
    $all = [];
    foreach ($t['levels'] as $l) foreach ($l['p'] as $p) if ($p > 0) $all[] = $p;
    return $all ? min($all) : 0;
}
function trip_rooms($t) {   // only the columns that hold a price
    $on = [];
    foreach ($t['rooms'] as $i => $r) foreach ($t['levels'] as $l) if (!empty($l['p'][$i])) { $on[$i] = $r; break; }
    return $on;
}
function trip_img($t) {
    if (strpos($t['img'], 'up-') === 0) return 'uploads/' . $t['img'];
    return 'assets/img/' . (isset(PICTURES[$t['img']]) ? $t['img'] : 'haram') . '.webp';
}
function sections($trips) {
    $by = [];
    foreach (SECTIONS as $s) $by[$s] = [];
    foreach ($trips as $t) $by[$t['cat']][] = $t;
    return array_filter($by);
}

/* ---------- dates ---------- */
const MONTHS = ['', 'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const WEEK = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
function day($iso) { $d = strtotime($iso . ' 12:00'); return (int) date('j', $d) . ' ' . MONTHS[(int) date('n', $d)]; }
function day_full($iso) { $d = strtotime($iso . ' 12:00'); return WEEK[(int) date('w', $d)] . ' ' . day($iso) . ' ' . date('Y', $d); }

/* ---------- WhatsApp ---------- */
function wa($text) { return 'https://wa.me/' . WHATSAPP . '?text=' . rawurlencode($text); }
function trip_message($t) {
    $m = ['السلام عليكم، ده طلب حجز من جدول الرحلات:', '', '*' . $t['name'] . '*'];
    if ($t['date'] !== '') $m[] = 'السفر: ' . day_full($t['date']);
    if ($t['days'] !== '') $m[] = 'المدة: ' . $t['days'];
    if ($t['air'] !== '') $m[] = 'الطيران: ' . $t['air'];
    if ($t['route'] !== '') $m[] = 'خط السير: ' . $t['route'];
    if ($t['stay'] !== '') $m[] = 'الإقامة: ' . $t['stay'];
    if ($f = trip_from($t)) $m[] = 'السعر يبدأ من: ' . money($f) . ' ' . $t['cur'] . ' للفرد';
    else $m[] = 'محتاج أعرف السعر والمواعيد المتاحة.';
    return implode("\n", $m);
}
