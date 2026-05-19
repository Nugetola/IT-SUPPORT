// ============================================================
// User Routes
// ============================================================

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize, isAdmin } = require('../middleware/authMiddleware');

/**
 * @route   GET /api/users/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile', authenticate, userController.getUserProfile);

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile', authenticate, userController.updateProfile);

/**
 * @route   GET /api/users
 * @desc    Get all users
 * @access  Private (Admin)
 */
router.get('/', authenticate, isAdmin, userController.getAllUsers);

/**
 * @route   POST /api/users
 * @desc    Create new user
 * @access  Private (Admin)
 */
router.post('/', authenticate, isAdmin, userController.createUser);

/**
 * @route   GET /api/users/agents/list
 * @desc    Get all agents
 * @access  Private
 */
router.get('/agents/list', authenticate, userController.getAllAgents);

/**
 * @route   GET /api/users/stats/overview
 * @desc    Get user statistics
 * @access  Private (Admin)
 */
router.get('/stats/overview', authenticate, isAdmin, userController.getUserStatistics);

/**
 * @route   GET /api/users/:userId
 * @desc    Get user profile
 * @access  Private
 */
router.get('/:userId', authenticate, userController.getUserProfile);

/**
 * @route   PUT /api/users/:userId
 * @desc    Update user
 * @access  Private (Admin)
 */
router.put('/:userId', authenticate, isAdmin, userController.updateUser);

/**
 * @route   DELETE /api/users/:userId
 * @desc    Delete user
 * @access  Private (Admin)
 */
router.delete('/:userId', authenticate, isAdmin, userController.deleteUser);

module.exports = router;
