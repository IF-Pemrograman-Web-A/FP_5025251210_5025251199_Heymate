import { apiRequest } from './api';

const PER_PAGE = 20;
const MAX_PAGES = 50;

export function getTransactions(filters = {}) {
    return apiRequest('/transactions.php', { params: filters }).then((res) =>
        Array.isArray(res) ? res : res?.transactions || []
    );
}

/**
 * Mengambil semua halaman transaksi. Backend membatasi 20 baris per halaman,
 * jadi halaman berikutnya diminta sampai halaman yang datang kurang dari 20.
 */
export async function getAllTransactions(filters = {}) {
    const semua = [];
    for (let page = 1; page <= MAX_PAGES; page += 1) {
        const rows = await getTransactions({ ...filters, page });
        semua.push(...rows);
        if (rows.length < PER_PAGE) break;
    }
    return semua;
}

/** Foto hanya bisa dikirim lewat FormData, sesuai api/transactions.php. */
export function createTransaction({ nominal, tanggal, wallet_id, category_id, catatan, foto }) {
    const body = new FormData();
    body.append('nominal', String(nominal));
    body.append('tanggal', tanggal);
    body.append('wallet_id', String(wallet_id));
    body.append('category_id', String(category_id));
    if (catatan) body.append('catatan', catatan);
    if (foto) body.append('foto', foto);

    return apiRequest('/transactions.php', { method: 'POST', body });
}

/** Menghapus transaksi berdasarkan ID (backend juga menghapus foto struk terkait). */
export function deleteTransaction(id) {
    return apiRequest('/transactions.php', {
        method: 'DELETE',
        params: { id },
    });
}

/** Memperbarui transaksi berdasarkan ID (memakai POST + _method=PUT agar PHP bisa membaca FormData/foto). */
export function updateTransaction(id, { nominal, tanggal, wallet_id, category_id, catatan, foto }) {
    const body = new FormData();
    body.append('_method', 'PUT');
    body.append('nominal', String(nominal));
    body.append('tanggal', tanggal);
    body.append('wallet_id', String(wallet_id));
    body.append('category_id', String(category_id));
    body.append('catatan', catatan || '');
    if (foto) body.append('foto', foto);

    return apiRequest('/transactions.php', {
        method: 'POST',
        params: { id },
        body,
    });
}