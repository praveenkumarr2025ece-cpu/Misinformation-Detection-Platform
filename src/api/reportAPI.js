
import { API_BASE_URL } from './axios';

const API_URL = `${API_BASE_URL}/reports`;

export const getReportSummary = async () => {
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_URL}/summary`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Failed to fetch reports');
    }

    return result.data;
};
