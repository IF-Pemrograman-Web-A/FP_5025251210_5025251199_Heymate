<?php

declare(strict_types=1);

$baseUrl = 'http://localhost/Final%20Project/FP_5025251210_5025251199_Heymate/backend/api';
$rootDir = dirname(__DIR__);
$cookieFile = __DIR__ . '/.test_cookie_a.txt';
if (file_exists($cookieFile)) {
    unlink($cookieFile);
}

$passed = 0;
$failed = 0;

function requestApi(string $url, string $method = 'GET', ?array $payload = null, string $cookieFile = ''): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_COOKIEJAR => $cookieFile,
        CURLOPT_COOKIEFILE => $cookieFile,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    ]);

    if ($payload !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    }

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

echo "=== HeyMate Test Suite [A] - Reports, Filter & PWA ===\n\n";

$tc1 = requestApi("{$baseUrl}/reports.php", 'GET', null, $cookieFile);
assertTest(
    'TC-A1: Reports endpoint blocks unauthorized access (HTTP 401)',
    $tc1['status'] === 401 && ($tc1['body']['success'] ?? true) === false,
    "Expected HTTP 401, got {$tc1['status']}"
);

$testUser = [
    'username' => 'qa_tester_' . time(),
    'password' => 'TestPass123!',
    'konfirmasi' => 'TestPass123!',
];
requestApi("{$baseUrl}/auth.php?action=register", 'POST', $testUser, $cookieFile);
requestApi("{$baseUrl}/auth.php?action=login", 'POST', [
    'username' => $testUser['username'],
    'password' => $testUser['password'],
], $cookieFile);

$tc2 = requestApi("{$baseUrl}/reports.php", 'GET', null, $cookieFile);
$summary = $tc2['body']['data']['summary'] ?? [];
assertTest(
    'TC-A2: Reports endpoint returns valid summary fields',
    ($tc2['body']['success'] ?? false) === true
        && array_key_exists('total_saldo', $summary)
        && array_key_exists('total_pemasukan', $summary)
        && array_key_exists('total_pengeluaran', $summary)
        && array_key_exists('selisih', $summary),
    $tc2['body']['message'] ?? 'Missing required summary keys'
);

$tc3 = requestApi("{$baseUrl}/reports.php?dari=2026-01-01&sampai=2026-12-31&tipe=pengeluaran", 'GET', null, $cookieFile);
assertTest(
    'TC-A3: Reports endpoint filters by date range and type',
    ($tc3['body']['success'] ?? false) === true
        && isset($tc3['body']['data']['by_category'])
        && isset($tc3['body']['data']['monthly_trend']),
    $tc3['body']['message'] ?? 'Filter query failed'
);

$income = (float) ($summary['total_pemasukan'] ?? 0);
$expense = (float) ($summary['total_pengeluaran'] ?? 0);
$net = (float) ($summary['selisih'] ?? 0);
assertTest(
    'TC-A4: Net cash flow matches total_pemasukan minus total_pengeluaran',
    abs(($income - $expense) - $net) < 0.01,
    'Expected ' . ($income - $expense) . ", got {$net}"
);

$manifestPath = $rootDir . '/frontend/public/manifest.json';
$swPath = $rootDir . '/frontend/public/sw.js';
$manifestValid = file_exists($manifestPath) && json_decode((string) file_get_contents($manifestPath), true) !== null;
assertTest(
    'TC-A5: PWA manifest.json and service worker sw.js exist and are valid',
    $manifestValid && file_exists($swPath),
    'Missing or invalid PWA assets'
);

if (file_exists($cookieFile)) {
    unlink($cookieFile);
}

echo "\nResult: {$passed} passed, {$failed} failed.\n";
exit($failed > 0 ? 1 : 0);