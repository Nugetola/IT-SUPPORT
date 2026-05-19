// ============================================================
// Admin Routes
// ============================================================

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const platformPresenceController = require('../controllers/platformPresenceController');
const { authenticate, isAdmin } = require('../middleware/authMiddleware');


// ============================================================
// DEPARTMENT ROUTES
// ============================================================

/**
 * @route   POST /api/admin/departments
 * @desc    Create department
 * @access  Private (Admin)
 */
router.post('/departments', authenticate, isAdmin, adminController.createDepartment);

/**
 * @route   GET /api/admin/departments
 * @desc    Get all departments
 * @access  Private (Admin)
 */
router.get('/departments', authenticate, isAdmin, adminController.getAllDepartments);

/**
 * @route   GET /api/admin/departments/:departmentId
 * @desc    Get department by ID
 * @access  Private (Admin)
 */
router.get('/departments/:departmentId', authenticate, isAdmin, adminController.getDepartment);

/**
 * @route   PUT /api/admin/departments/:departmentId
 * @desc    Update department
 * @access  Private (Admin)
 */
router.put('/departments/:departmentId', authenticate, isAdmin, adminController.updateDepartment);

/**
 * @route   DELETE /api/admin/departments/:departmentId
 * @desc    Delete department
 * @access  Private (Admin)
 */
router.delete('/departments/:departmentId', authenticate, isAdmin, adminController.deleteDepartment);

// ============================================================
// CATEGORY ROUTES
// ============================================================

/**
 * @route   POST /api/admin/categories
 * @desc    Create category
 * @access  Private (Admin)
 */
router.post('/categories', authenticate, isAdmin, adminController.createCategory);

/**
 * @route   GET /api/admin/categories
 * @desc    Get all categories
 * @access  Private (Admin)
 */
router.get('/categories', authenticate, isAdmin, adminController.getAllCategories);

/**
 * @route   GET /api/admin/categories/:categoryId
 * @desc    Get category by ID
 * @access  Private (Admin)
 */
router.get('/categories/:categoryId', authenticate, isAdmin, adminController.getCategory);

/**
 * @route   PUT /api/admin/categories/:categoryId
 * @desc    Update category
 * @access  Private (Admin)
 */
router.put('/categories/:categoryId', authenticate, isAdmin, adminController.updateCategory);

/**
 * @route   DELETE /api/admin/categories/:categoryId
 * @desc    Delete category
 * @access  Private (Admin)
 */
router.delete('/categories/:categoryId', authenticate, isAdmin, adminController.deleteCategory);

// ============================================================
// NOTIFICATION ROUTES
// ============================================================

/**
 * @route   GET /api/admin/notifications
 * @desc    Get user notifications
 * @access  Private
 */
router.get('/notifications', authenticate, adminController.getNotifications);

/**
 * @route   GET /api/admin/notifications/unread/count
 * @desc    Get unread count
 * @access  Private
 */
router.get('/notifications/unread/count', authenticate, adminController.getUnreadCount);

/**
 * @route   PUT /api/admin/notifications/:notificationId/read
 * @desc    Mark notification as read
 * @access  Private
 */
router.put('/notifications/:notificationId/read', authenticate, adminController.markAsRead);

/**
 * @route   PUT /api/admin/notifications/read-all
 * @desc    Mark all notifications as read
 * @access  Private
 */
router.put('/notifications/read-all', authenticate, adminController.markAllAsRead);

/**
 * @route   DELETE /api/admin/notifications/:notificationId
 * @desc    Delete notification
 * @access  Private
 */
router.delete('/notifications/:notificationId', authenticate, adminController.deleteNotification);

// ============================================================
// DASHBOARD ROUTES
// ============================================================

/**
 * @route   GET /api/admin/dashboard/stats
 * @desc    Get dashboard statistics
 * @access  Private (Admin)
 */
router.get('/dashboard/stats', authenticate, isAdmin, adminController.getDashboardStats);

/**
 * @route   GET /api/admin/users/presence
 * @desc    Get platform users with current online/offline presence
 * @access  Private (Admin)
 */
router.get('/users/presence', authenticate, isAdmin, platformPresenceController.getPlatformUsersPresence);

/**
 * @route   GET /api/admin/reports
 * @desc    Get system reports
 * @access  Private (Admin)
 */
router.get('/reports', authenticate, isAdmin, adminController.getSystemReports);

module.exports = router;

