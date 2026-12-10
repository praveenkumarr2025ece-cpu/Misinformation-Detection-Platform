
import { io } from 'socket.io-client';
import { API_BASE_URL } from './axios';

const socket = io(API_BASE_URL, {
    autoConnect: false,

    auth: (callback) => {
        const token = localStorage.getItem('token');

        callback({
            token: token
        });
    }
});

export default socket;
