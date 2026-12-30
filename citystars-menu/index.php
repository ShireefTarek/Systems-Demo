<?php
/*
 * جدول رحلات سيتي ستارز تورز
 * الزوار بيشوفوا الجدول، واللي معاه كلمة السر يضيف ويعدّل ويمسح من index.php?admin
 */
const CST = 1;
date_default_timezone_set('Africa/Cairo');
require __DIR__ . '/config.php';
require __DIR__ . '/inc/lib.php';
require __DIR__ . '/inc/auth.php';
require __DIR__ . '/inc/view.php';

const PREVIEW = PHP_SAPI === 'cli';   // php index.php > index.html makes a still copy of the public page

if (!PREVIEW) {
    header('Content-Type: text/html; charset=utf-8');
    header_remove('X-Powered-By');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header("Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");

    $wantsAdmin = isset($_GET['admin']) || $_SERVER['REQUEST_METHOD'] === 'POST' || isset($_COOKIE[SESSION]);
    if ($wantsAdmin || !has_account()) {
        header('Cache-Control: no-store');
        session_open();
        require __DIR__ . '/inc/admin.php';
        if (admin_route()) exit;
    }
}
view_menu(PREVIEW ? false : signed_in());
