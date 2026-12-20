import { apiRequest } from './api';

/**
 * Author : Aqsan
 * Service pemanggil endpoint /reports.php beserta parameter filter.
 * status : dipanggil oleh Home.jsx dan Reports.jsx.
 */

export function getReports(filters = {}) {
    return apiRequest('/reports.php', {
        method: 'GET',
        params: filters,
    });
}