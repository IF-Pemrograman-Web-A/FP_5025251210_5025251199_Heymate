const API_BASE = '/api';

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

    if (!response.ok || data.success === false) {
        throw new Error(data.message || `Request failed (${response.status}).`);
    }

    return data.data !== undefined ? data.data : data;
}