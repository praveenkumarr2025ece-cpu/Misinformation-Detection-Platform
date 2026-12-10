
import axios from 'axios';

export const API_BASE_URL = (
    import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

const API = axios.create({
    baseURL: API_BASE_URL
});

export default API;
