<?php

/**
 * Author : Aqsan
 * Endpoint laporan keuangan (ringkasan saldo real-time, rekap per kategori, dan tren bulanan).
 * status : dipanggil oleh services/reports.js, Home.jsx, dan Reports.jsx.
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/database.php';
require_once __DIR__ . '/../includes/auth_check.php';
require_once __DIR__ . '/../includes/helpers.php';
require_once __DIR__ . '/../includes/query_filter.php';

requireMethod('GET');

$pdo = db();

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$userId = (int) ($_SESSION['user_id'] ?? 0);
if ($userId <= 0) {
    sendError('Sesi tidak valid. Silakan login kembali.', 401);
}

$action = strtolower(trim((string) ($_GET['action'] ?? 'overview')));

try {
    match ($action) {
        'overview'      => sendSuccess([
            'summary'       => getSummaryReport($pdo, $userId, $_GET),
            'by_category'   => getCategoryReport($pdo, $userId, $_GET),
            'monthly_trend' => getMonthlyTrendReport($pdo, $userId, $_GET),
        ]),
        'summary'       => sendSuccess(getSummaryReport($pdo, $userId, $_GET)),
        'by_category'   => sendSuccess(getCategoryReport($pdo, $userId, $_GET)),
        'monthly_trend' => sendSuccess(getMonthlyTrendReport($pdo, $userId, $_GET)),
        default         => sendError("Parameter action '{$action}' tidak dikenali.", 400),
    };
} catch (PDOException $e) {
    sendError('Terjadi kesalahan saat memproses laporan.', 500);
}

function getSummaryReport(PDO $pdo, int $userId, array $queryParams): array
{
    $filter = buildTransactionFilter($userId, $queryParams);

    $sql = "
        SELECT
            COALESCE(SUM(CASE WHEN c.tipe = 'pemasukan' THEN t.nominal ELSE 0 END), 0) AS total_pemasukan,
            COALESCE(SUM(CASE WHEN c.tipe = 'pengeluaran' THEN t.nominal ELSE 0 END), 0) AS total_pengeluaran,
            COUNT(t.id) AS total_transaksi
        FROM transactions t
        INNER JOIN categories c ON t.category_id = c.id
        {$filter['where']}
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($filter['params']);
    $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: [];

    $pemasukan   = (float) ($row['total_pemasukan'] ?? 0);
    $pengeluaran = (float) ($row['total_pengeluaran'] ?? 0);

    $walletSql = "
        SELECT
            COALESCE(SUM(w.saldo_awal), 0)
            + COALESCE((
                SELECT SUM(CASE WHEN c2.tipe = 'pemasukan' THEN t2.nominal ELSE -t2.nominal END)
                FROM transactions t2
                INNER JOIN categories c2 ON t2.category_id = c2.id
                WHERE t2.user_id = :user_id_tx
            ), 0) AS total_saldo
        FROM wallets w
        WHERE w.user_id = :user_id_wallet
    ";

    $walletStmt = $pdo->prepare($walletSql);
    $walletStmt->execute([
        ':user_id_tx'     => $userId,
        ':user_id_wallet' => $userId,
    ]);
    $totalSaldo = (float) $walletStmt->fetchColumn();

    return [
        'total_pemasukan'   => $pemasukan,
        'total_pengeluaran' => $pengeluaran,
        'selisih'           => $pemasukan - $pengeluaran,
        'total_saldo'       => $totalSaldo,
        'total_transaksi'   => (int) ($row['total_transaksi'] ?? 0),
    ];
}

function getCategoryReport(PDO $pdo, int $userId, array $queryParams): array
{
    $filter = buildTransactionFilter($userId, $queryParams);

    $sql = "
        SELECT
            c.id AS category_id,
            c.nama,
            c.ikon,
            c.tipe,
            COALESCE(SUM(t.nominal), 0) AS total,
            COUNT(t.id) AS jumlah_transaksi
        FROM transactions t
        INNER JOIN categories c ON t.category_id = c.id
        {$filter['where']}
        GROUP BY c.id, c.nama, c.ikon, c.tipe
        ORDER BY total DESC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($filter['params']);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    return array_map(static fn(array $row): array => [
        'category_id'      => (int) $row['category_id'],
        'nama'             => $row['nama'],
        'ikon'             => $row['ikon'],
        'tipe'             => $row['tipe'],
        'total'            => (float) $row['total'],
        'jumlah_transaksi' => (int) $row['jumlah_transaksi'],
    ], $rows);
}

function getMonthlyTrendReport(PDO $pdo, int $userId, array $queryParams): array
{
    $filter = buildTransactionFilter($userId, $queryParams);

    $sql = "
        SELECT
            DATE_FORMAT(t.tanggal, '%Y-%m') AS bulan,
            COALESCE(SUM(CASE WHEN c.tipe = 'pemasukan' THEN t.nominal ELSE 0 END), 0) AS pemasukan,
            COALESCE(SUM(CASE WHEN c.tipe = 'pengeluaran' THEN t.nominal ELSE 0 END), 0) AS pengeluaran
        FROM transactions t
        INNER JOIN categories c ON t.category_id = c.id
        {$filter['where']}
        GROUP BY DATE_FORMAT(t.tanggal, '%Y-%m')
        ORDER BY bulan ASC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($filter['params']);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    return array_map(static fn(array $row): array => [
        'bulan'       => $row['bulan'],
        'pemasukan'   => (float) $row['pemasukan'],
        'pengeluaran' => (float) $row['pengeluaran'],
    ], $rows);
}