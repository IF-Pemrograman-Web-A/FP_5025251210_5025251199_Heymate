<?php

/**
 * Author : Aqsan
 * Menyusun klausa WHERE dinamis dan aman (PDO placeholder) untuk filter transaksi & laporan.
 * Status : dipanggil oleh api/transactions.php dan api/reports.php.
 */

declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

function buildTransactionFilter(int $userId, array $queryParams): array
{
    $conditions = ['t.user_id = :user_id'];
    $params     = [':user_id' => $userId];

    $walletId = parsePositiveInt($queryParams, 'wallet_id');
    if ($walletId !== null) {
        $conditions[]         = 't.wallet_id = :wallet_id';
        $params[':wallet_id'] = $walletId;
    }

    $categoryId = parsePositiveInt($queryParams, 'category_id');
    if ($categoryId !== null) {
        $conditions[]           = 't.category_id = :category_id';
        $params[':category_id'] = $categoryId;
    }

    $tipe = parseEnumParam($queryParams, 'tipe', ['pemasukan', 'pengeluaran']);
    if ($tipe !== null) {
        $conditions[]    = 'c.tipe = :tipe';
        $params[':tipe'] = $tipe;
    }

    $dari   = parseDateParam($queryParams, 'dari');
    $sampai = parseDateParam($queryParams, 'sampai');

    if ($dari !== null && $sampai !== null && $dari > $sampai) {
        sendError("Tanggal 'dari' tidak boleh lebih besar dari tanggal 'sampai'.", 400);
    }

    if ($dari !== null) {
        $conditions[]    = 't.tanggal >= :dari';
        $params[':dari'] = $dari;
    }

    if ($sampai !== null) {
        $conditions[]      = 't.tanggal <= :sampai';
        $params[':sampai'] = $sampai;
    }

    return [
        'where'  => 'WHERE ' . implode(' AND ', $conditions),
        'params' => $params,
    ];
}

function parsePositiveInt(array $source, string $key): ?int
{
    if (!isset($source[$key]) || $source[$key] === '') {
        return null;
    }

    if (is_array($source[$key])) {
        sendError("Parameter '{$key}' tidak valid.", 400);
    }

    $value = filter_var($source[$key], FILTER_VALIDATE_INT);
    if ($value === false || $value <= 0) {
        sendError("Parameter '{$key}' harus berupa bilangan bulat positif.", 400);
    }

    return $value;
}

function parseEnumParam(array $source, string $key, array $allowedValues): ?string
{
    if (!isset($source[$key]) || $source[$key] === '') {
        return null;
    }

    if (!is_string($source[$key])) {
        sendError("Parameter '{$key}' tidak valid.", 400);
    }

    $value = strtolower(trim($source[$key]));
    if ($value === '') {
        return null;
    }

    if (!in_array($value, $allowedValues, true)) {
        $list = implode("' atau '", $allowedValues);
        sendError("Parameter '{$key}' hanya boleh bernilai '{$list}'.", 400);
    }

    return $value;
}

function parseDateParam(array $source, string $key): ?string
{
    if (!isset($source[$key]) || $source[$key] === '') {
        return null;
    }

    if (!is_string($source[$key])) {
        sendError("Parameter '{$key}' tidak valid.", 400);
    }

    $value = trim($source[$key]);
    if ($value === '') {
        return null;
    }

    if (!isValidDate($value)) {
        sendError("Format tanggal parameter '{$key}' tidak valid (gunakan YYYY-MM-DD).", 400);
    }

    return $value;
}