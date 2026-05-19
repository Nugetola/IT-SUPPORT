// ============================================================
// Request Logging Middleware
// ============================================================

const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../', 'logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// Custom token for request body (excluding sensitive data)
morgan.token('body', (req) => {
    if (req.method === 'POST' || req.method === 'PUT') {
        const body = { ...req.body };
        // Remove sensitive fields
        delete body.password;
        delete body.password_hash;
        delete body.password_reset_token;
        return JSON.stringify(body);
    }
    return '';
});

// Custom token for response time
morgan.token('response-time', (req, res) => {
    if (!res._header) return '';
    const responseTime = Date.now() - req._startTime;
    return responseTime + 'ms';
});

// Create write stream for access logs
const accessLogStream = fs.createWriteStream(
    path.join(logsDir, 'access.log'),
    { flags: 'a' }
);

// Define custom format
const morganFormat =
    ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time';

// Create morgan middleware
const requestLogger = morgan(morganFormat, {
    stream: accessLogStream
});

// Development logger (logs to console)
const developmentLogger = morgan(':method :url :status :response-time ms');

module.exports = {
    requestLogger,
    developmentLogger
};
