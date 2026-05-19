// ============================================================
// Admin Controller
// ============================================================

const { DepartmentModel, CategoryModel } = require('../models/DepartmentModel');
const NotificationModel = require('../models/NotificationModel');
const { sanitizeInput } = require('../utils/validators');
const {
    ValidationError,
    NotFoundError
} = require('../utils/errorHandler');
const pool = require('../config/database');

// ============================================================
// DEPARTMENT MANAGEMENT
// ============================================================

/**
 * Create department
 */
exports.createDepartment = async (req, res, next) => {
    try {
        const { name, description, code } = req.body;

        if (!name || !code) {
            throw new ValidationError('Department name and code are required');
        }

        const department = await DepartmentModel.create({
            name: sanitizeInput(name),
            description: description ? sanitizeInput(description) : null,
            code: code.toUpperCase()
        });

        res.status(201).json({
            success: true,
            message: 'Department created successfully',
            data: department
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all departments
 */
exports.getAllDepartments = async (req, res, next) => {
    try {
        const { includeInactive = false } = req.query;
        const departments = await DepartmentModel.findAll(includeInactive === 'true');

        res.json({
            success: true,
            data: departments
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get department by ID
 */
exports.getDepartment = async (req, res, next) => {
    try {
        const { departmentId } = req.params;

        const department = await DepartmentModel.findById(departmentId);
        if (!department) {
            throw new NotFoundError('Department');
        }

        res.json({
            success: true,
            data: department
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update department
 */
exports.updateDepartment = async (req, res, next) => {
    try {
        const { departmentId } = req.params;
        const { name, description, code, status } = req.body;

        const department = await DepartmentModel.findById(departmentId);
        if (!department) {
            throw new NotFoundError('Department');
        }

        const updateData = {};
        if (name) updateData.name = sanitizeInput(name);
        if (description !== undefined) updateData.description = sanitizeInput(description);
        if (code) updateData.code = code.toUpperCase();
        if (status) updateData.status = status;

        const updatedDept = await DepartmentModel.update(departmentId, updateData);

        res.json({
            success: true,
            message: 'Department updated successfully',
            data: updatedDept
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete department
 */
exports.deleteDepartment = async (req, res, next) => {
    try {
        const { departmentId } = req.params;

        const department = await DepartmentModel.findById(departmentId);
        if (!department) {
            throw new NotFoundError('Department');
        }

        await DepartmentModel.delete(departmentId);

        res.json({
            success: true,
            message: 'Department deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// ============================================================
// CATEGORY MANAGEMENT
// ============================================================

/**
 * Create category
 */
exports.createCategory = async (req, res, next) => {
    try {
        const { name, description, icon, color } = req.body;

        if (!name) {
            throw new ValidationError('Category name is required');
        }

        const category = await CategoryModel.create({
            name: sanitizeInput(name),
            description: description ? sanitizeInput(description) : null,
            icon: icon || null,
            color: color || null
        });

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: category
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all categories
 */
exports.getAllCategories = async (req, res, next) => {
    try {
        const { includeInactive = false } = req.query;
        const categories = await CategoryModel.findAll(includeInactive === 'true');

        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get category by ID
 */
exports.getCategory = async (req, res, next) => {
    try {
        const { categoryId } = req.params;

        const category = await CategoryModel.findById(categoryId);
        if (!category) {
            throw new NotFoundError('Category');
        }

        res.json({
            success: true,
            data: category
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update category
 */
exports.updateCategory = async (req, res, next) => {
    try {
        const { categoryId } = req.params;
        const { name, description, icon, color, status } = req.body;

        const category = await CategoryModel.findById(categoryId);
        if (!category) {
            throw new NotFoundError('Category');
        }

        const updateData = {};
        if (name) updateData.name = sanitizeInput(name);
        if (description !== undefined) updateData.description = sanitizeInput(description);
        if (icon !== undefined) updateData.icon = icon;
        if (color !== undefined) updateData.color = color;
        if (status) updateData.status = status;

        const updatedCat = await CategoryModel.update(categoryId, updateData);

        res.json({
            success: true,
            message: 'Category updated successfully',
            data: updatedCat
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete category
 */
exports.deleteCategory = async (req, res, next) => {
    try {
        const { categoryId } = req.params;

        const category = await CategoryModel.findById(categoryId);
        if (!category) {
            throw new NotFoundError('Category');
        }

        await CategoryModel.delete(categoryId);

        res.json({
            success: true,
            message: 'Category deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// ============================================================
// NOTIFICATION MANAGEMENT
// ============================================================

/**
 * Get user notifications
 */
exports.getNotifications = async (req, res, next) => {
    try {
        const { limit = 50 } = req.query;

        const notifications = await NotificationModel.findByUser(req.user.id, parseInt(limit));

        res.json({
            success: true,
            data: notifications
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get unread notifications count
 */
exports.getUnreadCount = async (req, res, next) => {
    try {
        const count = await NotificationModel.getUnreadCount(req.user.id);

        res.json({
            success: true,
            data: { unreadCount: count }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Mark notification as read
 */
exports.markAsRead = async (req, res, next) => {
    try {
        const { notificationId } = req.params;

        const notification = await NotificationModel.findById(notificationId);
        if (!notification) {
            throw new NotFoundError('Notification');
        }

        await NotificationModel.markAsRead(notificationId);

        res.json({
            success: true,
            message: 'Notification marked as read'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Mark all notifications as read
 */
exports.markAllAsRead = async (req, res, next) => {
    try {
        const count = await NotificationModel.markAllAsRead(req.user.id);

        res.json({
            success: true,
            message: `${count} notification(s) marked as read`
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete notification
 */
exports.deleteNotification = async (req, res, next) => {
    try {
        const { notificationId } = req.params;

        const notification = await NotificationModel.findById(notificationId);
        if (!notification) {
            throw new NotFoundError('Notification');
        }

        await NotificationModel.delete(notificationId);

        res.json({
            success: true,
            message: 'Notification deleted'
        });
    } catch (error) {
        next(error);
    }
};

// ============================================================
// DASHBOARD STATISTICS
// ============================================================

/**
 * Get dashboard statistics
 */
exports.getDashboardStats = async (req, res, next) => {
    try {
        const query = `
            SELECT
                (SELECT COUNT(*) FROM tickets) as total_tickets,
                (SELECT COUNT(*) FROM tickets WHERE status = 'open') as open_tickets,
                (SELECT COUNT(*) FROM tickets WHERE status = 'in_progress') as in_progress_tickets,
                (SELECT COUNT(*) FROM tickets WHERE status = 'resolved') as resolved_tickets,
                (SELECT COUNT(*) FROM users WHERE role = 'customer') as total_customers,
                (SELECT COUNT(*) FROM users WHERE role = 'agent') as total_agents,
                (SELECT COUNT(*) FROM departments) as total_departments,
                (SELECT COUNT(*) FROM categories) as total_categories
        `;

        const result = await pool.query(query);
        const stats = result.rows[0];

        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get system reports
 */
exports.getSystemReports = async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;

        let dateFilter = '';
        const values = [];

        if (startDate && endDate) {
            dateFilter = ` WHERE t.created_at BETWEEN $1 AND $2`;
            values.push(startDate, endDate);
        }

        const query = `
            SELECT 
                COUNT(*) as total_tickets,
                COUNT(CASE WHEN t.status = 'resolved' THEN 1 END) as resolved_tickets,
                COUNT(CASE WHEN t.priority = 'urgent' THEN 1 END) as urgent_tickets,
                COUNT(CASE WHEN t.priority = 'high' THEN 1 END) as high_priority_tickets,
                ROUND(AVG(EXTRACT(DAY FROM (t.updated_at - t.created_at)))::numeric, 2) as avg_resolution_days
            FROM tickets t
            ${dateFilter}
        `;

        const result = await pool.query(query, values);
        const report = result.rows[0];

        res.json({
            success: true,
            data: report
        });
    } catch (error) {
        next(error);
    }
};
