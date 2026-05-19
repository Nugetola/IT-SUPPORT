// ============================================================
// Authentication Middleware
// ============================================================

const { verifyToken } = require('../utils/authUtils');
const { UnauthorizedError, ForbiddenError } = require('../utils/errorHandler');
const pool = require('../config/database');

/**
 * Middleware to verify JWT token
 */
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new UnauthorizedError('No token provided');
        }

        const token = authHeader.substring(7);
        const decoded = verifyToken(token);

        // Verify user still exists in database
        const userResult = await pool.query(
            'SELECT id, first_name, last_name, email, role, status, department_id FROM users WHERE id = $1',
            [decoded.id]
        );

        if (userResult.rows.length === 0) {
            throw new UnauthorizedError('User not found');
        }

        const user = userResult.rows[0];

        if (user.status !== 'active') {
            throw new UnauthorizedError('User account is not active');
        }

        req.user = {
            id: user.id,
            firstName: user.first_name,
            lastName: user.last_name,
            email: user.email,
            role: user.role,
            departmentId: user.department_id
        };

        next();
    } catch (error) {
        if (error instanceof UnauthorizedError) {
            res.status(401).json({ success: false, message: error.message });
        } else {
            res.status(401).json({ success: false, message: 'Invalid token' });
        }
    }
};

/**
 * Middleware to check user role
 * @param  {...string} allowedRoles - Allowed roles
 * @returns {function}
 */
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Insufficient permissions'
            });
        }

        next();
    };
};

/**
 * Middleware to verify resource ownership (for customers checking their own tickets)
 */
const verifyResourceOwnership = async (req, res, next) => {
    try {
        const { ticketId } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        // Admins can access any ticket
        if (userRole === 'admin') {
            return next();
        }

        // Agents can access tickets assigned to them or from their department
        if (userRole === 'agent') {
            const ticketResult = await pool.query(
                'SELECT assigned_agent_id, department_id FROM tickets WHERE id = $1',
                [ticketId]
            );

            if (ticketResult.rows.length === 0) {
                return res.status(404).json({ success: false, message: 'Ticket not found' });
            }

            const ticket = ticketResult.rows[0];
            if (ticket.assigned_agent_id !== userId) {
                return res.status(403).json({
                    success: false,
                    message: 'You do not have permission to access this ticket'
                });
            }
            return next();
        }

        // Customers can only access their own tickets
        if (userRole === 'customer') {
            const ticketResult = await pool.query(
                'SELECT customer_id FROM tickets WHERE id = $1',
                [ticketId]
            );

            if (ticketResult.rows.length === 0) {
                return res.status(404).json({ success: false, message: 'Ticket not found' });
            }

            const ticket = ticketResult.rows[0];
            if (ticket.customer_id !== userId) {
                return res.status(403).json({
                    success: false,
                    message: 'You do not have permission to access this ticket'
                });
            }
            return next();
        }

        return res.status(403).json({ success: false, message: 'Access denied' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Middleware to check if user is admin
 */
const isAdmin = authorize('admin');

/**
 * Middleware to check if user is agent
 */
const isAgent = authorize('agent');

/**
 * Middleware to check if user is customer
 */
const isCustomer = authorize('customer');

module.exports = {
    authenticate,
    authorize,
    verifyResourceOwnership,
    isAdmin,
    isAgent,
    isCustomer
};
