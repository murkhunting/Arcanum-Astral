<?php
// ARCANUM JSON API. Every request goes through here (.htaccess). Routes: see the table below.
declare(strict_types=1);
require __DIR__ . '/lib/core.php';
require __DIR__ . '/lib/tarot_engine.php';
require __DIR__ . '/lib/horoscope.php';

set_exception_handler(function (Throwable $e) {
  error_log('[arcanum] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
  fail('server_error', 500);
});

$method = $_SERVER['REQUEST_METHOD'];
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$route = trim(preg_replace('#^.*?/api/#', '', $uri), '/');

if ($route === 'tasks/horoscopes') { require __DIR__ . '/cron/fetch_horoscopes.php'; exit; }

session_boot();
csrf_check();

// ---------------------------------------------------------------- helpers
function public_user(array $u): array { return ['id' => (int) $u['id'], 'email' => $u['email'], 'name' => $u['name'], 'locale' => $u['locale'], 'verified' => !empty($u['email_verified_at'])]; }
function valid_email(string $e): bool { return (bool) filter_var($e, FILTER_VALIDATE_EMAIL) && strlen($e) <= 190; }
function new_token(int $uid, string $kind, int $hours): string {
  $t = bin2hex(random_bytes(32));
  q('INSERT INTO email_tokens (user_id, kind, token_hash, expires_at) VALUES (?,?,?,?)', [$uid, $kind, hash('sha256', $t), gmdate('Y-m-d H:i:s', time() + $hours * 3600)]);
  return $t;
}
function use_token(string $t, string $kind): ?int {
  $row = q('SELECT id, user_id, expires_at, used_at FROM email_tokens WHERE token_hash = ? AND kind = ?', [hash('sha256', $t), $kind])->fetch();
  if (!$row || $row['used_at'] || $row['expires_at'] < now()) return null;
  q('UPDATE email_tokens SET used_at = ? WHERE id = ?', [now(), $row['id']]);
  return (int) $row['user_id'];
}
function link_to(string $lang, string $page, string $token): string {
  $p = ['verify' => ['es' => '/es/entrar/?verificar=', 'en' => '/en/login/?verify='], 'reset' => ['es' => '/es/recuperar/?token=', 'en' => '/en/reset/?token=']];
  return cfg('site_url') . $p[$page][$lang] . $token;
}
function send_verify(array $u): void {
  $L = $u['locale'] === 'en' ? 'en' : 'es';
  $url = link_to($L, 'verify', new_token((int) $u['id'], 'verify', 48));
  send_mail($u['email'], $L === 'es' ? 'Confirma tu email en ARCANUM' : 'Confirm your email at ARCANUM',
    $L === 'es' ? "Hola {$u['name']}:\n\nConfirma tu dirección abriendo este enlace (caduca en 48 horas):\n$url\n\nSi no te has registrado en ARCANUM, ignora este mensaje." :
                  "Hi {$u['name']},\n\nConfirm your address by opening this link (valid for 48 hours):\n$url\n\nIf you did not sign up for ARCANUM, ignore this message.");
}
function claim_anon(int $uid): void { if (preg_match('/^[a-f0-9]{32}$/', $_COOKIE['arc_anon'] ?? '')) q('UPDATE readings SET user_id = ? WHERE anon_id = ? AND user_id IS NULL', [$uid, $_COOKIE['arc_anon']]); }

// Free limits (PLAN §7.1): one card per day, three cards per week, Celtic cross with credits (1 on sign-up).
function quota(?array $u): array {
  $anon = anon_id();
  $who = $u ? '(user_id = ? OR anon_id = ?)' : 'anon_id = ?';
  $args = $u ? [$u['id'], $anon] : [$anon];
  $count = fn(string $type, string $since) => (int) q("SELECT COUNT(*) FROM readings WHERE $who AND spread_type = ? AND created_at >= ?", [...$args, $type, $since])->fetchColumn();
  $credits = fn(string $kind) => $u ? (int) q('SELECT COALESCE(SUM(credits),0) FROM entitlements WHERE user_id = ? AND kind = ? AND (expires_at IS NULL OR expires_at > ?)', [$u['id'], $kind, now()])->fetchColumn() : 0;
  $one = $count('one', local_period_start('day')) < 1; $three = $count('three', local_period_start('week')) < 1;
  return [
    'one' => ['free' => $one, 'credits' => $credits('one'), 'allowed' => $one || $credits('one') > 0],
    'three' => ['free' => $three, 'credits' => $credits('three'), 'allowed' => $three || $credits('three') > 0],
    'cross' => ['free' => false, 'credits' => $credits('cross'), 'allowed' => $u !== null && $credits('cross') > 0, 'needs_account' => $u === null],
  ];
}
function spend_credit(int $uid, string $kind): void {
  $row = q('SELECT id FROM entitlements WHERE user_id = ? AND kind = ? AND credits > 0 AND (expires_at IS NULL OR expires_at > ?) ORDER BY expires_at IS NULL, expires_at LIMIT 1', [$uid, $kind, now()])->fetch();
  if ($row) q('UPDATE entitlements SET credits = credits - 1 WHERE id = ?', [$row['id']]);
}
function card_brief(int $id, string $L): array {
  $c = data_json('cards')[$id];
  return ['id' => $id, 'name' => $c['name'][$L], 'numeral' => $c['numeral'][$L], 'slug' => $c['slug'][$L], 'motif' => $c['motif'], 'arcana' => $c['arcana'], 'suit' => $c['suit'], 'rank' => $c['rank']];
}
function reading_out(array $r, string $L): array {
  $cards = json_decode($r['cards_json'], true); $reading = json_decode($r['reading_json'], true);
  return ['id' => (int) $r['id'], 'spread' => $r['spread_type'], 'question' => $r['question'], 'note' => $r['note'], 'created_at' => $r['created_at'] . 'Z',
    'positions' => array_map(fn($p) => $p[$L], SPREADS[$r['spread_type']]['pos']),
    'cards' => array_map(fn($d) => card_brief((int) $d['id'], $L) + ['rev' => (bool) $d['rev'], 'pos' => (int) $d['pos']], $cards),
    'reading' => $reading[$L]];
}

// ---------------------------------------------------------------- routes
$u = user();
$m = [];

switch (true) {
  // ---- auth
  case $route === 'auth/me' && $method === 'GET':
    json_out(['user' => $u ? public_user($u) : null, 'csrf' => $_SESSION['csrf']]);

  case $route === 'auth/register' && $method === 'POST':
    $email = strtolower(str_in('email', 190)); $pass = (string) (body()['password'] ?? ''); $name = str_in('name', 100); $loc = lang_in();
    if (!valid_email($email)) fail('email_invalid', 422);
    if (strlen($pass) < 8 || strlen($pass) > 200) fail('password_short', 422);
    if (empty(body()['accept'])) fail('terms_required', 422);
    if (q('SELECT 1 FROM users WHERE email = ?', [$email])->fetch()) fail('email_taken', 409);
    q('INSERT INTO users (email, password_hash, name, locale, created_at) VALUES (?,?,?,?,?)', [$email, password_hash($pass, PASSWORD_DEFAULT), $name, $loc, now()]);
    $id = (int) db()->lastInsertId();
    q('INSERT INTO entitlements (user_id, kind, credits) VALUES (?,?,1)', [$id, 'cross']);   // one free Celtic cross on sign-up
    login_as($id); claim_anon($id);
    $nu = q('SELECT * FROM users WHERE id = ?', [$id])->fetch();
    send_verify($nu);
    json_out(['user' => public_user($nu), 'csrf' => $_SESSION['csrf']], 201);

  case $route === 'auth/login' && $method === 'POST':
    $email = strtolower(str_in('email', 190)); $pass = (string) (body()['password'] ?? '');
    $since = gmdate('Y-m-d H:i:s', time() - 900);
    $tries = (int) q('SELECT COUNT(*) FROM login_attempts WHERE (ip = ? OR email = ?) AND created_at >= ?', [client_ip(), $email, $since])->fetchColumn();
    if ($tries >= 8) fail('too_many_attempts', 429);
    $row = q('SELECT * FROM users WHERE email = ?', [$email])->fetch();
    if (!$row || !password_verify($pass, $row['password_hash'])) {
      q('INSERT INTO login_attempts (ip, email, created_at) VALUES (?,?,?)', [client_ip(), $email, now()]);
      fail('bad_credentials', 401);
    }
    if (password_needs_rehash($row['password_hash'], PASSWORD_DEFAULT)) q('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $row['id']]);
    q('DELETE FROM login_attempts WHERE email = ?', [$email]);
    login_as((int) $row['id']); claim_anon((int) $row['id']);
    json_out(['user' => public_user($row), 'csrf' => $_SESSION['csrf']]);

  case $route === 'auth/logout' && $method === 'POST':
    $_SESSION = []; session_regenerate_id(true); $_SESSION['csrf'] = bin2hex(random_bytes(32));
    json_out(['ok' => true, 'csrf' => $_SESSION['csrf']]);

  case $route === 'auth/verify' && $method === 'POST':
    $id = use_token(str_in('token', 128), 'verify');
    if (!$id) fail('token_invalid', 400);
    q('UPDATE users SET email_verified_at = ? WHERE id = ? AND email_verified_at IS NULL', [now(), $id]);
    json_out(['ok' => true]);

  case $route === 'auth/resend' && $method === 'POST':
    $me = need_user(); if (!$me['email_verified_at']) send_verify($me);
    json_out(['ok' => true]);

  case $route === 'auth/forgot' && $method === 'POST':
    $email = strtolower(str_in('email', 190)); $L = lang_in();
    $row = valid_email($email) ? q('SELECT * FROM users WHERE email = ?', [$email])->fetch() : null;
    if ($row) {
      $url = link_to($L, 'reset', new_token((int) $row['id'], 'reset', 2));
      send_mail($email, $L === 'es' ? 'Cambia tu contraseña de ARCANUM' : 'Reset your ARCANUM password',
        $L === 'es' ? "Para elegir una contraseña nueva abre este enlace (caduca en 2 horas):\n$url\n\nSi no lo has pedido tú, ignora este mensaje." : "To choose a new password open this link (valid for 2 hours):\n$url\n\nIf you did not ask for this, ignore this message.");
    }
    json_out(['ok' => true]);   // same answer whether or not the email exists

  case $route === 'auth/reset' && $method === 'POST':
    $pass = (string) (body()['password'] ?? '');
    if (strlen($pass) < 8 || strlen($pass) > 200) fail('password_short', 422);
    $id = use_token(str_in('token', 128), 'reset');
    if (!$id) fail('token_invalid', 400);
    q('UPDATE users SET password_hash = ?, email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), now(), $id]);
    login_as($id);
    json_out(['ok' => true, 'csrf' => $_SESSION['csrf']]);

  case $route === 'auth/password' && $method === 'POST':
    $me = need_user(); $row = q('SELECT password_hash FROM users WHERE id = ?', [$me['id']])->fetch();
    if (!password_verify((string) (body()['current'] ?? ''), $row['password_hash'])) fail('bad_credentials', 401);
    $pass = (string) (body()['password'] ?? '');
    if (strlen($pass) < 8 || strlen($pass) > 200) fail('password_short', 422);
    q('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $me['id']]);
    json_out(['ok' => true]);

  // ---- profile
  case $route === 'profile' && $method === 'GET':
    $me = need_user();
    $b = q('SELECT * FROM birth_profiles WHERE user_id = ?', [$me['id']])->fetch();
    json_out(['user' => public_user($me), 'birth' => $b ? ['date' => $b['birth_date'], 'time' => $b['birth_time'] ? substr($b['birth_time'], 0, 5) : null, 'timeKnown' => (bool) $b['time_known'], 'place' => $b['place_name'], 'lat' => (float) $b['lat'], 'lon' => (float) $b['lon'], 'tz' => $b['tz'], 'chart' => json_decode($b['chart_json'], true), 'updated_at' => $b['updated_at']] : null,
      'quota' => quota($me)]);

  case $route === 'profile' && $method === 'PUT':
    $me = need_user(); $name = str_in('name', 100); $loc = lang_in();
    q('UPDATE users SET name = ?, locale = ? WHERE id = ?', [$name, $loc, $me['id']]);
    json_out(['ok' => true]);

  case $route === 'profile/birth' && $method === 'PUT':
    $me = need_user(); $c = body()['chart'] ?? null;
    if (!is_array($c) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) ($c['date'] ?? '')) || !is_numeric($c['lat'] ?? null) || !is_numeric($c['lon'] ?? null) || !in_array((string) ($c['tz'] ?? ''), timezone_identifiers_list(), true)) fail('chart_invalid', 422);
    $time = !empty($c['timeKnown']) && preg_match('/^\d{2}:\d{2}$/', (string) ($c['time'] ?? '')) ? $c['time'] . ':00' : null;
    $utc = gmdate('Y-m-d H:i:s', strtotime((string) ($c['utc'] ?? '')) ?: time());
    $json = json_encode($c, JSON_UNESCAPED_UNICODE);
    if (strlen($json) > 200000) fail('chart_invalid', 422);
    q('DELETE FROM birth_profiles WHERE user_id = ?', [$me['id']]);
    q('INSERT INTO birth_profiles (user_id, birth_date, birth_time, time_known, birth_datetime_utc, lat, lon, place_name, tz, chart_json, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
      [$me['id'], $c['date'], $time, $time ? 1 : 0, $utc, (float) $c['lat'], (float) $c['lon'], mb_substr((string) ($c['place'] ?? ''), 0, 190), $c['tz'], $json, now()]);
    json_out(['ok' => true]);

  case $route === 'account' && $method === 'DELETE':
    $me = need_user(); $row = q('SELECT password_hash FROM users WHERE id = ?', [$me['id']])->fetch();
    if (!password_verify((string) (body()['password'] ?? ''), $row['password_hash'])) fail('bad_credentials', 401);
    q('DELETE FROM users WHERE id = ?', [$me['id']]);   // cascades to profile, readings, tokens, credits
    $_SESSION = []; session_regenerate_id(true);
    json_out(['ok' => true]);

  case $route === 'account/export' && $method === 'GET':
    $me = need_user();
    header('Content-Disposition: attachment; filename="arcanum-datos.json"');
    json_out(['user' => public_user($me) + ['created_at' => $me['created_at']],
      'birth_profile' => q('SELECT birth_date, birth_time, time_known, birth_datetime_utc, lat, lon, place_name, tz, chart_json, updated_at FROM birth_profiles WHERE user_id = ?', [$me['id']])->fetch() ?: null,
      'readings' => array_map(fn($r) => reading_out($r, $me['locale'] === 'en' ? 'en' : 'es'), q('SELECT * FROM readings WHERE user_id = ? ORDER BY created_at', [$me['id']])->fetchAll())]);

  // ---- tarot
  case $route === 'tarot/quota' && $method === 'GET':
    json_out(['quota' => quota($u), 'user' => $u ? public_user($u) : null]);

  case $route === 'tarot/draw' && $method === 'POST':
    $spread = (string) (body()['spread'] ?? ''); $L = lang_in(); $question = str_in('question', 255) ?: null;
    if (!isset(SPREADS[$spread])) fail('spread_invalid', 422);
    $qt = quota($u)[$spread];
    if (!$qt['allowed']) fail($spread === 'cross' && !$u ? 'account_required' : 'limit_reached', $spread === 'cross' && !$u ? 401 : 429, ['quota' => quota($u)]);
    if (!$qt['free']) spend_credit((int) $u['id'], $spread);
    $drawn = tarot_draw($spread);
    $reading = tarot_reading($spread, $drawn, random_int(1, 0x7fffffff));
    q('INSERT INTO readings (user_id, anon_id, spread_type, question, cards_json, reading_json, created_at) VALUES (?,?,?,?,?,?,?)',
      [$u['id'] ?? null, anon_id(), $spread, $question, json_encode($drawn), json_encode($reading, JSON_UNESCAPED_UNICODE), now()]);
    $row = q('SELECT * FROM readings WHERE id = ?', [db()->lastInsertId()])->fetch();
    json_out(['reading' => reading_out($row, $L), 'saved' => $u !== null, 'quota' => quota($u)], 201);

  // ---- history
  case $route === 'history' && $method === 'GET':
    $me = need_user(); $L = lang_in();
    $type = $_GET['spread'] ?? ''; $lim = max(1, min(50, (int) ($_GET['limit'] ?? 20))); $off = max(0, (int) ($_GET['offset'] ?? 0));
    $where = 'user_id = ?' . (isset(SPREADS[$type]) ? ' AND spread_type = ?' : ''); $args = isset(SPREADS[$type]) ? [$me['id'], $type] : [$me['id']];
    $total = (int) q("SELECT COUNT(*) FROM readings WHERE $where", $args)->fetchColumn();
    $rows = q("SELECT * FROM readings WHERE $where ORDER BY created_at DESC, id DESC LIMIT $lim OFFSET $off", $args)->fetchAll();
    json_out(['total' => $total, 'items' => array_map(fn($r) => reading_out($r, $L), $rows)]);

  case preg_match('#^history/(\d+)$#', $route, $m) === 1:
    $me = need_user(); $id = (int) $m[1];
    $row = q('SELECT * FROM readings WHERE id = ? AND user_id = ?', [$id, $me['id']])->fetch();
    if (!$row) fail('not_found', 404);
    if ($method === 'GET') json_out(['reading' => reading_out($row, lang_in())]);
    if ($method === 'PATCH') { q('UPDATE readings SET note = ? WHERE id = ?', [str_in('note', 2000) ?: null, $id]); json_out(['ok' => true]); }
    if ($method === 'DELETE') { q('DELETE FROM readings WHERE id = ?', [$id]); json_out(['ok' => true]); }
    fail('method', 405);

  // ---- horoscope
  case $route === 'horoscope/today' && $method === 'GET':
    $L = lang_in(); $day = local_today();
    $rows = array_values(array_filter(horoscope_ensure($day), fn($r) => $r['lang'] === $L));
    json_out(['date' => $day, 'items' => array_map(fn($r) => ['sign' => $r['sign'], 'short' => $r['short'], 'text' => $r['text']], $rows)]);

  case preg_match('#^horoscope/([a-z]+)$#', $route, $m) === 1 && $method === 'GET':
    $L = lang_in(); $day = local_today(); $sign = $m[1];
    if (!in_array($sign, array_column(data_json('signs'), 'id'), true)) fail('not_found', 404);
    foreach (horoscope_ensure($day) as $r) if ($r['sign'] === $sign && $r['lang'] === $L) json_out(['date' => $day, 'sign' => $sign, 'short' => $r['short'], 'text' => $r['text']]);
    fail('not_found', 404);

  default:
    fail('not_found', 404);
}
