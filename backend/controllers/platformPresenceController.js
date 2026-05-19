// ============================================================
// Platform Presence Controller
// ============================================================

const UserModel = require('../models/UserModel');
const { toPresencePayload } = require('../services/userPresenceService');


/**
 * Get platform users with current presence (online/offline)
 * @route   GET /api/admin/users/presence
 * @access  Private (Admin)
 */
exports.getPlatformUsersPresence = async (req, res, next) => {
    try {
        // Reuse existing filtering used by admin user list.
        const { role, status, departmentId, limit = 50 } = req.query;

        const filters = { role, status, departmentId };
        const users = await UserModel.findAll(filters);

        const sliced = users.slice(0, parseInt(limit, 10));

        const data = sliced.map(toPresencePayload);


        res.json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
};

