<?php
/**
 * api/wallets.php — CRUD dompet.
 * Pemilik: Haikal
 *
 * GET    /api/wallets.php          daftar dompet beserta saldo berjalan
 * POST   /api/wallets.php          tambah
 * PUT    /api/wallets.php?id=1     ubah
 * DELETE /api/wallets.php?id=1     hapus
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/helpers.php';
require_once __DIR__ . '/../includes/database.php';
require_once __DIR__ . '/../includes/auth_check.php';

/**
 * Jenis dompet yang diizinkan, harus sama dengan ENUM di tabel.
 * Ditaruh sebelum match di bawah, karena const baru terdefinisi
 * saat barisnya dijalankan.
 */
const JENIS_DOMPET = ['tunai', 'bank', 'ewallet'];

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
$userId = (int) ($_SESSION['user_id'] ?? 0);
if ($userId <= 0) {
    sendError('Belum masuk', 401);
}

$id = isset($_GET['id']) ? (int) $_GET['id'] : null;
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

match ($method) {
    'GET'    => daftar_dompet($userId),
    'POST'   => tambah_dompet($userId),
    'PUT'    => ubah_dompet($userId, $id),
    'DELETE' => hapus_dompet($userId, $id),
    default  => sendError('Metode tidak diizinkan', 405),
};

/**
 * GET — daftar dompet.
 *
 * Saldo tidak disimpan di tabel, melainkan dihitung saat diambil:
 *   saldo = saldo_awal + semua pemasukan - semua pengeluaran
 * Cara ini membuat saldo selalu cocok dengan isi transaksi, bahkan setelah
 * transaksi lama diubah atau dihapus.
 */
function daftar_dompet(int $userId): never
{
    $sql = "
        SELECT
            w.id,
            w.nama,
            w.jenis,
            w.saldo_awal,
            w.saldo_awal
              + COALESCE(SUM(CASE WHEN c.tipe = 'pemasukan'   THEN t.nominal ELSE 0 END), 0)
              - COALESCE(SUM(CASE WHEN c.tipe = 'pengeluaran' THEN t.nominal ELSE 0 END), 0)
              AS saldo
        FROM wallets w
        LEFT JOIN transactions t ON t.wallet_id = w.id
        LEFT JOIN categories  c ON c.id = t.category_id
        WHERE w.user_id = :user_id
        GROUP BY w.id, w.nama, w.jenis, w.saldo_awal
        ORDER BY w.id
    ";

    $stmt = db()->prepare($sql);
    $stmt->execute(['user_id' => $userId]);

    $hasil = array_map(static fn (array $b): array => [
        'id'         => (int) $b['id'],
        'nama'       => $b['nama'],
        'jenis'      => $b['jenis'],
        'saldo_awal' => (int) $b['saldo_awal'],
        'saldo'      => (int) $b['saldo'],   // boleh minus, memang diizinkan
    ], $stmt->fetchAll());

    sendSuccess($hasil);
}

/** Memeriksa isian form dompet, dipakai saat tambah maupun ubah. */
function validasi_dompet(array $body): array
{
    $errors = [];

    $nama  = trim((string) ($body['nama'] ?? ''));
    $jenis = (string) ($body['jenis'] ?? '');
    $saldo = $body['saldo_awal'] ?? 0;

    if ($nama === '') {
        $errors['nama'] = 'Nama dompet wajib diisi';
    } elseif (mb_strlen($nama) > 50) {
        $errors['nama'] = 'Nama maksimal 50 karakter';
    }

    if (!in_array($jenis, JENIS_DOMPET, true)) {
        $errors['jenis'] = 'Jenis harus tunai, bank, atau ewallet';
    }

    if (!is_numeric($saldo)) {
        $errors['saldo_awal'] = 'Saldo awal harus berupa angka';
    }

    if ($errors !== []) {
        sendError('Data tidak valid', 422, $errors);
    }

    return ['nama' => $nama, 'jenis' => $jenis, 'saldo_awal' => (int) $saldo];
}

/** POST — tambah dompet. */
function tambah_dompet(int $userId): never
{
    $data = validasi_dompet(getJsonInput());
    $pdo  = db();

    // Nama unik per pengguna. Dicek di sini agar pesannya ramah,
    // sekaligus dijaga UNIQUE KEY di tabel sebagai pengaman terakhir.
    $cek = $pdo->prepare('SELECT id FROM wallets WHERE user_id = ? AND nama = ?');
    $cek->execute([$userId, $data['nama']]);

    if ($cek->fetch() !== false) {
        sendError('Nama dompet sudah dipakai', 409, ['nama' => 'Nama dompet sudah dipakai']);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO wallets (user_id, nama, jenis, saldo_awal) VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([$userId, $data['nama'], $data['jenis'], $data['saldo_awal']]);

    sendSuccess(['id' => (int) $pdo->lastInsertId()] + $data, 201);
}

/** PUT — ubah dompet. */
function ubah_dompet(int $userId, ?int $id): never
{
    if ($id === null) {
        sendError('ID dompet tidak diberikan', 400);
    }

    $data = validasi_dompet(getJsonInput());
    $pdo  = db();

    // Syarat "AND user_id = ?" inilah yang mencegah seseorang
    // mengubah dompet milik akun lain hanya dengan menebak ID-nya.
    $stmt = $pdo->prepare(
        'UPDATE wallets SET nama = ?, jenis = ?, saldo_awal = ?
         WHERE id = ? AND user_id = ?'
    );
    $stmt->execute([$data['nama'], $data['jenis'], $data['saldo_awal'], $id, $userId]);

    if ($stmt->rowCount() === 0) {
        // bisa berarti ID tidak ada, milik orang lain, atau isinya memang tidak berubah
        $cek = $pdo->prepare('SELECT id FROM wallets WHERE id = ? AND user_id = ?');
        $cek->execute([$id, $userId]);

        if ($cek->fetch() === false) {
            sendError('Dompet tidak ditemukan', 404);
        }
    }

    sendSuccess(['id' => $id] + $data);
}

/** DELETE — hapus dompet. */
function hapus_dompet(int $userId, ?int $id): never
{
    if ($id === null) {
        sendError('ID dompet tidak diberikan', 400);
    }

    $pdo = db();

    // Dompet yang masih dipakai transaksi tidak boleh hilang,
    // karena transaksinya akan kehilangan induk.
    $cek = $pdo->prepare('SELECT COUNT(*) FROM transactions WHERE wallet_id = ? AND user_id = ?');
    $cek->execute([$id, $userId]);

    if ((int) $cek->fetchColumn() > 0) {
        sendError('Dompet masih dipakai transaksi, pindahkan dulu transaksinya', 409);
    }

    $stmt = $pdo->prepare('DELETE FROM wallets WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);

    if ($stmt->rowCount() === 0) {
        sendError('Dompet tidak ditemukan', 404);
    }

    sendSuccess(['id' => $id]);
}
