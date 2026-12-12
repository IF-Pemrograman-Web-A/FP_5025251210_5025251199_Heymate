<?php
/**
 * auth_check.php — pengelola sesi login.
 * Pengelola Haikal
 * Dipanggil di baris-baris awal setiap file api/, sebelum apa pun diproses.
 * Semua endpoint selain register dan login memanggil wajib_login().
 */

declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

/**
 * Memulai sesi PHP dengan pengaturan cookie yang aman.
 * Harus dipanggil sebelum ada keluaran apa pun ke browser.
 */
function mulai_sesi(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    session_set_cookie_params([
        'lifetime' => 0,          // cookie hilang saat browser ditutup
        'path'     => '/',
        'httponly' => true,       // tidak bisa dibaca JavaScript, menangkal XSS
        'samesite' => 'Lax',      // tidak ikut terkirim dari situs lain, menangkal CSRF
        'secure'   => !empty($_SERVER['HTTPS']), // hanya lewat HTTPS saat di server
    ]);

    session_start();
}

/** Menandai bahwa pengguna sudah berhasil masuk. */
function set_user_sesi(int $userId, string $username): void
{
    mulai_sesi();

    // ID sesi diganti setelah login untuk mencegah session fixation
    session_regenerate_id(true);

    $_SESSION['user_id']  = $userId;
    $_SESSION['username'] = $username;
}

/** Mengosongkan sesi saat logout. */
function hapus_sesi(): void
{
    mulai_sesi();
    $_SESSION = [];
    session_destroy();
}

/** Mengembalikan ID pengguna yang sedang masuk, atau null bila belum. */
function user_id_sekarang(): ?int
{
    mulai_sesi();
    return isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : null;
}

/**
 * Gerbang utama: hentikan request bila belum login.
 * Mengembalikan user_id supaya bisa langsung dipakai di query.
 */
function wajib_login(): int
{
    $userId = user_id_sekarang();

    if ($userId === null) {
        kirim_error('Silakan masuk terlebih dahulu', 401);
    }

    return $userId;
}
