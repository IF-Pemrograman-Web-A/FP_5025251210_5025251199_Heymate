<?php
/**
 * api/categories.php — CRUD kategori.
 * Pemilik: Haikal
 *
 * GET    /api/categories.php?tipe=pengeluaran
 * POST   /api/categories.php
 * PUT    /api/categories.php?id=1
 * DELETE /api/categories.php?id=1
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/helpers.php';
require_once __DIR__ . '/../includes/database.php';
require_once __DIR__ . '/../includes/auth_check.php';

const TIPE_KATEGORI = ['pemasukan', 'pengeluaran'];

//CEK LOGIN USER

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
$userId = (int) ($_SESSION['user_id'] ?? 0);
if ($userId <= 0) {
    sendError('Belum masuk', 401);
}

$id     = isset($_GET['id']) ? (int) $_GET['id'] : null;

//ADD METHOD BELUM ADA DI HELPERS SOALNYA
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

match ($method) {
    'GET'    => daftar_kategori($userId),
    'POST'   => tambah_kategori($userId),
    'PUT'    => ubah_kategori($userId, $id),
    'DELETE' => hapus_kategori($userId, $id),
    default  => sendError('Metode tidak diizinkan', 405),
};

/**
 * GET — daftar kategori.
 * Parameter tipe dipakai form transaksi: saat pengguna memilih "Pengeluaran",
 * dropdown kategori hanya menampilkan kategori pengeluaran.
 */
function daftar_kategori(int $userId): never
{
    $sql    = 'SELECT id, nama, ikon, tipe FROM categories WHERE user_id = :user_id';
    $params = ['user_id' => $userId];

    $tipe = $_GET['tipe'] ?? null;

    if ($tipe !== null && in_array($tipe, TIPE_KATEGORI, true)) {
        $sql .= ' AND tipe = :tipe';
        $params['tipe'] = $tipe;
    }

    $sql .= ' ORDER BY tipe, nama';

    $stmt = db()->prepare($sql);
    $stmt->execute($params);

    $hasil = array_map(static fn (array $b): array => [
        'id'   => (int) $b['id'],
        'nama' => $b['nama'],
        'ikon' => $b['ikon'],
        'tipe' => $b['tipe'],
    ], $stmt->fetchAll());

    sendSuccess($hasil);
}

/** Memeriksa isian form kategori. */
function validasi_kategori(array $body): array
{
    $errors = [];

    $nama = trim((string) ($body['nama'] ?? ''));
    $ikon = trim((string) ($body['ikon'] ?? ''));
    $tipe = (string) ($body['tipe'] ?? '');

    if ($nama === '') {
        $errors['nama'] = 'Nama kategori wajib diisi';
    } elseif (mb_strlen($nama) > 50) {
        $errors['nama'] = 'Nama maksimal 50 karakter';
    }

    // ikon disimpan sebagai emoji, satu sampai dua karakter sudah cukup
    if (mb_strlen($ikon) > 4) {
        $errors['ikon'] = 'Ikon terlalu panjang';
    }

    if (!in_array($tipe, TIPE_KATEGORI, true)) {
        $errors['tipe'] = 'Tipe harus pemasukan atau pengeluaran';
    }

    if ($errors !== []) {
        sendError('Data tidak valid', 422, $errors);
    }

    return ['nama' => $nama, 'ikon' => $ikon, 'tipe' => $tipe];
}

/** POST — tambah kategori. */
function tambah_kategori(int $userId): never
{
    $data = validasi_kategori(getJsonInput());
    $pdo  = db();

    // Perbandingan nama memakai LOWER agar "Makan" dan "makan"
    // dianggap sama, sesuai aturan yang disepakati.
    $cek = $pdo->prepare(
        'SELECT id FROM categories WHERE user_id = ? AND LOWER(nama) = LOWER(?) AND tipe = ?'
    );
    $cek->execute([$userId, $data['nama'], $data['tipe']]);

    if ($cek->fetch() !== false) {
        sendError('Kategori sudah ada', 409, ['nama' => 'Kategori dengan nama ini sudah ada']);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO categories (user_id, nama, ikon, tipe) VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([$userId, $data['nama'], $data['ikon'], $data['tipe']]);

    sendSuccess(['id' => (int) $pdo->lastInsertId()] + $data, 201);
}

/** PUT — ubah kategori. */
function ubah_kategori(int $userId, ?int $id): never
{
    if ($id === null) {
        sendError('ID kategori tidak diberikan', 400);
    }

    $data = validasi_kategori(getJsonInput());
    $pdo  = db();

    $stmt = $pdo->prepare('SELECT tipe FROM categories WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);
    $lama = $stmt->fetch();

    if ($lama === false) {
        sendError('Kategori tidak ditemukan', 404);
    }

    // Tipe kategori menentukan arah uang setiap transaksi yang memakainya.
    // Mengubah tipe akan membalik nilai transaksi lama, jadi dilarang
    // selama kategori masih terpakai.
    if ($lama['tipe'] !== $data['tipe']) {
        $cek = $pdo->prepare('SELECT COUNT(*) FROM transactions WHERE category_id = ?');
        $cek->execute([$id]);

        if ((int) $cek->fetchColumn() > 0) {
            sendError(
                'Tipe tidak bisa diubah karena kategori sudah dipakai transaksi',
                409,
                ['tipe' => 'Kategori sudah dipakai, tipe tidak bisa diubah']
            );
        }
    }

    $ubah = $pdo->prepare(
        'UPDATE categories SET nama = ?, ikon = ?, tipe = ? WHERE id = ? AND user_id = ?'
    );
    $ubah->execute([$data['nama'], $data['ikon'], $data['tipe'], $id, $userId]);

    sendSuccess(['id' => $id] + $data);
}

/** DELETE — hapus kategori. */
function hapus_kategori(int $userId, ?int $id): never
{
    if ($id === null) {
        sendError('ID kategori tidak diberikan', 400);
    }

    $pdo = db();

    $cek = $pdo->prepare('SELECT COUNT(*) FROM transactions WHERE category_id = ? AND user_id = ?');
    $cek->execute([$id, $userId]);

    if ((int) $cek->fetchColumn() > 0) {
        sendError('Kategori masih dipakai transaksi', 409);
    }

    $stmt = $pdo->prepare('DELETE FROM categories WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);

    if ($stmt->rowCount() === 0) {
        sendError('Kategori tidak ditemukan', 404);
    }

    sendSuccess(['id' => $id]);
}
