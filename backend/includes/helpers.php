<?php

/**
 * Author: Aqsan
 * Helper standar API (format respons JSON, baca input, validasi tanggal, cek metode HTTP).
 * Status: dipanggil oleh semua endpoint API.
 */

declare(strict_types=1);

function sendSuccess(mixed $data = null, int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');

    echo json_encode([
        'success' => true,
        'data'    => $data,
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

function sendError(string $message, int $statusCode = 400, array $errors = []): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');

    $payload = [
        'success' => false,
        'message' => $message,
    ];

    if (!empty($errors)) {
        $payload['errors'] = $errors;
    }

    echo json_encode($payload, JSON_UNESCAPED_UNICODE);

    exit;
}

function getJsonInput(): array
{
    $rawInput = file_get_contents('php://input');
    if ($rawInput === false || trim($rawInput) === '') {
        return [];
    }

    $decoded = json_decode($rawInput, true);
    return is_array($decoded) ? $decoded : [];
}

function validateRequired(array $data, array $fields): array
{
    $errors = [];

    foreach ($fields as $field) {
        if (!array_key_exists($field, $data)) {
            $errors[$field] = "Field '{$field}' wajib diisi.";
            continue;
        }

        $value = $data[$field];
        if ($value === null || (is_string($value) && trim($value) === '')) {
            $errors[$field] = "Field '{$field}' tidak boleh kosong.";
        }
    }

    return $errors;
}

function isValidDate(string $date): bool
{
    $dt = DateTime::createFromFormat('Y-m-d', $date);
    return $dt !== false && $dt->format('Y-m-d') === $date;
}

function requireMethod(string|array $allowedMethods): void
{
    $allowed = is_array($allowedMethods) ? $allowedMethods : [$allowedMethods];
    $allowed = array_map('strtoupper', $allowed);
    $current = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

    if (!in_array($current, $allowed, true)) {
        sendError("Metode HTTP '{$current}' tidak diizinkan.", 405);
    }
}