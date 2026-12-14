<?php
/**
 * Pemilik: Haikal
 * File ini dipanggil oleh semua file di folder api/.
 * Pengaturan koneksi dibaca dari backend/.env supaya tidak ikut ter-commit
 * ke GitHub (lihat .gitignore). Contoh isinya ada di .env.example.
 */

declare(strict_types=1);

/**
 * Membaca file .env menjadi array sederhana.
 * Hanya menangani format "KUNCI=nilai" satu baris, cukup untuk proyek ini.
 */
function muat_env(string $path): array
{
    $hasil = [];

    if (!is_readable($path)) {
        return $hasil;
    }

    foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $baris) {
        $baris = trim($baris);

        // lewati baris komentar dan baris tanpa tanda sama dengan
        if ($baris === '' || str_starts_with($baris, '#') || !str_contains($baris, '=')) {
            continue;
        }

        [$kunci, $nilai] = explode('=', $baris, 2);
        $hasil[trim($kunci)] = trim($nilai, " \t\n\r\0\x0B\"'");
    }

    return $hasil;
}

/**
 * Membuat satu koneksi PDO dan memakainya ulang selama request berjalan.
 * Dipanggil dengan: $pdo = db();
 */
function db(): PDO
{
    // static membuat variabel ini bertahan antar pemanggilan fungsi,
    // jadi koneksi hanya dibuat satu kali per request
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $env = muat_env(__DIR__ . '/../.env');

    $host = $env['DB_HOST'] ?? '127.0.0.1';
    $nama = $env['DB_NAME'] ?? 'financial_tracker';
    $user = $env['DB_USER'] ?? 'root';
    $pass = $env['DB_PASS'] ?? '';
    $port = $env['DB_PORT'] ?? '3306';

    $dsn = "mysql:host={$host};port={$port};dbname={$nama};charset=utf8mb4";

    try {
        $pdo = new PDO($dsn, $user, $pass, [
            // kesalahan query dilempar sebagai exception, bukan diam-diam gagal
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            // hasil query berbentuk array dengan nama kolom sebagai kunci
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            // matikan emulasi agar prepared statement benar-benar dikirim ke MySQL
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    } catch (PDOException $e) {
        // pesan asli disembunyikan supaya detail server tidak bocor ke pengguna
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => false,
            'message' => 'Gagal terhubung ke database',
        ]);
        exit;
    }

    return $pdo;
}
