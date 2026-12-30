<?php
if (!defined('CST')) { http_response_code(404); exit; }

function flash($msg, $good = true, $undo = '') { $_SESSION['flash'] = [$msg, $good, $undo]; }
function flash_show() {
    if (empty($_SESSION['flash'])) return;
    list($m, $good, $undo) = $_SESSION['flash']; unset($_SESSION['flash']);
    echo '<div class="flash' . ($good ? '' : ' bad') . '" role="status"><p>' . h($m) . '</p>';
    if ($undo) echo '<form method="post" action="?admin">' . csrf_field() . '<button name="do" value="undo">رجّعها</button></form>';
    echo '</div>';
}
function go($to = '?admin') { header('Location: ./' . $to, true, 303); return true; }
function post($k, $max = 200) {
    $v = $_POST[$k] ?? ''; if (!is_string($v)) return '';
    $v = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\x{202A}-\x{202E}\x{2066}-\x{2069}]/u', '', $v) ?? '');
    return mb_substr($v, 0, $max);
}
function one_line($s) { return trim(preg_replace('/\s+/u', ' ', $s)); }
function number($s) {   // takes 45,750 or ٤٥٧٥٠
    if (!is_string($s)) return 0;
    $s = strtr($s, ['٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9', '٬' => '', '،' => '', ',' => '', ' ' => '']);
    $s = preg_replace('/[.٫].*$/u', '', $s);
    return ctype_digit($s) && strlen($s) < 9 ? (int) $s : 0;
}
function lines($k) { return array_slice(array_values(array_filter(array_map('one_line', preg_split('/\R/u', post($k, 3000))), 'strlen')), 0, 20); }

/** Returns true when the whole answer has been given here. */
function admin_route() {
    $post = $_SERVER['REQUEST_METHOD'] === 'POST';
    $do = $post ? post('do', 20) : '';
    if (!has_account()) return $do === 'setup' ? do_setup() : page_setup();
    if ($post && !csrf_ok()) { flash('الصفحة فضلت مفتوحة كتير أو الصورة كبيرة زيادة. جرّب تاني.', false); return go(); }
    if ($do === 'login') return do_login();
    if (!signed_in()) return isset($_GET['admin']) || $post ? page_login() : false;
    if ($post) {
        switch ($do) {
            case 'logout': sign_out(); return go('');
            case 'save': return do_save();
            case 'password': return do_password();
            case 'delete': case 'undo': case 'toggle': case 'up': case 'down': return do_list($do, post('id', 60));
        }
        return go();
    }
    if (isset($_GET['view'])) { view_menu(false); return true; }
    if (isset($_GET['password'])) return page_password();
    if (isset($_GET['edit']) && is_string($_GET['edit'])) return page_edit($_GET['edit']);
    return false;
}

/* ---------- account ---------- */
function password_problem($a, $b) {
    if (mb_strlen($a) < 8) return 'كلمة السر لازم تكون 8 حروف أو أرقام على الأقل.';
    if (strlen($a) > 72) return 'كلمة السر طويلة زيادة.';
    if ($a !== $b) return 'الكلمتين مش زي بعض. اكتبهم تاني.';
    return '';
}
function raw($k) { return isset($_POST[$k]) && is_string($_POST[$k]) ? $_POST[$k] : ''; }
function do_setup() {
    $name = one_line(post('user', 40)); $a = raw('pass');
    $err = !csrf_ok() ? 'الصفحة فضلت مفتوحة كتير. جرّب تاني.' : ($name === '' ? 'اكتب اسم المستخدم.' : password_problem($a, raw('pass2')));
    if ($err) return page_setup($err, $name);
    $hash = password_hash($a, PASSWORD_DEFAULT);
    if (!file_put('account', ['user' => $name, 'hash' => $hash])) return page_setup('السيرفر مش قادر يكتب في فولدر data. خلّي صلاحياته 755 أو 775 من لوحة الاستضافة.', $name);
    sign_in($hash); flash('تمام، الصفحة جاهزة. تقدر تضيف وتعدّل من هنا.');
    return go();
}
function do_login() {
    if ($w = tries_left_wait()) return page_login('محاولات كتير غلط. استنى ' . max(1, (int) ceil($w / 60)) . ' دقيقة وجرّب تاني.');
    $a = account();
    $user = mb_strtolower(one_line(post('user', 40))) === mb_strtolower($a['user']);
    $good = password_verify(raw('pass'), $a['hash']) && $user;
    tries_note($good);
    if (!$good) return page_login('اسم المستخدم أو كلمة السر غلط.', post('user', 40));
    if (password_needs_rehash($a['hash'], PASSWORD_DEFAULT)) { $a['hash'] = password_hash(raw('pass'), PASSWORD_DEFAULT); file_put('account', $a); }
    sign_in($a['hash']);
    return go();
}
function do_password() {
    $a = account();
    if (!password_verify(raw('old'), $a['hash'])) return page_password('كلمة السر الحالية غلط.');
    if ($e = password_problem(raw('pass'), raw('pass2'))) return page_password($e);
    $a['hash'] = password_hash(raw('pass'), PASSWORD_DEFAULT);
    if (!file_put('account', $a)) return page_password('السيرفر مش قادر يكتب في فولدر data.');
    sign_in($a['hash']); flash('كلمة السر اتغيّرت.');
    return go();
}

/* ---------- the list ---------- */
function do_list($do, $id) {
    if ($do === 'undo') {
        $trash = (array) file_get('trash', []);
        if (!$trash) return go();
        list($pos, $t) = array_pop($trash);
        $ok = trips_change(function ($all) use ($pos, $t) { array_splice($all, min($pos, count($all)), 0, [$t]); return $all; });
        if ($ok) file_put('trash', $trash);
        flash($ok ? 'رجّعنا «' . $t['name'] . '».' : 'السيرفر مش قادر يحفظ.', $ok);
        return go('?admin#' . rawurlencode($t['id']));
    }
    $gone = null; $name = '';
    $ok = trips_change(function ($all) use ($do, $id, &$gone, &$name) {
        foreach ($all as $i => $t) {
            if ($t['id'] !== $id) continue;
            $name = $t['name'];
            if ($do === 'delete') { $gone = [$i, $t]; unset($all[$i]); }
            if ($do === 'toggle') $all[$i]['on'] = empty($t['on']);
            if ($do === 'up' || $do === 'down') {   // swap with the neighbour in the same section
                $step = $do === 'up' ? -1 : 1;
                for ($j = $i + $step; isset($all[$j]); $j += $step) if ($all[$j]['cat'] === $t['cat']) { $all[$i] = $all[$j]; $all[$j] = $t; break; }
            }
            break;
        }
        return $all;
    });
    if (!$ok) { flash('السيرفر مش قادر يحفظ. راجع صلاحيات فولدر data.', false); return go(); }
    if ($gone) {
        $trash = (array) file_get('trash', []); $trash[] = $gone; file_put('trash', array_slice($trash, -10));
        flash('مسحنا «' . $name . '».', true, $id);
        return go();
    }
    return go('?admin#' . rawurlencode($id));
}

/* ---------- saving a trip ---------- */
function do_save() {
    $id = post('id', 60); $old = $id !== '' ? trip_find($id) : null; $err = '';
    $cat = one_line(post('cat2', 40)); if ($cat === '') $cat = one_line(post('cat', 40)); if ($cat === '') $cat = SECTIONS[0];
    $date = post('date', 10); $ok = preg_match('/^(\d{4})-(\d\d)-(\d\d)$/', $date, $m) && checkdate((int) $m[2], (int) $m[3], (int) $m[1]);
    $rooms = []; foreach ([0, 1, 2] as $i) $rooms[$i] = one_line(mb_substr(is_string($_POST['room'][$i] ?? null) ? $_POST['room'][$i] : '', 0, 24));
    $levels = [];
    foreach (is_array($_POST['level'] ?? null) ? array_slice($_POST['level'], 0, 15) : [] as $l) {
        if (!is_array($l)) continue;
        $txt = function ($k) use ($l) { return one_line(mb_substr(is_string($l[$k] ?? null) ? $l[$k] : '', 0, 80)); };
        $p = []; foreach ([0, 1, 2] as $i) { $p[$i] = number($l['p'][$i] ?? ''); if ($p[$i] && $rooms[$i] === '') $rooms[$i] = 'السعر'; }
        if (array_sum($p)) $levels[] = ['a' => $txt('a'), 'b' => $txt('b'), 'p' => $p];
        elseif ($txt('a') !== '') $err = 'اكتب سعر واحد على الأقل قدام «' . $txt('a') . '»، أو فضّي اسمه.';
    }
    $img = post('img', 60);
    if (!isset(PICTURES[$img]) && !($old && $old['img'] === $img)) $img = $old ? $old['img'] : 'haram';
    $t = [
        'id' => $old ? $old['id'] : 't' . bin2hex(random_bytes(5)), 'cat' => $cat, 'name' => one_line(post('name', 60)), 'badge' => one_line(post('badge', 24)),
        'brief' => one_line(post('brief', 240)), 'date' => $ok ? $date : '', 'days' => one_line(post('days', 40)), 'air' => one_line(post('air', 80)), 'route' => one_line(post('route', 120)), 'stay' => one_line(post('stay', 120)),
        'levelLabel' => one_line(post('levelLabel', 30)) ?: 'الفندق', 'rooms' => $rooms, 'cur' => in_array(post('cur'), ['جنيه', 'دولار', 'ريال', 'يورو'], true) ? post('cur') : 'جنيه', 'levels' => $levels,
        'child' => number($_POST['child'] ?? ''), 'infant' => number($_POST['infant'] ?? ''), 'includes' => lines('includes'), 'notes' => lines('notes'),
        'img' => $img, 'glow' => PICTURE_GLOW[$img] ?? ($old['glow'] ?? '#ffe3c4'), 'place' => one_line(post('place', 60)), 'on' => !empty($_POST['on']),
    ];
    if ($t['name'] === '') $err = 'اكتب اسم الرحلة.';
    if (!$err && isset($_FILES['photo']) && is_int($_FILES['photo']['error'] ?? null) && $_FILES['photo']['error'] !== UPLOAD_ERR_NO_FILE) {
        $r = photo_take($_FILES['photo']);
        if (is_string($r)) $err = $r; else { $t['img'] = $r[0]; $t['glow'] = $r[1]; }
    }
    if ($err) return page_edit($old ? $old['id'] : 'new', $t, $err);
    $ok = trips_change(function ($all) use ($t, $old) {
        if ($old) foreach ($all as $i => $x) if ($x['id'] === $old['id']) { $all[$i] = $t; return $all; }
        $all[] = $t; return $all;
    });
    if (!$ok) return page_edit($old ? $old['id'] : 'new', $t, 'السيرفر مش قادر يحفظ. راجع صلاحيات فولدر data.');
    photos_tidy();
    flash($old ? 'حفظنا التعديل.' : 'ضفنا «' . $t['name'] . '» للجدول.');
    return go('?admin#' . rawurlencode($t['id']));
}

/** Draws the picture again from its pixels, so nothing but a picture is ever kept. Returns [file, light] or what went wrong. */
function photo_take($f) {
    if ($f['error'] === UPLOAD_ERR_INI_SIZE || $f['error'] === UPLOAD_ERR_FORM_SIZE) return 'الصورة كبيرة زيادة على السيرفر. جرّب صورة أصغر.';
    if ($f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) return 'الصورة ما اترفعتش. جرّب تاني.';
    if (!function_exists('imagecreatefromstring')) return 'السيرفر ناقصه إضافة GD. فعّلها من لوحة الاستضافة.';
    $s = @getimagesize($f['tmp_name']);
    if (!$s || !in_array($s[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) return 'ارفع صورة JPG أو PNG أو WebP.';
    if ($s[0] * $s[1] > 50000000 || $s[0] < 300 || $s[1] < 300) return 'مقاس الصورة مش مناسب. استخدم صورة عرضها من 900 لـ 5000 بكسل.';
    @ini_set('memory_limit', '384M');
    $im = @imagecreatefromstring((string) file_get_contents($f['tmp_name']));
    if (!$im) return 'الصورة دي مش بتفتح. جرّب صورة تانية.';
    if ($s[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
        $e = @exif_read_data($f['tmp_name']); $turn = [3 => 180, 6 => -90, 8 => 90][$e['Orientation'] ?? 0] ?? 0;
        if ($turn) $im = imagerotate($im, $turn, 0);
    }
    $w = imagesx($im); $h = imagesy($im); $cw = (int) min($w, $h / 1.4); $ch = (int) min($h, $cw * 1.4); $W = min(900, $cw); $H = (int) round($W * 1.4);
    $o = imagecreatetruecolor($W, $H); imagefill($o, 0, 0, imagecolorallocate($o, 255, 255, 255));
    imagecopyresampled($o, $im, 0, 0, intdiv($w - $cw, 2), intdiv($h - $ch, 2), $W, $H, $cw, $ch);
    $webp = function_exists('imagewebp'); $name = 'up-' . bin2hex(random_bytes(8)) . ($webp ? '.webp' : '.jpg');
    if (!is_dir(UPLOADS)) @mkdir(UPLOADS, 0755, true);
    if (!@($webp ? imagewebp($o, UPLOADS . "/$name", 78) : imagejpeg($o, UPLOADS . "/$name", 82))) return 'السيرفر مش قادر يكتب في فولدر uploads. خلّي صلاحياته 755 أو 775.';
    // the light the place throws on the cabin wall: the average of its brighter parts
    $m = imagecreatetruecolor(12, 16); imagecopyresampled($m, $o, 0, 0, 0, 0, 12, 16, $W, $H); $px = [];
    for ($y = 0; $y < 16; $y++) for ($x = 0; $x < 12; $x++) { $c = imagecolorat($m, $x, $y); $px[] = [($c >> 16) & 255, ($c >> 8) & 255, $c & 255]; }
    usort($px, function ($a, $b) { return array_sum($b) - array_sum($a); }); $px = array_slice($px, 0, 76);
    $avg = []; foreach ([0, 1, 2] as $i) $avg[$i] = array_sum(array_column($px, $i)) / count($px);
    $mean = array_sum($avg) / 3; foreach ($avg as $i => $v) $avg[$i] = max(0, $mean + ($v - $mean) * 1.6);
    $k = 235 / max(1, max($avg)); $rgb = []; foreach ($avg as $v) $rgb[] = (int) min(255, round($v * $k));
    return [$name, vsprintf('#%02x%02x%02x', $rgb)];
}
/** Lets go of uploaded pictures that no trip, and nothing that can still be brought back, is using. */
function photos_tidy() {
    $used = array_column(trips(), 'img'); foreach ((array) file_get('trash', []) as $x) $used[] = $x[1]['img'];
    foreach (glob(UPLOADS . '/up-*') ?: [] as $f) if (preg_match('/^up-[a-f0-9]{16}\.(webp|jpg)$/', basename($f)) && !in_array(basename($f), $used, true) && filemtime($f) < time() - 3600) @unlink($f);
}

/* ---------- what the admin sees on the menu ---------- */
function admin_bar() {
    flash_show(); ?>
<nav class="bar" aria-label="الإدارة">
  <a class="go" href="?admin&amp;edit=new">ضيف رحلة</a>
  <a href="?view">شوفها زي الزوار</a><a href="?admin&amp;password">غيّر كلمة السر</a>
  <form method="post" action="?admin"><?= csrf_field() ?><button name="do" value="logout">خروج</button></form>
</nav>
<?php }
function admin_row($t) { ?>
  <form class="tools" method="post" action="?admin"><?= csrf_field() ?><input type="hidden" name="id" value="<?= h($t['id']) ?>">
    <a href="?admin&amp;edit=<?= h(rawurlencode($t['id'])) ?>">عدّل</a>
    <a href="?admin&amp;edit=new&amp;from=<?= h(rawurlencode($t['id'])) ?>">انسخ</a>
    <button name="do" value="toggle"><?= empty($t['on']) ? 'اظهرها' : 'اخفيها' ?></button>
    <button name="do" value="up" aria-label="طلّع <?= h($t['name']) ?> لفوق">لفوق</button>
    <button name="do" value="down" aria-label="نزّل <?= h($t['name']) ?> لتحت">لتحت</button>
    <button class="del" name="do" value="delete" data-sure="متأكد؟ امسحها">امسح</button>
  </form>
<?php }

/* ---------- pages ---------- */
function form_page($title, $lead, callable $body, $o = []) {
    view_page($title . ' - ' . COMPANY, function () use ($title, $lead, $body) { ?>
  <h1><?= h($title) ?></h1>
<?php if ($lead): ?>  <p class="lead"><?= h($lead) ?></p>
<?php endif; ?></header>
<?php flash_show(); $body(); }, $o + ['admin' => true, 'class' => 'form']);
    return true;
}
function err($e) { if ($e) echo '<p class="err" role="alert">' . h($e) . '</p>'; }

function page_setup($e = '', $name = '') {
    return form_page('أهلا بيك', 'اختار اسم المستخدم وكلمة السر اللي هتدخل بيهم تضيف الرحلات. الخطوة دي مرة واحدة بس.', function () use ($e, $name) { ?>
<form method="post" action="?admin" class="card"><?php err($e); echo csrf_field(); ?>
  <label>اسم المستخدم<input type="text" name="user" value="<?= h($name) ?>" autocomplete="username" required maxlength="40"></label>
  <label>كلمة السر<small>8 حروف أو أرقام على الأقل</small><input type="password" name="pass" autocomplete="new-password" required minlength="8"></label>
  <label>كلمة السر مرة كمان<input type="password" name="pass2" autocomplete="new-password" required minlength="8"></label>
  <button class="go" name="do" value="setup">ابدأ</button>
</form>
<?php });
}
function page_login($e = '', $name = '') {
    return form_page('دخول الإدارة', '', function () use ($e, $name) { ?>
<form method="post" action="?admin" class="card"><?php err($e); echo csrf_field(); ?>
  <label>اسم المستخدم<input type="text" name="user" value="<?= h($name) ?>" autocomplete="username" required maxlength="40"></label>
  <label>كلمة السر<input type="password" name="pass" autocomplete="current-password" required></label>
  <button class="go" name="do" value="login">ادخل</button>
  <a class="back" href="./">ارجع للجدول</a>
</form>
<?php });
}
function page_password($e = '') {
    return form_page('كلمة السر', 'لما تغيّرها، أي جهاز تاني داخل بالقديمة هيخرج.', function () use ($e) { ?>
<form method="post" action="?admin" class="card"><?php err($e); echo csrf_field(); ?>
  <label>كلمة السر الحالية<input type="password" name="old" autocomplete="current-password" required></label>
  <label>كلمة السر الجديدة<small>8 حروف أو أرقام على الأقل</small><input type="password" name="pass" autocomplete="new-password" required minlength="8"></label>
  <label>الجديدة مرة كمان<input type="password" name="pass2" autocomplete="new-password" required minlength="8"></label>
  <button class="go" name="do" value="password">غيّرها</button>
  <a class="back" href="?admin">ارجع للجدول</a>
</form>
<?php });
}

function level_row($i, $l) { ?>
  <fieldset class="lev"><legend class="vh">مستوى</legend>
    <label>الفندق أو المستوى<input type="text" name="level[<?= $i ?>][a]" value="<?= h($l['a']) ?>" maxlength="80"></label>
    <label>سطر تاني لو فيه<input type="text" name="level[<?= $i ?>][b]" value="<?= h($l['b']) ?>" maxlength="80" placeholder="المدينة: أوديست"></label>
    <div class="three"><?php foreach ([0, 1, 2] as $k): ?><label><span data-room="<?= $k ?>"></span><input type="text" inputmode="numeric" name="level[<?= $i ?>][p][<?= $k ?>]" value="<?= !empty($l['p'][$k]) ? money($l['p'][$k]) : '' ?>" maxlength="12"></label><?php endforeach; ?></div>
    <button type="button" class="rm">شيل السطر ده</button>
  </fieldset>
<?php }

function page_edit($id, $t = null, $e = '') {
    $new = $id === 'new';
    if (!$t) {
        if ($new && isset($_GET['from']) && is_string($_GET['from'])) { $t = trip_find($_GET['from']); if ($t) { $t['name'] .= ' (نسخة)'; $t['id'] = ''; } }
        elseif (!$new) { $t = trip_find($id); if (!$t) { flash('الرحلة دي مش موجودة.', false); return go(); } }
    }
    $t = ($t ?: []) + ['id' => '', 'cat' => SECTIONS[0], 'name' => '', 'badge' => '', 'brief' => '', 'date' => '', 'days' => '', 'air' => '', 'route' => '', 'stay' => '', 'levelLabel' => 'الفندق', 'rooms' => ['رباعي', 'ثلاثي', 'ثنائي'], 'cur' => 'جنيه', 'levels' => [], 'child' => 0, 'infant' => 0, 'includes' => [], 'notes' => [], 'img' => 'haram', 'glow' => '#ffe3c4', 'place' => '', 'on' => true];
    $cats = array_values(array_unique(array_merge(SECTIONS, array_column(trips(), 'cat'), [$t['cat']])));
    $own = strpos($t['img'], 'up-') === 0;
    return form_page($new ? 'رحلة جديدة' : 'تعديل الرحلة', 'اسم الرحلة بس هو اللي لازم. أي خانة تسيبها فاضية مش هتظهر للزوار.', function () use ($t, $new, $cats, $own, $e) { ?>
<form method="post" action="?admin" enctype="multipart/form-data" class="edit"><?php err($e); echo csrf_field(); ?>
  <input type="hidden" name="id" value="<?= $new ? '' : h($t['id']) ?>">
  <section>
    <label>اسم الرحلة<input type="text" name="name" value="<?= h($t['name']) ?>" required maxlength="60" placeholder="عمرة 10 أيام"></label>
    <div class="two">
      <label>القسم<select name="cat"><?php foreach ($cats as $c): ?><option<?= $c === $t['cat'] ? ' selected' : '' ?>><?= h($c) ?></option><?php endforeach; ?></select></label>
      <label>أو قسم جديد<input type="text" name="cat2" maxlength="40" placeholder="شهر عسل"></label>
    </div>
    <div class="two">
      <label>تاريخ السفر<small>بعد ما يعدّي، الرحلة بتختفي لوحدها</small><input type="date" name="date" value="<?= h($t['date']) ?>"></label>
      <label>المدة<small>زي ما هتتكتب للزائر</small><input type="text" name="days" value="<?= h($t['days']) ?>" maxlength="40" placeholder="10 أيام"></label>
    </div>
    <div class="two">
      <label>الطيران<input type="text" name="air" value="<?= h($t['air']) ?>" maxlength="80"></label>
      <label>خط السير<input type="text" name="route" value="<?= h($t['route']) ?>" maxlength="120"></label>
    </div>
    <div class="two">
      <label>الإقامة<input type="text" name="stay" value="<?= h($t['stay']) ?>" maxlength="120" placeholder="4 ليالي في مكة وليلتين في المدينة"></label>
      <label>كلمة جنب الاسم<input type="text" name="badge" value="<?= h($t['badge']) ?>" maxlength="24" placeholder="أوفر سعر"></label>
    </div>
    <label>سطر يوصف الرحلة<input type="text" name="brief" value="<?= h($t['brief']) ?>" maxlength="240"></label>
  </section>
  <section>
    <h2>الأسعار</h2>
    <p class="hint">لو سبتها فاضية، الجدول هيكتب «السعر على الواتساب».</p>
    <div class="three rooms"><?php foreach ([0, 1, 2] as $k): ?><label>نوع الغرفة <?= $k + 1 ?><input type="text" name="room[<?= $k ?>]" value="<?= h($t['rooms'][$k] ?? '') ?>" maxlength="24"></label><?php endforeach; ?></div>
    <div class="levs"><?php foreach ($t['levels'] ?: [['a' => '', 'b' => '', 'p' => []]] as $i => $l) level_row($i, $l); ?></div>
    <template><?php level_row('N', ['a' => '', 'b' => '', 'p' => []]); ?></template>
    <button type="button" class="add">زوّد فندق أو مستوى</button>
    <div class="two">
      <label>عنوان العمود الأول<input type="text" name="levelLabel" value="<?= h($t['levelLabel']) ?>" maxlength="30"></label>
      <label>العملة<select name="cur"><?php foreach (['جنيه', 'دولار', 'ريال', 'يورو'] as $c): ?><option<?= $c === $t['cur'] ? ' selected' : '' ?>><?= $c ?></option><?php endforeach; ?></select></label>
    </div>
    <div class="two">
      <label>سعر الطفل<input type="text" inputmode="numeric" name="child" value="<?= $t['child'] ? money($t['child']) : '' ?>" maxlength="12"></label>
      <label>سعر الرضيع<input type="text" inputmode="numeric" name="infant" value="<?= $t['infant'] ? money($t['infant']) : '' ?>" maxlength="12"></label>
    </div>
  </section>
  <section>
    <h2>الصورة اللي في الشباك</h2>
    <div class="pics"><?php if ($own): ?><label><input type="radio" name="img" value="<?= h($t['img']) ?>" data-light="<?= h($t['glow']) ?>" checked><img src="<?= h(trip_img($t)) ?>" alt="صورتك الحالية"></label><?php endif;
      foreach (PICTURES as $k => $n): ?><label><input type="radio" name="img" value="<?= $k ?>" data-light="<?= PICTURE_GLOW[$k] ?>"<?= $k === $t['img'] ? ' checked' : '' ?>><img src="assets/img/<?= $k ?>.webp" alt="<?= h($n) ?>" loading="lazy"></label><?php endforeach; ?></div>
    <label class="file"><span>أو ارفع صورة من عندك</span><input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>
    <div class="crop" hidden><p class="hint">دوس على أهم حاجة في الصورة علشان تيجي في نص الشباك.</p><canvas></canvas></div>
    <label>المكان اللي في الصورة<input type="text" name="place" value="<?= h($t['place']) ?>" maxlength="60" placeholder="المسجد الحرام، مكة المكرمة"></label>
  </section>
  <section>
    <h2>التفاصيل</h2>
    <label>السعر شامل<small>كل حاجة في سطر</small><textarea name="includes" rows="5"><?= h(implode("\n", $t['includes'])) ?></textarea></label>
    <label>ملاحظات قبل الحجز<small>كل ملاحظة في سطر</small><textarea name="notes" rows="5"><?= h(implode("\n", $t['notes'])) ?></textarea></label>
    <label class="check"><input type="checkbox" name="on" value="1"<?= $t['on'] ? ' checked' : '' ?>> ظاهرة للزوار</label>
  </section>
  <div class="send"><a class="back" href="?admin">ارجع من غير حفظ</a><button class="go" name="do" value="save"><?= $new ? 'ضيفها للجدول' : 'احفظ التعديل' ?></button></div>
</form>
<?php }, ['img' => trip_img($t), 'glow' => $t['glow']]);
}
