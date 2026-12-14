import { apiRequest } from './api';

export function login(username, password) {
    return apiRequest('/auth.php?action=login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
    });
}

export function register(username, password, konfirmasi) {
    return apiRequest('/auth.php?action=register', {
        method: 'POST',
        body: JSON.stringify({ username, password, konfirmasi }),
    });
}

export function logout() {
    return apiRequest('/auth.php?action=logout', { method: 'POST' });
}

export function getMe() {
    return apiRequest('/auth.php?action=me');
}
