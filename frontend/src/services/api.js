const API_BASE = import.meta.env.DEV ? '/api' : '/backend/api';

/**
 * Author : Aqsan
 * Wrapper fetch utama ke backend (otomatis atur API_BASE, cookie sesi, FormData, & redirect 401).
 * status : dipanggil oleh semua services/*.js (auth.js, master.js, transactions.js, reports.js).
 */

export async function apiRequest(endpoint, options = {}) {
    const { params, ...fetchOptions } = options;
    const isFormData = fetchOptions.body instanceof FormData;

    let url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    if (params && typeof params === 'object') {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            searchParams.append(key, String(value));
        }
        });
        const qs = searchParams.toString();
        if (qs) {
        url += `${url.includes('?') ? '&' : '?'}${qs}`;
        }
    }

    const headers = {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(fetchOptions.headers || {}),
    };

    const response = await fetch(url, {
        credentials: 'include',
        ...fetchOptions,
        headers,
    });

    const text = await response.text();
    let data;
    try {
        data = text ? JSON.parse(text) : {};
    } catch {
        throw new Error('Invalid server response.');
    }

    // sesi habis atau belum masuk: arahkan ke halaman login,
    // kecuali permintaan itu memang ke auth.php (login, daftar, cek sesi)
    if (response.status === 401 && !endpoint.includes('auth.php')) {
        const halamanAuth = ['/login', '/register'].includes(window.location.pathname);
        if (!halamanAuth) {
            window.location.assign('/login');
        }
    }

    if (!response.ok || data.success === false) {
        const error = new Error(data.message || `Request failed (${response.status}).`);
        error.status = response.status;
        error.errors = data.errors || {};
        throw error;
    }

    return data.data !== undefined ? data.data : data;
}