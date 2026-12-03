
const API_URL = 'http://localhost:3000/reports';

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
