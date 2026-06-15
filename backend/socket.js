const { Server } = require('socket.io');
const { verifyToken } = require('./utils/authUtils');

let ioInstance;
const onlineUsers = new Map();

const normalizeOrigin = (origin = '') => origin.trim().replace(/\/+$/, '');
const defaultOrigins = ['http://localhost:3000', 'http://localhost:3001'];
const devBackendOrigins = ['http://localhost:5000', 'http://127.0.0.1:5000'];
const initializeSocket = (server) => {
    const configuredOrigins = (process.env.CORS_ORIGIN || defaultOrigins.join(','))
        .split(',')
        .map((origin) => normalizeOrigin(origin))
        .filter(Boolean);

    const socketOrigins = configuredOrigins
        .concat(process.env.NODE_ENV !== 'production' ? devBackendOrigins : [])
        .map((origin) => normalizeOrigin(origin))
        .filter(Boolean);

    ioInstance = new Server(server, {
        cors: {
            origin: socketOrigins,
            credentials: true
        }
    });

    ioInstance.use((socket, next) => {
        try {
            const rawToken =
                socket.handshake.auth?.token ||
                socket.handshake.headers.authorization?.replace(/^Bearer\s+/i, '');

            if (!rawToken) {
                return next(new Error('Authentication token required'));
            }

            const decoded = verifyToken(rawToken);
            socket.user = {
                id: decoded.id,
                email: decoded.email,
                role: decoded.role
            };

            return next();
        } catch (error) {
            return next(new Error('Invalid socket token'));
        }
    });

    ioInstance.on('connection', (socket) => {
        const userRoom = `user:${socket.user.id}`;
        socket.join(userRoom);
        onlineUsers.set(String(socket.user.id), {
            socketId: socket.id,
            lastSeen: new Date().toISOString()
        });

        ioInstance.emit('presence:update', {
            userId: socket.user.id,
            status: 'online'
        });

        socket.on('ticket:join', (ticketId) => {
            socket.join(`ticket:${ticketId}`);
        });

        socket.on('ticket:leave', (ticketId) => {
            socket.leave(`ticket:${ticketId}`);
        });

        socket.on('typing:start', ({ ticketId }) => {
            socket.to(`ticket:${ticketId}`).emit('typing:update', {
                ticketId,
                userId: socket.user.id,
                email: socket.user.email,
                isTyping: true
            });
        });

        socket.on('typing:stop', ({ ticketId }) => {
            socket.to(`ticket:${ticketId}`).emit('typing:update', {
                ticketId,
                userId: socket.user.id,
                email: socket.user.email,
                isTyping: false
            });
        });

        socket.on('disconnect', () => {
            onlineUsers.delete(String(socket.user.id));
            ioInstance.emit('presence:update', {
                userId: socket.user.id,
                status: 'offline'
            });
        });
    });

    return ioInstance;
};

const getIo = () => ioInstance;

const emitToUser = (userId, event, payload) => {
    if (!ioInstance) {
        return;
    }

    ioInstance.to(`user:${userId}`).emit(event, payload);
};

const emitToTicket = (ticketId, event, payload) => {
    if (!ioInstance) {
        return;
    }

    ioInstance.to(`ticket:${ticketId}`).emit(event, payload);
};

const isUserOnline = (userId) => onlineUsers.has(String(userId));

module.exports = {
    initializeSocket,
    getIo,
    emitToUser,
    emitToTicket,
    isUserOnline
};
