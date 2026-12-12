<?php
/**
 * api/photos.php — menampilkan foto struk.
 * Pemilik: Haikal
 *
 * GET /api/photos.php?id=12   id di sini adalah ID TRANSAKSI, bukan nama file.
 *
 * Folder uploads/ ditutup dari akses langsung lewat .htaccess, jadi satu-satunya
 * jalan melihat foto adalah lewat file ini, yang memeriksa kepemilikan dulu.
 * Kalau foto disajikan langsung dari URL, siapa pun yang menebak nama file
 * bisa melihat struk milik orang lain.
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/helpers.php';
require_once __DIR__ . '/../includes/database.php';
require_once __DIR__ . '/../includes/auth_check.php';
require_once __DIR__ . '/../includes/upload.php';

// CEK LOGIN

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
$userId = (int) ($_SESSION['user_id'] ?? 0);
if ($userId <= 0) {
    sendError('Belum masuk', 401);
}
$id     = isset($_GET['id']) ? (int) $_GET['id'] : 0;

if ($id <= 0) {
    sendError('ID transaksi tidak diberikan', 400);
}

$stmt = db()->prepare('SELECT foto FROM transactions WHERE id = ? AND user_id = ?');
$stmt->execute([$id, $userId]);
$baris = $stmt->fetch();

if ($baris === false || $baris['foto'] === null) {
    sendError('Foto tidak ditemukan', 404);
}

// basename mencegah nama file berisi "../" keluar dari folder uploads
$path = FOLDER_UPLOAD . basename((string) $baris['foto']);

if (!is_file($path)) {
    sendError('Berkas foto tidak ada di server', 404);
}

header('Content-Type: image/jpeg');
header('Content-Length: ' . filesize($path));
// private: boleh disimpan di browser pengguna, tapi tidak boleh di cache bersama
header('Cache-Control: private, max-age=86400');

readfile($path);
