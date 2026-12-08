<?php
// Copy to config.php (or, better, to a folder outside public_html and set ARCANUM_CONFIG to its path). Never commit config.php.
return [
  // MySQL in production (hPanel → Databases). For local development leave 'dsn' as SQLite.
  'dsn'      => 'sqlite:' . __DIR__ . '/../.data/arcanum.sqlite',
  // 'dsn'   => 'mysql:host=localhost;dbname=u123_arcanum;charset=utf8mb4',
  'db_user'  => '',
  'db_pass'  => '',

  'site_url' => 'http://127.0.0.1:8787',          // final domain, no trailing slash
  'timezone' => 'Europe/Madrid',                   // days and weeks for the free limits and the daily horoscope
  'public_dir' => __DIR__ . '/../web/dist',        // in production: the public_html folder (cron patches the static horoscope pages)
  'secure_cookies' => false,                       // true in production (HTTPS)

  'mail_from' => 'ARCANUM <no-reply@arcanum.example>',
  'mail_enabled' => false,                         // false: emails are written to .data/mail.log instead of sent

  'cron_key' => 'change-me',                       // /api/tasks/horoscopes?key=… if the cron is called over HTTP

  // Optional external horoscope source (PLAN §6). null = built-in generator (Moon sign + phrase banks, no LLM).
  'horoscope_source' => null,
];
