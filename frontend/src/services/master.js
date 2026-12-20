import { apiRequest } from './api';

export function getWallets() {
    return apiRequest('/wallets.php').then((res) =>
        Array.isArray(res) ? res : res?.wallets || []
    );
}

export function getCategories(tipe) {
    return apiRequest('/categories.php', { params: { tipe } }).then((res) =>
        Array.isArray(res) ? res : res?.categories || []
    );
}

export function createCategory(data) {
    return apiRequest('/categories.php', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export function createWallet(data) {
    return apiRequest('/wallets.php', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export function updateWallet(id, data) {
    return apiRequest('/wallets.php', {
        method: 'PUT',
        params: { id },
        body: JSON.stringify(data),
    });
}

export function deleteWallet(id) {
    return apiRequest('/wallets.php', {
        method: 'DELETE',
        params: { id },
    });
}