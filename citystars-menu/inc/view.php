<?php
if (!defined('CST')) { http_response_code(404); exit; }

const ICON_WA = '<svg class="wa" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>';

function asset($p) { $f = __DIR__ . '/../' . $p; return $p . '?v=' . substr(md5((string) @filemtime($f) . @filesize($f)), 0, 6); }

/** The small copy of a window picture that phones download, as srcset attributes. */
function small($p) { $m = preg_replace('/\.webp$/', '-m.webp', $p); return $m !== $p && is_file(__DIR__ . '/../' . $m) ? ' srcset="' . h($m) . ' 620w,' . h($p) . ' 900w" sizes="(max-width:820px) 40vw,900px"' : ''; }

/** The full address of this folder, for the picture WhatsApp shows with the link. */
function here() {
    if (PREVIEW) return 'https://shireeftarek.github.io/Systems-Demo/citystars-menu/';
    $host = $_SERVER['HTTP_HOST'] ?? ''; if (!preg_match('/^[a-z0-9.-]+(:\d+)?$/i', $host)) return '';
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https://' : 'http://') . $host . rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/') . '/';
}

/** The page around everything: the cabin wall, the window, and the sheet of paper the content is printed on. */
function view_page($title, callable $body, $o = []) {
    $o += ['img' => asset('assets/img/haram.webp'), 'glow' => '#ffe3c4', 'admin' => false, 'desc' => '', 'class' => ''];
    ?><!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title><?= h($title) ?></title>
<?php if ($o['desc']): ?><meta name="description" content="<?= h($o['desc']) ?>">
<meta property="og:title" content="<?= h($title) ?>">
<meta property="og:description" content="<?= h($o['desc']) ?>">
<meta property="og:locale" content="ar_EG">
<meta property="og:type" content="website">
<?php if ($u = here()): ?><meta property="og:image" content="<?= h($u) ?>assets/img/share.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<?php endif; ?><?php endif; if ($o['admin'] || PREVIEW): ?><meta name="robots" content="noindex">
<?php endif; ?>
<meta name="theme-color" content="#111b4b">
<link rel="icon" href="assets/img/icon.png">
<link rel="preload" href="assets/fonts/aref-700-ar.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/alexandria-ar.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/img/cabin.webp" as="image">
<link rel="stylesheet" href="<?= h(asset('assets/style.css')) ?>">
<noscript><style>.shade{display:none}.more{grid-template-rows:1fr}.more>.in{visibility:visible}.step{display:none}</style></noscript>
</head>
<body class="<?= h($o['class']) ?>" style="--light:<?= h($o['glow']) ?>">
<div class="cabin" aria-hidden="true">
  <div class="patch">
    <div class="hole"><div class="view"><img src="<?= h($o['img']) ?>"<?= small($o['img']) ?> alt="" width="900" height="1260"></div><p class="place"></p><div class="cloud"></div><div class="shade"></div></div>
    <div class="wall"></div><div class="glow"></div>
  </div>
</div>
<main class="paper">
<header class="top">
  <a class="logo" href="./"><img src="assets/img/logo.webp" alt="<?= h(COMPANY) ?>" width="369" height="192"></a>
<?php $body(); ?>
</main>
<script src="<?= h(asset('assets/app.js')) ?>" defer></script>
<?php if ($o['admin']): ?><script src="<?= h(asset('assets/admin.js')) ?>" defer></script>
<?php endif; ?>
</body>
</html>
<?php
}

function view_menu($admin) {
    $all = trips();
    $trips = $admin ? $all : array_values(array_filter($all, 'trip_visible'));
    $first = null;
    foreach ($trips as $t) if (trip_visible($t)) { $first = $t; break; }
    $first = $first ?: ($trips[0] ?? null);
    view_page('جدول رحلات ' . COMPANY, function () use ($trips, $admin) {
        ?>
  <h1>جدول الرحلات</h1>
  <p class="lead">اختار رحلتك وابعتهالنا على الواتساب بضغطة، وإحنا نكمّل معاك الحجز.</p>
</header>
<?php if ($admin) admin_bar(); ?>
<?php if (!$trips): ?>
<section class="empty"><p><?= $admin ? 'الجدول فاضي. دوس «ضيف رحلة» علشان تبدأ.' : 'بنجهّز الرحلات الجديدة. ابعتلنا على الواتساب ونقولك المتاح دلوقتي.' ?></p></section>
<?php endif;
        foreach (sections($trips) as $name => $list): ?>
<section class="sec">
  <h2><?= h($name) ?></h2>
<?php foreach ($list as $t) view_trip($t, $admin); ?>
</section>
<?php endforeach; ?>
<footer class="foot">
  <p class="ask">مش لاقي اللي في بالك؟ <a href="<?= h(wa('السلام عليكم، عندي سؤال عن رحلة مش موجودة في الجدول.')) ?>" target="_blank" rel="noopener">اسألنا على الواتساب</a></p>
  <address><?= h(ADDRESS) ?><br><a href="tel:<?= h(PHONE) ?>" dir="ltr"><?= h(PHONE) ?></a></address>
  <p class="small"><span><?= h(LICENSE) ?></span><a href="<?= h(FACEBOOK) ?>" target="_blank" rel="noopener">فيسبوك</a><a href="<?= h(INSTAGRAM) ?>" target="_blank" rel="noopener">إنستجرام</a><?php if (!$admin && !PREVIEW): ?><a href="?admin" rel="nofollow">دخول الإدارة</a><?php endif; ?></p>
</footer>
<?php
    }, [
        'img' => $first ? trip_img($first) : 'assets/img/haram.webp', 'glow' => $first['glow'] ?? '#ffe3c4', 'admin' => $admin,
        'class' => 'menu' . ($admin ? ' is-admin' : ''),
        'desc' => 'رحلات عمرة وسفر من ' . COMPANY . ' بالمواعيد والأسعار. اختار رحلتك وابعتها على الواتساب.',
    ]);
}

function view_trip($t, $admin) {
    $from = trip_from($t); $rooms = trip_rooms($t); $id = $t['id']; $expired = trip_expired($t);
    $off = $admin && !trip_visible($t);
    $line = [];
    if ($t['date'] !== '') $line[] = day($t['date']);
    if ($t['days'] !== '' && mb_strpos($t['name'], $t['days']) === false) $line[] = $t['days'];
    if ($t['air'] !== '') $line[] = $t['air']; elseif ($t['route'] !== '') $line[] = $t['route'];
    if (!$line && $t['brief'] !== '') $line[] = rtrim($t['brief'], '.');
    $json = ['name' => $t['name'], 'date' => $t['date'] !== '' ? day_full($t['date']) : '', 'days' => $t['days'], 'air' => $t['air'], 'route' => $t['route'], 'stay' => $t['stay'],
        'label' => $t['levelLabel'], 'cur' => $t['cur'], 'rooms' => $t['rooms'], 'levels' => $t['levels'], 'child' => (int) $t['child'], 'infant' => (int) $t['infant']];
    ?>
<article class="trip<?= $off ? ' is-off' : '' ?>" id="<?= h($id) ?>" data-img="<?= h(trip_img($t)) ?>" data-light="<?= h($t['glow']) ?>" data-place="<?= h($t['place']) ?>" data-trip="<?= h(json_encode($json, JSON_UNESCAPED_UNICODE)) ?>">
  <h3><button class="row" type="button" aria-expanded="false" aria-controls="p-<?= h($id) ?>">
    <span class="name"><?= h($t['name']) ?><?php if ($t['badge'] !== ''): ?> <em><?= h($t['badge']) ?></em><?php endif; ?></span>
    <span class="dots"></span>
    <span class="price"><?php if ($from): ?><small>من</small> <b><?= money($from) ?></b> <small><?= h($t['cur']) ?></small><?php else: ?><small>السعر على الواتساب</small><?php endif; ?></span>
    <span class="line"><?php foreach ($line as $x): ?><span><?= h($x) ?></span><?php endforeach; if ($t['badge'] !== ''): ?><em aria-hidden="true"><?= h($t['badge']) ?></em><?php endif; ?></span>
  </button></h3>
<?php if ($off): ?>  <p class="offnote"><?= $expired ? 'معادها عدّى، فمش ظاهرة للزوار' : 'مخفية عن الزوار' ?></p>
<?php endif; if ($admin) admin_row($t); ?>
  <div class="more" id="p-<?= h($id) ?>"><div class="in">
<?php if ($t['brief'] !== '' && $t['date'] !== ''): ?>    <p class="brief"><?= h($t['brief']) ?></p>
<?php endif;
    $facts = array_filter(['السفر' => $t['date'] !== '' ? day_full($t['date']) : '', 'المدة' => $t['days'], 'الطيران' => $t['air'], 'خط السير' => $t['route'], 'الإقامة' => $t['stay']], 'strlen');
    if ($facts): ?>    <dl class="facts"><?php foreach ($facts as $k => $v): ?><div><dt><?= h($k) ?></dt><dd><?= h($v) ?></dd></div><?php endforeach; ?></dl>
<?php endif;
    if ($from): $least = null; ?>
    <table class="prices">
      <caption>دوس على السعر اللي يناسبك. الأسعار للفرد بال<?= h($t['cur']) ?>.</caption>
      <thead><tr><th scope="col"><?= h($t['levelLabel']) ?></th><?php foreach ($rooms as $r): ?><th scope="col"><?= h($r) ?></th><?php endforeach; ?></tr></thead>
      <tbody>
<?php foreach ($t['levels'] as $li => $l): ?>        <tr><th scope="row"><?= h($l['a'] !== '' ? $l['a'] : $t['name']) ?><?php if ($l['b'] !== ''): ?><i><?= h($l['b']) ?></i><?php endif; ?></th><?php
        foreach ($rooms as $ri => $r): $p = (int) ($l['p'][$ri] ?? 0); $on = $p === $from && $least === null; if ($on) $least = 1;
        ?><td><?php if ($p): ?><label><input type="radio" name="r-<?= h($id) ?>" value="<?= $li . '-' . $ri ?>"<?= $on ? ' checked' : '' ?>><span><?= money($p) ?></span></label><?php endif; ?></td><?php endforeach; ?></tr>
<?php endforeach; ?>      </tbody>
    </table>
<?php endif; ?>
    <div class="who">
      <?php view_step('adults', 'كبار', $from ? '' : null, 1, 1); if ($t['child']) view_step('child', 'أطفال', money($t['child']) . ' للطفل'); if ($t['infant']) view_step('infant', 'رضّع', money($t['infant']) . ' للرضيع'); ?>
<?php if ($t['date'] === ''): ?>      <label class="when"><span>السفر امتى؟</span><select><option value="">لسه مش محدد</option><?php $y = (int) date('Y'); $m = (int) date('n'); for ($k = 0; $k < 9; $k++) { $q = ($m - 1 + $k) % 12 + 1; $yy = $y + intdiv($m - 1 + $k, 12); ?><option><?= MONTHS[$q] . ' ' . $yy ?></option><?php } ?></select></label>
<?php endif; ?>    </div>
<?php if ($t['includes']): ?>    <p class="inc"><b>السعر شامل</b> <?= h(implode('، ', $t['includes'])) ?>.</p>
<?php endif; if ($t['notes']): ?>    <details class="notes"><summary>ملاحظات قبل الحجز</summary><ul><?php foreach ($t['notes'] as $n): ?><li><?= h($n) ?></li><?php endforeach; ?></ul></details>
<?php endif; ?>
    <div class="send"><p class="sum" aria-live="polite"></p><a class="go" href="<?= h(wa(trip_message($t))) ?>" target="_blank" rel="noopener"><?= ICON_WA ?><span>ابعتها على الواتساب</span></a></div>
  </div></div>
</article>
<?php
}

function view_step($key, $label, $hint = '', $val = 0, $min = 0) { ?><div class="step" data-k="<?= $key ?>" data-min="<?= $min ?>"><span class="lab"><?= $label ?><?php if ($hint): ?><small><?= h($hint) ?></small><?php endif; ?></span><button type="button" data-d="-1" aria-label="قلّل <?= $label ?>">−</button><output><?= $val ?></output><button type="button" data-d="1" aria-label="زوّد <?= $label ?>">+</button></div><?php }
