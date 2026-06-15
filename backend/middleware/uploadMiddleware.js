// ============================================================
// File Upload Middleware
// ============================================================

const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const uploadsRoot = path.join(__dirname, '../', process.env.UPLOAD_FOLDER || 'uploads');
if (!fs.existsSync(uploadsRoot)) {
    fs.mkdirSync(uploadsRoot, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const ticketFolder = req.params.ticketId
            ? path.join(uploadsRoot, `ticket-${req.params.ticketId}`)
            : uploadsRoot;

        if (!fs.existsSync(ticketFolder)) {
            fs.mkdirSync(ticketFolder, { recursive: true });
        }

        cb(null, ticketFolder);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const sanitizedBase = path
            .basename(file.originalname, path.extname(file.originalname))
            .replace(/[^a-zA-Z0-9-_]/g, '-')
            .slice(0, 60);
        cb(null, `${uniqueSuffix}-${sanitizedBase}${path.extname(file.originalname)}`);
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    const allowedMimes = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/jpg',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/zip',
        'text/plain'
    ];
    const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx', '.xls', '.xlsx', '.zip', '.txt'];
    const extension = path.extname(file.originalname).toLowerCase();

    if (!allowedMimes.includes(file.mimetype) || !allowedExtensions.includes(extension)) {
        return cb(new Error('Unsupported file type'), false);
    }

    cb(null, true);
};

// Create upload middleware
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 10485760
    }
});

// Middleware to handle single file upload
const uploadSingle = upload.single('file');

// Middleware to handle multiple file uploads
const uploadMultiple = upload.array('files', 5);

// Error handling middleware for upload errors
const handleUploadError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'FILE_TOO_LARGE') {
            return res.status(400).json({
                success: false,
                message: 'File size exceeds maximum allowed'
            });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                success: false,
                message: 'Maximum number of files exceeded'
            });
        }
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    if (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    next();
};

module.exports = {
    uploadSingle,
    uploadMultiple,
    handleUploadError
};
