const NotificationModel = require('../models/NotificationModel');
const { NotFoundError, ForbiddenError } = require('../utils/errorHandler');

exports.getNotifications = async (req, res, next) => {
    try {
        const { limit = 25 } = req.query;
        const notifications = await NotificationModel.findByUser(req.user.id, parseInt(limit, 10));
        const unreadCount = await NotificationModel.getUnreadCount(req.user.id);

        res.json({
            success: true,
            data: notifications,
            meta: { unreadCount }
        });
    } catch (error) {
        next(error);
    }
};

exports.markAsRead = async (req, res, next) => {
    try {
        const { notificationId } = req.params;
        const notification = await NotificationModel.findById(notificationId);

        if (!notification) {
            throw new NotFoundError('Notification');
        }

        if (Number(notification.user_id) !== Number(req.user.id)) {
            throw new ForbiddenError('You cannot update this notification');
        }

        const updated = await NotificationModel.markAsRead(notificationId);

        res.json({
            success: true,
            message: 'Notification marked as read',
            data: updated
        });
    } catch (error) {
        next(error);
    }
};

exports.markAllAsRead = async (req, res, next) => {
    try {
        const updatedCount = await NotificationModel.markAllAsRead(req.user.id);

        res.json({
            success: true,
            message: `${updatedCount} notification(s) marked as read`
        });
    } catch (error) {
        next(error);
    }
};
