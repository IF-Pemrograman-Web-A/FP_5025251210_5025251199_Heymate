<?php
/**
 * api/auth.php — daftar, masuk, keluar, dan cek sesi.
 * Pemilik: Haikal
 *
 * Endpoint:
 *   POST ?action=register
 *   POST ?action=login
 *   POST ?action=logout
 *   GET  ?action=me
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/helpers.php';
require_once __DIR__ . '/../includes/database.php';
require_once __DIR__ . '/../includes/auth_check.php';

// sesi harus aktif dulu, kalau tidak $_SESSION tidak tersimpan
// dan pengguna tetap dianggap belum masuk di endpoint lain
mulai_sesi();

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'register':
        register();
        break;
    case 'login':
        login();
        break;
    case 'logout':
        logout();
        break;
    case 'me':
        me();
        break;
    default:
        sendError('Action tidak dikenali', 400);
}

/** POST ?action=register */
function register(): never
{
    requireMethod('POST');
    
    $body = getJsonInput();
    $username = trim((string) ($body['username'] ?? ''));
    $password = (string) ($body['password'] ?? '');
    $ulangi   = (string) ($body['konfirmasi'] ?? '');

    $errors = [];

    if ($username === '') {
        $errors['username'] = 'Username wajib diisi';
    } elseif (!preg_match('/^[a-zA-Z0-9._]{3,50}$/', $username)) {
        $errors['username'] = 'Username 3-50 karakter, hanya huruf, angka, titik, garis bawah';
    }

    if (strlen($password) < 8) {
        $errors['password'] = 'Password minimal 8 karakter';
    }

    if ($password !== $ulangi) {
        $errors['konfirmasi'] = 'Konfirmasi password tidak sama';
    }

    if ($errors !== []) {
        sendError('Data tidak valid', 422, $errors);
    }

    $pdo = db();

    $cek = $pdo->prepare('SELECT id FROM users WHERE username = ?');
    $cek->execute([$username]);

    if ($cek->fetch() !== false) {
        sendError('Username sudah dipakai', 409, ['username' => 'Username sudah dipakai']);
    }

    // password TIDAK PERNAH disimpan apa adanya.
    // password_hash membuat hash bcrypt lengkap dengan salt acak,
    // jadi dua orang dengan password sama pun menghasilkan hash berbeda.
    $hash = password_hash($password, PASSWORD_BCRYPT);

    $simpan = $pdo->prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)');
    $simpan->execute([$username, $hash]);

    $userId = (int) $pdo->lastInsertId();

    // langsung masuk setelah mendaftar, supaya pengguna tidak perlu mengetik ulang
    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;
    $_SESSION['username'] = $username;


    sendSuccess(['id' => $userId, 'username' => $username], 201);
}

/** POST ?action=login */
function login(): never
{
    requireMethod('POST');

    $body = getJsonInput();
    $username = trim((string) ($body['username'] ?? ''));
    $password = (string) ($body['password'] ?? '');

    if ($username === '' || $password === '') {
        sendError('Username dan password wajib diisi', 422);
    }

    $pdo = db();

    // Password TIDAK dicari lewat WHERE, karena hash tiap akun berbeda.
    // Ambil barisnya dulu berdasarkan username, baru cocokkan hash-nya.
    $stmt = $pdo->prepare('SELECT id, username, password_hash FROM users WHERE username = ?');
    $stmt->execute([$username]);
    $user = $stmt->fetch();

    // Pesan gagal sengaja dibuat sama untuk username salah maupun password salah,
    // supaya penyerang tidak bisa menebak username mana yang terdaftar.
    if ($user === false || !password_verify($password, $user['password_hash'])) {
        sendError('Username atau password salah', 401);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];
    $_SESSION['username'] = $user['username'];

    sendSuccess(['id' => (int) $user['id'], 'username' => $user['username']]);
}

/** POST ?action=logout */
function logout(): never
{
    $_SESSION = [];
    session_destroy();
    sendSuccess(['pesan' => 'Berhasil keluar']);
}

/** GET ?action=me — dipakai React saat halaman dibuka, untuk tahu masih login atau tidak. */
function me(): never
{
    $userId = (int) ($_SESSION['user_id'] ?? 0);
    if ($userId <= 0) {

        sendError('Belum masuk', 401);
    }

    sendSuccess([
        'id'       => $userId,
        'username' => $_SESSION['username'] ?? '',
    ]);
}
