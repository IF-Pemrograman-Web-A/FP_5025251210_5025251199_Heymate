<?php
/**
 * api/transactions.php — CRUD transaksi.
 * Pemilik: Haikal
 *
 * GET    /api/transactions.php?wallet_id=&category_id=&tipe=&dari=&sampai=&page=
 * POST   /api/transactions.php                      kiriman FormData
 * POST   /api/transactions.php?id=1&_method=PUT     kiriman FormData
 * DELETE /api/transactions.php?id=1
 *
 * Catatan: ubah data memakai POST dengan _method=PUT, karena PHP tidak
 * membaca FormData dari request PUT. Foto hanya bisa dikirim lewat FormData.
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/helpers.php';
require_once __DIR__ . '/../includes/database.php';
require_once __DIR__ . '/../includes/auth_check.php';
require_once __DIR__ . '/../includes/upload.php';
require_once __DIR__ . '/../includes/query_filter.php';   // milik Aqsan

const PER_HALAMAN = 20;

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
$userId = (int) ($_SESSION['user_id'] ?? 0);
if ($userId <= 0) {
    sendError('Belum masuk', 401);
}

$id     = isset($_GET['id']) ? (int) $_GET['id'] : null;
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'POST') {
    $override = strtoupper(trim((string) ($_GET['_method'] ?? $_POST['_method'] ?? '')));
    if ($override === 'PUT') {
        $method = 'PUT';
    }
}

match ($method) {
    'GET'    => daftar_transaksi($userId),
    'POST'   => tambah_transaksi($userId),
    'PUT'    => ubah_transaksi($userId, $id),
    'DELETE' => hapus_transaksi($userId, $id),
    default  => sendError('Metode tidak diizinkan', 405),
};

/**
 * GET — daftar transaksi dengan filter dan halaman.
 * Kondisi WHERE disusun oleh buildTransactionFilter() milik Aqsan, supaya daftar ini
 * dan angka di laporan selalu memakai aturan filter yang sama persis.
 */
function daftar_transaksi(int $userId): never
{
    // buildTransactionFilter mengembalikan 'where' yang sudah diawali "WHERE"
    // dan 'params' dengan kunci berawalan titik dua, misalnya ':user_id'
    $filter = buildTransactionFilter($userId, $_GET);
    $pdo    = db();

    // hitung total baris dulu, untuk keperluan tombol halaman di frontend
    $sqlHitung = "
        SELECT COUNT(*)
        FROM transactions t
        JOIN categories c ON c.id = t.category_id
        {$filter['where']}
    ";

    $hitung = $pdo->prepare($sqlHitung);
    $hitung->execute($filter['params']);
    $total = (int) $hitung->fetchColumn();

    $page   = max(1, (int) ($_GET['page'] ?? 1));
    $offset = ($page - 1) * PER_HALAMAN;

    $sql = "
        SELECT
            t.id, t.nominal, t.tanggal, t.catatan, t.foto,
            t.wallet_id, t.category_id,
            w.nama AS dompet,
            c.nama AS kategori, c.ikon, c.tipe
        FROM transactions t
        JOIN categories c ON c.id = t.category_id
        JOIN wallets    w ON w.id = t.wallet_id
        {$filter['where']}
        ORDER BY t.tanggal DESC, t.id DESC
        LIMIT :limit OFFSET :offset
    ";

    $stmt = $pdo->prepare($sql);

    foreach ($filter['params'] as $kunci => $nilai) {
        $stmt->bindValue($kunci, $nilai);
    }

    // LIMIT dan OFFSET wajib diikat sebagai integer,
    // kalau tidak MySQL menerimanya sebagai teks dan query gagal
    $stmt->bindValue(':limit', PER_HALAMAN, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();

    $hasil = array_map(static fn (array $b): array => [
        'id'          => (int) $b['id'],
        'tanggal'     => $b['tanggal'],
        'nominal'     => (int) $b['nominal'],
        'tipe'        => $b['tipe'],
        'catatan'     => $b['catatan'],
        'wallet_id'   => (int) $b['wallet_id'],
        'dompet'      => $b['dompet'],
        'category_id' => (int) $b['category_id'],
        'kategori'    => $b['kategori'],
        'ikon'        => $b['ikon'],
        // nama file asli tidak dikirim ke browser, hanya alamat untuk membukanya
        'foto_url'    => $b['foto'] !== null ? '/api/photos.php?id=' . (int) $b['id'] : null,
    ], $stmt->fetchAll());

    sendSuccess($hasil, 200, [
        'page'      => $page,
        'per_page'  => PER_HALAMAN,
        'total'     => $total,
        'total_page' => (int) ceil($total / PER_HALAMAN),
    ]);
}

/**
 * Memeriksa isian transaksi sekaligus memastikan dompet dan kategori
 * yang dipilih benar-benar milik pengguna yang sedang masuk.
 */
function validasi_transaksi(int $userId, array $body): array
{
    $errors = [];

    $nominal    = $body['nominal'] ?? '';
    $tanggal    = trim((string) ($body['tanggal'] ?? ''));
    $walletId   = (int) ($body['wallet_id'] ?? 0);
    $categoryId = (int) ($body['category_id'] ?? 0);
    $catatan    = trim((string) ($body['catatan'] ?? ''));

    // nominal harus bilangan bulat positif; "25.000" dan "abc" ditolak
    if (!is_numeric($nominal) || (int) $nominal <= 0) {
        $errors['nominal'] = 'Nominal harus angka lebih dari 0';
    }

    // DateTime dipakai agar tanggal seperti 2026-02-31 ikut tertolak
    $cekTanggal = DateTime::createFromFormat('Y-m-d', $tanggal);

    if ($cekTanggal === false || $cekTanggal->format('Y-m-d') !== $tanggal) {
        $errors['tanggal'] = 'Tanggal tidak valid';
    }

    if (mb_strlen($catatan) > 255) {
        $errors['catatan'] = 'Catatan maksimal 255 karakter';
    }

    $pdo = db();

    // ID dompet datang dari browser, jadi tidak boleh dipercaya begitu saja.
    // Tanpa pemeriksaan ini, seseorang bisa menempelkan transaksi
    // ke dompet milik akun lain.
    $cekDompet = $pdo->prepare('SELECT id FROM wallets WHERE id = ? AND user_id = ?');
    $cekDompet->execute([$walletId, $userId]);

    if ($cekDompet->fetch() === false) {
        $errors['wallet_id'] = 'Dompet tidak ditemukan';
    }

    $cekKategori = $pdo->prepare('SELECT id FROM categories WHERE id = ? AND user_id = ?');
    $cekKategori->execute([$categoryId, $userId]);

    if ($cekKategori->fetch() === false) {
        $errors['category_id'] = 'Kategori tidak ditemukan';
    }

    if ($errors !== []) {
        sendError('Data tidak valid', 422, $errors);
    }

    return [
        'nominal'     => (int) $nominal,
        'tanggal'     => $tanggal,
        'wallet_id'   => $walletId,
        'category_id' => $categoryId,
        'catatan'     => $catatan === '' ? null : $catatan,
    ];
}

/** POST — tambah transaksi. */
function tambah_transaksi(int $userId): never
{
    // data teks diambil dari $_POST karena dikirim sebagai FormData,
    // bukan JSON seperti endpoint lain
    $data = validasi_transaksi($userId, $_POST);

    try {
        $namaFoto = simpan_foto($_FILES['foto'] ?? null);
    } catch (InvalidArgumentException $e) {
        sendError($e->getMessage(), 422, ['foto' => $e->getMessage()]);
    }

    $pdo = db();

    try {
        $stmt = $pdo->prepare(
            'INSERT INTO transactions (user_id, wallet_id, category_id, nominal, tanggal, catatan, foto)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $userId,
            $data['wallet_id'],
            $data['category_id'],
            $data['nominal'],
            $data['tanggal'],
            $data['catatan'],
            $namaFoto,
        ]);
    } catch (PDOException $e) {
        // foto sudah terlanjur tersimpan, jadi dibersihkan lagi
        // supaya tidak menumpuk file yatim di folder uploads
        hapus_foto($namaFoto);
        sendError('Gagal menyimpan transaksi', 500);
    }

    sendSuccess(['id' => (int) $pdo->lastInsertId()] + $data, 201);
}

/** PUT (lewat POST + _method=PUT) — ubah transaksi. */
function ubah_transaksi(int $userId, ?int $id): never
{
    if ($id === null) {
        sendError('ID transaksi tidak diberikan', 400);
    }

    $pdo = db();

    $cek = $pdo->prepare('SELECT foto FROM transactions WHERE id = ? AND user_id = ?');
    $cek->execute([$id, $userId]);
    $lama = $cek->fetch();

    if ($lama === false) {
        sendError('Transaksi tidak ditemukan', 404);
    }

    $data     = validasi_transaksi($userId, $_POST);
    $fotoLama = $lama['foto'];
    $fotoBaru = null;

    try {
        $fotoBaru = simpan_foto($_FILES['foto'] ?? null);
    } catch (InvalidArgumentException $e) {
        sendError($e->getMessage(), 422, ['foto' => $e->getMessage()]);
    }

    // Tiga kemungkinan:
    //   ada foto baru          -> pakai yang baru, yang lama dihapus
    //   hapus_foto=1 dari form -> foto dikosongkan
    //   tidak keduanya         -> foto lama dipertahankan
    $hapusDiminta = ($_POST['hapus_foto'] ?? '') === '1';
    $fotoDipakai  = $fotoBaru ?? ($hapusDiminta ? null : $fotoLama);

    $stmt = $pdo->prepare(
        'UPDATE transactions
         SET wallet_id = ?, category_id = ?, nominal = ?, tanggal = ?, catatan = ?, foto = ?
         WHERE id = ? AND user_id = ?'
    );
    $stmt->execute([
        $data['wallet_id'],
        $data['category_id'],
        $data['nominal'],
        $data['tanggal'],
        $data['catatan'],
        $fotoDipakai,
        $id,
        $userId,
    ]);

    // berkas lama baru dihapus setelah database berhasil diperbarui
    if ($fotoLama !== null && $fotoDipakai !== $fotoLama) {
        hapus_foto($fotoLama);
    }

    sendSuccess(['id' => $id] + $data);
}

/** DELETE — hapus transaksi beserta fotonya. */
function hapus_transaksi(int $userId, ?int $id): never
{
    if ($id === null) {
        sendError('ID transaksi tidak diberikan', 400);
    }

    $pdo = db();

    $cek = $pdo->prepare('SELECT foto FROM transactions WHERE id = ? AND user_id = ?');
    $cek->execute([$id, $userId]);
    $baris = $cek->fetch();

    if ($baris === false) {
        sendError('Transaksi tidak ditemukan', 404);
    }

    $stmt = $pdo->prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);

    hapus_foto($baris['foto']);

    sendSuccess(['id' => $id]);
}
