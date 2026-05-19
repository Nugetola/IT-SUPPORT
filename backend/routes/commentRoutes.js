// ============================================================
// Comment Routes
// ============================================================

const express = require('express');
const router = express.Router({ mergeParams: true });
const commentController = require('../controllers/commentController');
const { authenticate } = require('../middleware/authMiddleware');
const { uploadSingle, handleUploadError } = require('../middleware/uploadMiddleware');

/**
 * @route   POST /api/tickets/:ticketId/comments
 * @desc    Add comment to ticket
 * @access  Private
 */
router.post('/', authenticate, commentController.addComment);

/**
 * @route   GET /api/tickets/:ticketId/comments
 * @desc    Get ticket comments
 * @access  Private
 */
router.get('/', authenticate, commentController.getComments);

/**
 * @route   PUT /api/tickets/:ticketId/comments/:commentId
 * @desc    Update comment
 * @access  Private
 */
router.put('/:commentId', authenticate, commentController.updateComment);

/**
 * @route   DELETE /api/tickets/:ticketId/comments/:commentId
 * @desc    Delete comment
 * @access  Private
 */
router.delete('/:commentId', authenticate, commentController.deleteComment);

/**
 * @route   POST /api/tickets/:ticketId/attachments
 * @desc    Upload attachment
 * @access  Private
 */
router.post('/attachments/upload', authenticate, uploadSingle, handleUploadError, commentController.uploadAttachment);

/**
 * @route   GET /api/tickets/:ticketId/attachments
 * @desc    Get ticket attachments
 * @access  Private
 */
router.get('/attachments/list', authenticate, commentController.getAttachments);

/**
 * @route   GET /api/tickets/:ticketId/attachments/:attachmentId/download
 * @desc    Download attachment
 * @access  Private
 */
router.get('/attachments/:attachmentId/download', authenticate, commentController.downloadAttachment);

/**
 * @route   DELETE /api/tickets/:ticketId/attachments/:attachmentId
 * @desc    Delete attachment
 * @access  Private
 */
router.delete('/attachments/:attachmentId', authenticate, commentController.deleteAttachment);

module.exports = router;
