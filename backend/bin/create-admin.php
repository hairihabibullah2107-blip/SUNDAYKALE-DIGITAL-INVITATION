<?php
declare(strict_types=1);

// Jalankan dari terminal hosting/SSH: php backend/bin/create-admin.php
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__ . '/../config/bootstrap.php';

echo "SUNDAYKALE — Buat akun super admin pertama\n";
echo "Nama lengkap: ";
$name = trim((string)fgets(STDIN));
echo "Email: ";
$email = strtolower(trim((string)fgets(STDIN)));
echo "Kata sandi (minimal 12 karakter): ";
$password = trim((string)fgets(STDIN));

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 12) {
    fwrite(STDERR, "Input tidak valid. Proses dibatalkan.\n");
    exit(1);
}

$count = (int)db()->query("SELECT COUNT(*) FROM users WHERE role IN ('admin','super_admin')")->fetchColumn();
if ($count > 0) {
    fwrite(STDERR, "Akun admin sudah ada. Gunakan prosedur reset akses yang aman.\n");
    exit(1);
}

$stmt = db()->prepare("INSERT INTO users (name,email,password_hash,role,status) VALUES (:name,:email,:hash,'super_admin','active')");
$stmt->execute(['name'=>$name,'email'=>$email,'hash'=>password_hash($password, PASSWORD_DEFAULT)]);
echo "Super admin berhasil dibuat. Simpan kredensial dengan aman.\n";
