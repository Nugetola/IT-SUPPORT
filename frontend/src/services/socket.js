import { io } from 'socket.io-client';

let socketInstance = null;

export const connectSocket = () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
        return null;
    }

    if (!socketInstance) {
        const baseUrl = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1')
            .replace('/api/v1', '');

        socketInstance = io(baseUrl, {
            auth: { token },
            transports: ['websocket']
        });
    }

    return socketInstance;
};

export const disconnectSocket = () => {
    if (socketInstance) {
        socketInstance.disconnect();
        socketInstance = null;
    }
};

export const getSocket = () => socketInstance;
