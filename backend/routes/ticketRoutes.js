// ============================================================
// Ticket Routes
// ============================================================

const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const { authenticate, isAdmin } = require('../middleware/authMiddleware');
const { uploadMultiple, handleUploadError } = require('../middleware/uploadMiddleware');
router.post('/public', uploadMultiple, handleUploadError, ticketController.createPublicTicket);

router.post('/', authenticate, uploadMultiple, handleUploadError, ticketController.createTicket);
/**
 * @route   POST /api/tickets
 * @desc    Create new ticket
 * @access  Private (Customer, Agent, Admin)
 */
router.post('/', authenticate, uploadMultiple, handleUploadError, ticketController.createTicket);

/**
 * @route   GET /api/tickets
 * @desc    Get all tickets (filtered by role)
 * @access  Private
 */
router.get('/', authenticate, ticketController.getAllTickets);

/**
 * @route   GET /api/tickets/:ticketId
 * @desc    Get ticket by ID
 * @access  Private
 */
router.get('/stats/overview', authenticate, isAdmin, ticketController.getStatistics);

/**
 * @route   GET /api/tickets/dashboard/summary
 * @desc    Get role-aware dashboard summary
 * @access  Private
 */
router.get('/dashboard/summary', authenticate, ticketController.getDashboardSummary);

/**
 * @route   GET /api/tickets/:ticketId/history
 * @desc    Get ticket activity history
 * @access  Private
 */
router.get('/:ticketId/history', authenticate, ticketController.getTicketHistory);

/**
 * @route   GET /api/tickets/:ticketId
 * @desc    Get ticket by ID
 * @access  Private
 */
router.get('/:ticketId', authenticate, ticketController.getTicket);

/**
 * @route   PUT /api/tickets/:ticketId
 * @desc    Update ticket
 * @access  Private
 */
router.put('/:ticketId', authenticate, ticketController.updateTicket);

/**
 * @route   POST /api/tickets/:ticketId/assign
 * @desc    Assign ticket to agent
 * @access  Private (Admin)
 */
router.post('/:ticketId/assign', authenticate, isAdmin, ticketController.assignTicket);

/**
 * @route   POST /api/tickets/:ticketId/accept
 * @desc    Accept an open ticket into agent workflow
 * @access  Private (Agent/Admin)
 */
router.post('/:ticketId/accept', authenticate, ticketController.acceptTicket);

/**
 * @route   POST /api/tickets/:ticketId/close
 * @desc    Close ticket
 * @access  Private
 */
router.post('/:ticketId/close', authenticate, ticketController.closeTicket);

/**
 * @route   GET /api/tickets/stats/overview
 * @desc    Get ticket statistics
 * @access  Private (Admin)
 */
router.delete('/:ticketId', authenticate, isAdmin, ticketController.deleteTicket);

module.exports = router;
