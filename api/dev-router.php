<?php
// Local development only: `npm run api` (from web/) serves the built site (web/dist) and the API together on
// http://127.0.0.1:8787, like Hostinger does in production. Not used in production (.htaccess does this there).
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (str_starts_with($uri, '/api/')) { require __DIR__ . '/index.php'; return true; }
$root = realpath(__DIR__ . '/../web/dist');
$file = realpath($root . $uri);
if ($file && str_starts_with($file, $root)) {
  if (is_dir($file)) {
    if (!str_ends_with($uri, '/')) { header('Location: ' . $uri . '/', true, 301); return true; }
    $file .= '/index.html';
  }
  if (is_file($file)) {
    $types = ['html' => 'text/html; charset=utf-8', 'css' => 'text/css', 'js' => 'text/javascript', 'svg' => 'image/svg+xml', 'json' => 'application/json', 'xml' => 'application/xml', 'txt' => 'text/plain; charset=utf-8', 'woff2' => 'font/woff2', 'woff' => 'font/woff', 'jpg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp'];
    header('Content-Type: ' . ($types[pathinfo($file, PATHINFO_EXTENSION)] ?? 'application/octet-stream'));
    readfile($file); return true;
  }
}
http_response_code(404);
$nf = $root . (str_starts_with($uri, '/en/') ? '/en/404/index.html' : '/404.html');
if (is_file($nf)) readfile($nf); else echo 'Not found';
return true;
