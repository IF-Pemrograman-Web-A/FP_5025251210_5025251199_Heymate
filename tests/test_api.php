<?php

declare(strict_types=1);

// Alamat dibuat sama dengan test_reports_ui.php agar cukup mengubah satu tempat jika folder berpindah.
$baseUrl = 'http://localhost/FP_5025251210_5025251199_Heymate/backend/api';
$cookieFile = __DIR__ . '/.test_cookie_h.txt';
if (file_exists($cookieFile)) {
    unlink($cookieFile);
}

$passed = 0;
$failed = 0;

/**
 * Mengirim request ke API.
 * $json  : dikirim sebagai JSON (auth, dompet, kategori)
 * $form  : dikirim sebagai multipart/form-data (transaksi)
 */
function requestApi(string $url, string $method = 'GET', ?array $json = null, ?array $form = null, string $cookieFile = ''): array
{
    $ch = curl_init($url);
    $opts = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_COOKIEJAR => $cookieFile,
        CURLOPT_COOKIEFILE => $cookieFile,
    ];

    if ($json !== null) {
        $opts[CURLOPT_HTTPHEADER] = ['Content-Type: application/json'];
        $opts[CURLOPT_POSTFIELDS] = json_encode($json);
    } elseif ($form !== null) {
        // array biasa membuat curl mengirim multipart/form-data
        $opts[CURLOPT_POSTFIELDS] = $form;
    }

    curl_setopt_array($ch, $opts);
    $raw = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    return [
        'status' => $status,
        'body' => json_decode((string) $raw, true) ?? [],
    ];
}

function assertTest(string $name, bool $condition, string $detail = ''): void
{
    global $passed, $failed;
    if ($condition) {
        $passed++;
        echo "[PASS] {$name}\n";
    } else {
        $failed++;
        echo "[FAIL] {$name}" . ($detail !== '' ? " -> {$detail}" : '') . "\n";
    }
}

echo "=== HeyMate Test Suite [H] - Auth, Wallets, Categories & Transactions ===\n\n";

// ---------- Auth ----------
$user = [
    'username' => 'qa_haikal_' . time(),
    'password' => 'TestPass123!',
    'konfirmasi' => 'TestPass123!',
];

$r = requestApi("{$baseUrl}/auth.php?action=register", 'POST', $user, null, $cookieFile);
assertTest(
    'TC-H1: Register akun baru berhasil (HTTP 201)',
    $r['status'] === 201 && ($r['body']['success'] ?? false) === true,
    "Status {$r['status']}: " . ($r['body']['message'] ?? '')
);

// logout dulu agar login berikutnya benar-benar menguji proses login
requestApi("{$baseUrl}/auth.php?action=logout", 'POST', [], null, $cookieFile);

$r = requestApi("{$baseUrl}/auth.php?action=login", 'POST', [
    'username' => $user['username'],
    'password' => $user['password'],
], null, $cookieFile);
assertTest(
    'TC-H2: Login dengan akun yang benar berhasil (HTTP 200)',
    $r['status'] === 200 && ($r['body']['success'] ?? false) === true,
    "Status {$r['status']}: " . ($r['body']['message'] ?? '')
);

$r = requestApi("{$baseUrl}/auth.php?action=me", 'GET', null, null, $cookieFile);
assertTest(
    'TC-H3: Cek sesi mengembalikan username yang sedang login',
    ($r['body']['data']['username'] ?? '') === $user['username'],
    'Username tidak cocok'
);

// ---------- Dompet ----------
$r = requestApi("{$baseUrl}/wallets.php", 'POST', [
    'nama' => 'Dompet Tes',
    'jenis' => 'tunai',
    'saldo_awal' => 100000,
], null, $cookieFile);
$walletId = (int) ($r['body']['data']['id'] ?? 0);
assertTest(
    'TC-H4: Tambah dompet berhasil (HTTP 201)',
    $r['status'] === 201 && $walletId > 0,
    "Status {$r['status']}: " . ($r['body']['message'] ?? '')
);

$r = requestApi("{$baseUrl}/wallets.php", 'GET', null, null, $cookieFile);
$found = null;
foreach ($r['body']['data'] ?? [] as $w) {
    if ((int) $w['id'] === $walletId) {
        $found = $w;
    }
}
assertTest(
    'TC-H5: Daftar dompet memuat dompet baru dengan saldo sama dengan saldo awal',
    $found !== null && (int) $found['saldo'] === 100000,
    $found === null ? 'Dompet tidak ditemukan di daftar' : "Saldo {$found['saldo']}"
);

$r = requestApi("{$baseUrl}/wallets.php?id={$walletId}", 'PUT', [
    'nama' => 'Dompet Tes Ubah',
    'jenis' => 'tunai',
    'saldo_awal' => 100000,
], null, $cookieFile);
assertTest(
    'TC-H6: Ubah nama dompet berhasil',
    $r['status'] === 200 && ($r['body']['data']['nama'] ?? '') === 'Dompet Tes Ubah',
    "Status {$r['status']}: " . ($r['body']['message'] ?? '')
);

// ---------- Kategori ----------
$r = requestApi("{$baseUrl}/categories.php", 'POST', [
    'nama' => 'Gaji Tes',
    'ikon' => '💰',
    'tipe' => 'pemasukan',
], null, $cookieFile);
$catMasuk = (int) ($r['body']['data']['id'] ?? 0);
assertTest(
    'TC-H7: Tambah kategori pemasukan berhasil (HTTP 201)',
    $r['status'] === 201 && $catMasuk > 0,
    "Status {$r['status']}: " . ($r['body']['message'] ?? '')
);

$r = requestApi("{$baseUrl}/categories.php", 'POST', [
    'nama' => 'Makan Tes',
    'ikon' => '🍜',
    'tipe' => 'pengeluaran',
], null, $cookieFile);
$catKeluar = (int) ($r['body']['data']['id'] ?? 0);
assertTest(
    'TC-H8: Tambah kategori pengeluaran berhasil (HTTP 201)',
    $r['status'] === 201 && $catKeluar > 0,
    "Status {$r['status']}: " . ($r['body']['message'] ?? '')
);

$r = requestApi("{$baseUrl}/categories.php?tipe=pengeluaran", 'GET', null, null, $cookieFile);
$ids = array_map(static fn ($k) => (int) $k['id'], $r['body']['data'] ?? []);
assertTest(
    'TC-H9: Daftar kategori dengan filter tipe hanya memuat kategori pengeluaran',
    in_array($catKeluar, $ids, true) && !in_array($catMasuk, $ids, true),
    'Isi daftar: ' . implode(',', $ids)
);

// ---------- Transaksi ----------
$r = requestApi("{$baseUrl}/transactions.php", 'POST', null, [
    'nominal' => '500000',
    'tanggal' => '2026-12-01',
    'wallet_id' => (string) $walletId,
    'category_id' => (string) $catMasuk,
    'catatan' => 'Gaji bulanan',
], $cookieFile);
assertTest(
    'TC-H10: Tambah transaksi pemasukan berhasil (HTTP 201)',
    $r['status'] === 201 && ($r['body']['success'] ?? false) === true,
    "Status {$r['status']}: " . ($r['body']['message'] ?? '')
);

$r = requestApi("{$baseUrl}/transactions.php", 'POST', null, [
    'nominal' => '30000',
    'tanggal' => '2026-12-02',
    'wallet_id' => (string) $walletId,
    'category_id' => (string) $catKeluar,
    'catatan' => 'Makan siang',
], $cookieFile);
$trxId = (int) ($r['body']['data']['id'] ?? 0);
assertTest(
    'TC-H11: Tambah transaksi pengeluaran berhasil (HTTP 201)',
    $r['status'] === 201 && $trxId > 0,
    "Status {$r['status']}: " . ($r['body']['message'] ?? '')
);

$r = requestApi("{$baseUrl}/wallets.php", 'GET', null, null, $cookieFile);
$saldo = null;
foreach ($r['body']['data'] ?? [] as $w) {
    if ((int) $w['id'] === $walletId) {
        $saldo = (int) $w['saldo'];
    }
}
// 100.000 + 500.000 - 30.000
assertTest(
    'TC-H12: Saldo dompet = saldo awal + pemasukan - pengeluaran (570000)',
    $saldo === 570000,
    "Saldo saat ini: " . var_export($saldo, true)
);

$r = requestApi("{$baseUrl}/transactions.php", 'GET', null, null, $cookieFile);
assertTest(
    'TC-H13: Daftar transaksi memuat 2 transaksi yang baru dibuat',
    ($r['body']['meta']['total'] ?? 0) === 2 && count($r['body']['data'] ?? []) === 2,
    'Total: ' . ($r['body']['meta']['total'] ?? 'tidak ada')
);

$r = requestApi("{$baseUrl}/transactions.php?id={$trxId}&_method=PUT", 'POST', null, [
    'nominal' => '45000',
    'tanggal' => '2026-12-02',
    'wallet_id' => (string) $walletId,
    'category_id' => (string) $catKeluar,
    'catatan' => 'Makan siang',
], $cookieFile);
assertTest(
    'TC-H14: Ubah nominal transaksi berhasil',
    $r['status'] === 200 && (int) ($r['body']['data']['nominal'] ?? 0) === 45000,
    "Status {$r['status']}: " . ($r['body']['message'] ?? '')
);

$r = requestApi("{$baseUrl}/transactions.php?id={$trxId}", 'DELETE', null, null, $cookieFile);
assertTest(
    'TC-H15: Hapus transaksi berhasil',
    $r['status'] === 200 && ($r['body']['success'] ?? false) === true,
    "Status {$r['status']}: " . ($r['body']['message'] ?? '')
);

// ---------- Logout ----------
requestApi("{$baseUrl}/auth.php?action=logout", 'POST', [], null, $cookieFile);
$r = requestApi("{$baseUrl}/auth.php?action=me", 'GET', null, null, $cookieFile);
assertTest(
    'TC-H16: Setelah logout, cek sesi ditolak (HTTP 401)',
    $r['status'] === 401,
    "Status {$r['status']}"
);

if (file_exists($cookieFile)) {
    unlink($cookieFile);
}

echo "\nResult: {$passed} passed, {$failed} failed.\n";
exit($failed > 0 ? 1 : 0);
