<?php
// ARCANUM API core: config, PDO, JSON responses, session + CSRF, current user, small helpers. PLAN §3, §12.
declare(strict_types=1);
ini_set('display_errors', '0');   // errors go to the log, never into the JSON
error_reporting(E_ALL);

function cfg(?string $key = null) {
  static $c = null;
  if ($c === null) {
    $file = getenv('ARCANUM_CONFIG') ?: dirname(__DIR__) . '/config.php';
    if (!is_file($file)) { http_response_code(500); exit('{"error":"config_missing"}'); }
    $c = require $file;
    date_default_timezone_set('UTC');
  }
  return $key === null ? $c : ($c[$key] ?? null);
}

function db(): PDO {
  static $pdo = null;
  if ($pdo) return $pdo;
  $dsn = cfg('dsn');
  $pdo = new PDO($dsn, cfg('db_user') ?: null, cfg('db_pass') ?: null, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
  ]);
  if (str_starts_with($dsn, 'sqlite:')) {
    $pdo->exec('PRAGMA foreign_keys = ON');
    $pdo->exec(file_get_contents(__DIR__ . '/schema.sqlite.sql'));
  }
  return $pdo;
}
function q(string $sql, array $args = []): PDOStatement { $st = db()->prepare($sql); $st->execute($args); return $st; }
function now(): string { return gmdate('Y-m-d H:i:s'); }

// ---------- responses
function json_out(array $data, int $code = 200): never {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  header('X-Content-Type-Options: nosniff');
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}
function fail(string $error, int $code = 400, array $extra = []): never { json_out(['error' => $error] + $extra, $code); }
function body(): array {
  static $b = null;
  if ($b === null) { $raw = file_get_contents('php://input') ?: ''; $b = json_decode($raw, true); if (!is_array($b)) $b = []; }
  return $b;
}
function str_in(string $k, int $max = 255): string { $v = body()[$k] ?? ''; return is_string($v) ? mb_substr(trim($v), 0, $max) : ''; }
function lang_in(): string { $l = $_GET['lang'] ?? body()['lang'] ?? 'es'; return $l === 'en' ? 'en' : 'es'; }

// ---------- session, CSRF
function session_boot(): void {
  if (session_status() === PHP_SESSION_ACTIVE) return;
  session_name('arc_sid');
  session_set_cookie_params(['lifetime' => 60 * 60 * 24 * 30, 'path' => '/', 'secure' => (bool) cfg('secure_cookies'), 'httponly' => true, 'samesite' => 'Lax']);
  ini_set('session.use_strict_mode', '1');
  ini_set('session.gc_maxlifetime', (string) (60 * 60 * 24 * 30));
  session_start();
  if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
}
function csrf_check(): void {
  if (in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD', 'OPTIONS'], true)) return;
  $t = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
  if (!is_string($t) || !hash_equals($_SESSION['csrf'] ?? '', $t)) fail('csrf', 403);
}
function user(): ?array {
  static $u = false;
  if ($u !== false) return $u;
  $id = $_SESSION['uid'] ?? null;
  $u = $id ? (q('SELECT id, email, name, locale, email_verified_at, created_at FROM users WHERE id = ?', [$id])->fetch() ?: null) : null;
  return $u;
}
function need_user(): array { $u = user(); if (!$u) fail('auth_required', 401); return $u; }
function login_as(int $id): void { session_regenerate_id(true); $_SESSION['uid'] = $id; $_SESSION['csrf'] = bin2hex(random_bytes(32)); }

// Anonymous visitor id (random, httpOnly) so free limits also apply without an account
function anon_id(): string {
  $a = $_COOKIE['arc_anon'] ?? '';
  if (!preg_match('/^[a-f0-9]{32}$/', $a)) {
    $a = bin2hex(random_bytes(16));
    setcookie('arc_anon', $a, ['expires' => time() + 60 * 60 * 24 * 400, 'path' => '/', 'secure' => (bool) cfg('secure_cookies'), 'httponly' => true, 'samesite' => 'Lax']);
  }
  return $a;
}
function client_ip(): string { return substr($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0', 0, 45); }

// Local day/week boundaries (config timezone) expressed in UTC, for the free limits
function local_period_start(string $period): string {
  $tz = new DateTimeZone(cfg('timezone') ?: 'Europe/Madrid');
  $d = new DateTime('now', $tz);
  $d->setTime(0, 0);
  if ($period === 'week') $d->modify('monday this week');
  $d->setTimezone(new DateTimeZone('UTC'));
  return $d->format('Y-m-d H:i:s');
}
function local_today(): string { return (new DateTime('now', new DateTimeZone(cfg('timezone') ?: 'Europe/Madrid')))->format('Y-m-d'); }

function data_json(string $name): array {
  static $cache = [];
  return $cache[$name] ??= json_decode(file_get_contents(dirname(__DIR__) . "/data/$name.json"), true);
}

// ---------- mail (Hostinger SMTP through PHP mail(); logged to a file when disabled)
function send_mail(string $to, string $subject, string $text): void {
  if (!cfg('mail_enabled')) {
    $dir = dirname(__DIR__, 2) . '/.data';
    @mkdir($dir, 0775, true);
    file_put_contents("$dir/mail.log", "--- " . now() . "\nTo: $to\nSubject: $subject\n\n$text\n\n", FILE_APPEND);
    return;
  }
  $headers = "From: " . cfg('mail_from') . "\r\nContent-Type: text/plain; charset=utf-8\r\nMIME-Version: 1.0";
  @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $text, $headers);
}
