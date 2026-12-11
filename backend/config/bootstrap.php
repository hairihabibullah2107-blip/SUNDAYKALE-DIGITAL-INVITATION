<?php
declare(strict_types=1);

$localConfig = is_file(__DIR__ . '/local.php') ? require __DIR__ . '/local.php' : [];
if (!is_array($localConfig)) $localConfig = [];
function setting(string $key, string $fallback = ''): string {
    global $localConfig;
    $value = getenv($key);
    if ($value !== false && $value !== '') return (string)$value;
    return (string)($localConfig[$key] ?? $fallback);
}
date_default_timezone_set(setting('APP_TIMEZONE', 'Asia/Makassar'));

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
session_name(setting('SESSION_NAME', 'sundaykale_session'));
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $https,
    'httponly' => true,
    'samesite' => 'Lax',
]);
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

function db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $host = setting('DB_HOST', 'localhost');
    $port = setting('DB_PORT', '3306');
    $name = setting('DB_NAME', 'sundaykale_invitation');
    $user = setting('DB_USER');
    $pass = setting('DB_PASS');
    if ($user === '') throw new RuntimeException('Database credentials are not configured.');
    $dsn = "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function json_response(array $payload, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function request_json(): array {
    $raw = file_get_contents('php://input') ?: '';
    if ($raw === '') return [];
    $data = json_decode($raw, true);
    if (!is_array($data)) json_response(['error'=>['code'=>'INVALID_JSON','message'=>'Format JSON tidak valid.']], 400);
    return $data;
}

function require_method(string $method): void {
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== $method) {
        header('Allow: '.$method);
        json_response(['error'=>['code'=>'METHOD_NOT_ALLOWED','message'=>'Metode request tidak diizinkan.']], 405);
    }
}

function current_user(): ?array {
    return isset($_SESSION['user']) && is_array($_SESSION['user']) ? $_SESSION['user'] : null;
}

function require_auth(array $roles = []): array {
    $user = current_user();
    if (!$user) json_response(['error'=>['code'=>'UNAUTHENTICATED','message'=>'Silakan login terlebih dahulu.']], 401);
    if ($roles && !in_array($user['role'], $roles, true)) {
        json_response(['error'=>['code'=>'FORBIDDEN','message'=>'Anda tidak memiliki akses.']], 403);
    }
    return $user;
}

function require_csrf(): void {
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $known = $_SESSION['csrf_token'] ?? '';
    if (!$known || !$sent || !hash_equals($known, $sent)) {
        json_response(['error'=>['code'=>'CSRF_FAILED','message'=>'Token keamanan tidak valid. Muat ulang halaman.']], 419);
    }
}

function clean_user(array $user): array {
    unset($user['password_hash']);
    return $user;
}
