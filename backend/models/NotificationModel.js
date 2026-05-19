// ============================================================
// Notification Model - Database Operations
// ============================================================

const pool = require('../config/database');

class NotificationModel {
    /**
     * Create a new notification
     */
    static async create(notifData) {
        const {
            userId,
            ticketId,
            title,
            message,
            notificationType,
            isRead = false
        } = notifData;

        const query = `
            INSERT INTO notifications (
                user_id, ticket_id, title, message, 
                notification_type, is_read, created_at
            )
            VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
            RETURNING id, user_id, ticket_id, title, message, notification_type, is_read, created_at
        `;

        const result = await pool.query(query, [
            userId,
            ticketId || null,
            title,
            message,
            notificationType,
            isRead
        ]);

        return result.rows[0];
    }

    /**
     * Find notifications for user
     */
    static async findByUser(userId, limit = 50) {
        const query = `
            SELECT 
                id, ticket_id, title, message, notification_type,
                is_read, created_at
            FROM notifications
            WHERE user_id = $1
            ORDER BY created_at DESC
            LIMIT $2
        `;

        const result = await pool.query(query, [userId, limit]);
        return result.rows;
    }

    /**
     * Find unread notifications for user
     */
    static async findUnread(userId) {
        const query = `
            SELECT 
                id, ticket_id, title, message, notification_type,
                created_at
            FROM notifications
            WHERE user_id = $1 AND is_read = false
            ORDER BY created_at DESC
        `;

        const result = await pool.query(query, [userId]);
        return result.rows;
    }

    /**
     * Find notification by ID
     */
    static async findById(id) {
        const query = `
            SELECT * FROM notifications WHERE id = $1
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    /**
     * Mark notification as read
     */
    static async markAsRead(id) {
        const query = `
            UPDATE notifications
            SET is_read = true, read_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING id, is_read
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    /**
     * Mark all notifications for user as read
     */
    static async markAllAsRead(userId) {
        const query = `
            UPDATE notifications
            SET is_read = true, read_at = CURRENT_TIMESTAMP
            WHERE user_id = $1 AND is_read = false
            RETURNING id
        `;

        const result = await pool.query(query, [userId]);
        return result.rows.length;
    }

    /**
     * Get unread notification count for user
     */
    static async getUnreadCount(userId) {
        const query = `
            SELECT COUNT(*) as count FROM notifications
            WHERE user_id = $1 AND is_read = false
        `;

        const result = await pool.query(query, [userId]);
        return parseInt(result.rows[0].count);
    }

    /**
     * Delete notification
     */
    static async delete(id) {
        const query = `
            DELETE FROM notifications WHERE id = $1
            RETURNING id
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    /**
     * Delete all notifications for user
     */
    static async deleteAllForUser(userId) {
        const query = `
            DELETE FROM notifications WHERE user_id = $1
            RETURNING id
        `;

        const result = await pool.query(query, [userId]);
        return result.rows.length;
    }

    /**
     * Create notification for all admins
     */
    static async notifyAdmins(title, message, notificationType, ticketId = null) {
        const query = `
            INSERT INTO notifications (user_id, ticket_id, title, message, notification_type, created_at)
            SELECT id, $2, $1, $3, $4, CURRENT_TIMESTAMP
            FROM users
            WHERE role = 'admin' AND status = 'active'
            RETURNING id
        `;

        const result = await pool.query(query, [title, ticketId, message, notificationType]);
        return result.rows.length;
    }

    /**
     * Create notification for department staff
     */
    static async notifyDepartment(departmentId, title, message, notificationType, excludeUserId = null) {
        let query = `
            INSERT INTO notifications (user_id, title, message, notification_type, created_at)
            SELECT id, $1, $2, $3, CURRENT_TIMESTAMP
            FROM users
            WHERE department_id = $4 AND status = 'active'
        `;

        const values = [title, message, notificationType, departmentId];

        if (excludeUserId) {
            query += ' AND id != $5';
            values.push(excludeUserId);
        }

        query += ' RETURNING id';

        const result = await pool.query(query, values);
        return result.rows.length;
    }
}

module.exports = NotificationModel;
