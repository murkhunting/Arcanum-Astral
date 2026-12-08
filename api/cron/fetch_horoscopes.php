<?php
// Daily cron (hPanel → Cron Jobs, e.g. 03:30 Europe/Madrid):  php /home/USER/public_html/api/cron/fetch_horoscopes.php
// or over HTTP: /api/tasks/horoscopes?key=CRON_KEY
// 1. Generates and stores today's 12 × 2 horoscopes (idempotent).
// 2. Writes them into the static pages built by Astro, between the <!--horo:…--> markers, so crawlers and AI engines
//    read today's text without JavaScript, with the date in the first line and dateModified in JSON-LD (PLAN §17.2).
// 3. Optionally pings IndexNow (Bing, Yandex…) with the updated URLs.
declare(strict_types=1);
if (!function_exists('cfg')) require __DIR__ . '/../lib/core.php';
if (!function_exists('horoscope_ensure')) require __DIR__ . '/../lib/horoscope.php';

if (PHP_SAPI !== 'cli') {
  if (!hash_equals((string) cfg('cron_key'), (string) ($_GET['key'] ?? ''))) fail('forbidden', 403);
}

function fmt_long_date(string $ymd, string $L): string {
  $t = strtotime("$ymd 12:00 UTC");
  $dn = ['es' => ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], 'en' => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']];
  $mn = ['es' => ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], 'en' => ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']];
  $w = $dn[$L][(int) gmdate('w', $t)]; $d = (int) gmdate('j', $t); $m = $mn[$L][(int) gmdate('n', $t) - 1]; $y = gmdate('Y', $t);
  return $L === 'es' ? "$w, $d de $m de $y" : "$w $d $m $y";
}
function between(string $html, string $tag, string $content): string {
  $re = '#<!--' . preg_quote($tag, '#') . '-->.*?<!--/' . preg_quote($tag, '#') . '-->#s';
  return preg_replace_callback($re, fn() => "<!--$tag-->$content<!--/$tag-->", $html, 1);
}
function esc(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_HTML5, 'UTF-8'); }

$day = local_today();
$rows = horoscope_ensure($day);
$by = []; foreach ($rows as $r) $by[$r['lang']][$r['sign']] = $r;
$signs = data_json('signs');
$base = rtrim((string) cfg('public_dir'), '/');
$site = rtrim((string) cfg('site_url'), '/');
$dirs = ['es' => 'es/horoscopo', 'en' => 'en/horoscope'];
$updated = []; $nowIso = gmdate('c');

foreach (['es', 'en'] as $L) {
  $dateTxt = fmt_long_date($day, $L);
  $moonName = $signs[(int) $by[$L][$signs[0]['id']]['moon_sign']]['name'][$L];
  // index page: one line per sign
  $index = "$base/{$dirs[$L]}/index.html";
  if (is_file($index)) {
    $html = file_get_contents($index);
    $html = between($html, 'horo:date', esc($L === 'es' ? "Horóscopo del $dateTxt · Luna en $moonName" : "Horoscope for $dateTxt · Moon in $moonName"));
    foreach ($signs as $s) $html = between($html, 'horo:short:' . $s['id'], esc($by[$L][$s['id']]['short']));
    file_put_contents($index, $html); $updated[] = "$site/{$dirs[$L]}/";
  }
  // one page per sign
  foreach ($signs as $s) {
    $file = "$base/{$dirs[$L]}/{$s['slug'][$L]}/index.html";
    if (!is_file($file)) continue;
    $h = $by[$L][$s['id']];
    $html = file_get_contents($file);
    $html = between($html, 'horo:date', esc($dateTxt));
    $html = between($html, 'horo:text', '<p>' . esc($h['text']) . '</p>');
    $ld = ['@context' => 'https://schema.org', '@type' => 'Article', 'headline' => ($L === 'es' ? "Horóscopo de {$s['name']['es']} hoy, $dateTxt" : "{$s['name']['en']} horoscope today, $dateTxt"),
      'datePublished' => $day, 'dateModified' => $nowIso, 'inLanguage' => $L, 'articleBody' => $h['text'],
      'author' => ['@type' => 'Organization', 'name' => 'ARCANUM'], 'publisher' => ['@type' => 'Organization', 'name' => 'ARCANUM'], 'mainEntityOfPage' => "$site/{$dirs[$L]}/{$s['slug'][$L]}/"];
    $html = between($html, 'horo:ld', '<script type="application/ld+json">' . json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . '</script>');
    file_put_contents($file, $html); $updated[] = "$site/{$dirs[$L]}/{$s['slug'][$L]}/";
  }
}

// IndexNow (optional): set 'indexnow_key' in config and upload /{key}.txt containing the key
if (cfg('indexnow_key') && $updated && function_exists('curl_init')) {
  $ch = curl_init('https://api.indexnow.org/indexnow');
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10, CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_POSTFIELDS => json_encode(['host' => parse_url($site, PHP_URL_HOST), 'key' => cfg('indexnow_key'), 'urlList' => $updated])]);
  curl_exec($ch); curl_close($ch);
}

$msg = "horoscopes $day: " . count($rows) . " rows, " . count($updated) . " pages updated";
if (PHP_SAPI === 'cli') echo $msg, "\n"; else json_out(['ok' => true, 'message' => $msg]);
