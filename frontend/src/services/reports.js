import { apiRequest } from './api';

export function getReports(filters = {}) {
    return apiRequest('/reports.php', {
        method: 'GET',
        params: filters,
    });
}