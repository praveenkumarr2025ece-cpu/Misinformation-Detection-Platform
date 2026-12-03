
import API from './axios';

export const testBackend = async () => {
    try {
        const response = await API.get('/');

        console.log('Backend response:', response.data);
    } catch (error) {
        console.log('Backend connection failed:', error.message);
    }
};
