// ============================================================
// Main Server File
// ============================================================

const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

// Import middleware
const { requestLogger, developmentLogger } = require('./middleware/logger');
const { errorHandler } = require('./utils/errorHandler');

// Import routes
const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const commentRoutes = require('./routes/commentRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const metaRoutes = require('./routes/metaRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const { initializeSocket, getIo } = require('./socket');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// ============================================================
// MIDDLEWARE SETUP
// ============================================================

// Security middleware
app.use(helmet());

// CORS configuration
const normalizeOrigin = (origin = '') => origin.trim().replace(/\/+$/, '');
const defaultOrigins = ['http://localhost:3000', 'http://localhost:3001'];
const devBackendOrigins = ['http://localhost:5000', 'http://127.0.0.1:5000'];
const configuredOrigins = (process.env.CORS_ORIGIN || defaultOrigins.join(','))
    .split(',')
    .map((origin) => normalizeOrigin(origin))
    .filter(Boolean);

const allowedOrigins = configuredOrigins
    .concat(process.env.NODE_ENV !== 'production' ? devBackendOrigins : [])
    .map((origin) => normalizeOrigin(origin))
    .filter(Boolean);

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }

        const normalizedOrigin = normalizeOrigin(origin);
        if (allowedOrigins.includes(normalizedOrigin)) {
            return callback(null, true);
        }

        return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use((req, res, next) => {
    req.io = getIo();
    next();
});

// Request logging
if (process.env.NODE_ENV === 'development') {
    app.use(developmentLogger);
} else {
    app.use(requestLogger);
}

// ============================================================
// API ROUTES
// ============================================================

// API version prefix
const apiPrefix = '/api/v1';

// Authentication routes
app.use(`${apiPrefix}/auth`, authRoutes);

// Ticket routes
app.use(`${apiPrefix}/tickets`, ticketRoutes);

// Comment/Attachment routes
app.use(`${apiPrefix}/tickets/:ticketId/comments`, commentRoutes);

// User routes
app.use(`${apiPrefix}/users`, userRoutes);

// Admin routes
app.use(`${apiPrefix}/admin`, adminRoutes);

// Shared metadata routes
app.use(`${apiPrefix}/meta`, metaRoutes);

// Notification routes
app.use(`${apiPrefix}/notifications`, notificationRoutes);

// ============================================================
// STATIC FILES
// ============================================================

// Serve uploaded files
app.use('/uploads', express.static(process.env.UPLOAD_FOLDER || 'uploads'));

// ============================================================
// HEALTH CHECK ENDPOINT
// ============================================================

app.get(`${apiPrefix}/health`, (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// ============================================================
// 404 HANDLER
// ============================================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.path
    });
});

// ============================================================
// ERROR HANDLER MIDDLEWARE
// ============================================================

app.use(errorHandler);

// ============================================================
// START SERVER
// ============================================================

initializeSocket(server);

server.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════╗
║   IT Support Management System - Backend Server        ║
║                                                        ║
║   Environment: ${process.env.NODE_ENV || 'development'}
║   Port: ${PORT}
║   CORS Origin: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}
╚════════════════════════════════════════════════════════╝
    `);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down gracefully...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

module.exports = app;
