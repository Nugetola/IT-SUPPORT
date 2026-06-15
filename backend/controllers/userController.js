// ============================================================
// User Controller
// ============================================================

const UserModel = require('../models/UserModel');
const { validateEmail, validatePhone, sanitizeInput } = require('../utils/validators');
const {
    ValidationError,
    NotFoundError,
    ConflictError,
    ForbiddenError
} = require('../utils/errorHandler');
const pool = require('../config/database');

const AGENT_TYPES = ['Hardware/Networking', 'Software/System'];

/**
 * Get user profile
 */
exports.getUserProfile = async (req, res, next) => {
    try {
        const userId = req.params.userId || req.user.id;

        // Users can only view their own profile unless they're admin
        if (req.user.role !== 'admin' && req.user.id !== parseInt(userId)) {
            throw new ForbiddenError();
        }

        const user = await UserModel.findById(userId);
        if (!user) {
            throw new NotFoundError('User');
        }

        res.json({
            success: true,
            data: {
                id: user.id,
                firstName: user.first_name,
                lastName: user.last_name,
                email: user.email,
                role: user.role,
                agentType: user.agent_type,
                departmentId: user.department_id,
                phone: user.phone,
                status: user.status,
                lastLogin: user.last_login,
                createdAt: user.created_at
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update user profile
 */
exports.updateProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { firstName, lastName, phone } = req.body;

        const updateData = {};

        if (firstName) {
            updateData.first_name = sanitizeInput(firstName);
        }

        if (lastName) {
            updateData.last_name = sanitizeInput(lastName);
        }

        if (phone) {
            if (!validatePhone(phone)) {
                throw new ValidationError('Invalid phone number');
            }
            updateData.phone = phone;
        }

        const updatedUser = await UserModel.update(userId, updateData);
        if (!updatedUser) {
            throw new NotFoundError('User');
        }

        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                id: updatedUser.id,
                firstName: updatedUser.first_name,
                lastName: updatedUser.last_name,
                phone: updatedUser.phone
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all users (admin only)
 */
exports.getAllUsers = async (req, res, next) => {
    try {
        const { role, status, departmentId, page = 1, limit = 10 } = req.query;

        const filters = { role, status, departmentId };
        const users = await UserModel.findAll(filters);

        // Pagination
        const offset = (page - 1) * limit;
        const paginatedUsers = users.slice(offset, offset + parseInt(limit, 10));

        res.json({
            success: true,
            data: paginatedUsers,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: users.length,
                pages: Math.ceil(users.length / limit)
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Create user (admin only)
 */
exports.createUser = async (req, res, next) => {
    try {
        const { firstName, lastName, email, password, role, agentType, departmentId, phone } = req.body;

        // Validation
        if (!firstName || !lastName || !email || !password || !role) {
            throw new ValidationError('All required fields must be provided');
        }

        if (!validateEmail(email)) {
            throw new ValidationError('Invalid email format');
        }

        if (!['customer', 'agent', 'admin'].includes(role)) {
            throw new ValidationError('Invalid role selected');
        }

        if (role === 'agent' && !AGENT_TYPES.includes(agentType)) {
            throw new ValidationError('Support agents must be assigned exactly one support role');
        }

        if (role !== 'agent' && agentType) {
            throw new ValidationError('Only support agents can have an agent type');
        }

        if (phone && !validatePhone(phone)) {
            throw new ValidationError('Invalid phone number');
        }

        // Check if user exists
        const existingUser = await UserModel.findByEmail(email.toLowerCase(), { includeInactive: true });
        if (existingUser) {
            throw new ConflictError('Email already registered');
        }

        // Create user
        const newUser = await UserModel.create({
            firstName: sanitizeInput(firstName),
            lastName: sanitizeInput(lastName),
            email: email.toLowerCase(),
            password,
            role,
            agentType: role === 'agent' ? agentType : null,
            departmentId,
            phone
        });

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: {
                id: newUser.id,
                firstName: newUser.first_name,
                lastName: newUser.last_name,
                email: newUser.email,
                role: newUser.role,
                agentType: role === 'agent' ? agentType : null
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update user (admin only)
 */
exports.updateUser = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { firstName, lastName, role, agentType, departmentId, phone, status } = req.body;

        const user = await UserModel.findById(userId);
        if (!user) {
            throw new NotFoundError('User');
        }

        const updateData = {};
        const nextRole = role || user.role;
        const nextAgentType = agentType !== undefined ? agentType : user.agent_type;

        if (role && !['customer', 'agent', 'admin'].includes(role)) {
            throw new ValidationError('Invalid role selected');
        }

        if (nextRole === 'agent' && !AGENT_TYPES.includes(nextAgentType)) {
            throw new ValidationError('Support agents must be assigned exactly one support role');
        }

        if (nextRole !== 'agent' && agentType !== undefined && agentType !== null) {
            throw new ValidationError('Only support agents can have an agent type');
        }

        if (phone && !validatePhone(phone)) {
            throw new ValidationError('Invalid phone number');
        }

        if (firstName) updateData.first_name = sanitizeInput(firstName);
        if (lastName) updateData.last_name = sanitizeInput(lastName);
        if (role) updateData.role = role;
        if (nextRole === 'agent') {
            updateData.agent_type = nextAgentType;
        } else if (role && role !== 'agent') {
            updateData.agent_type = null;
        }
        if (departmentId !== undefined) updateData.department_id = departmentId;
        if (phone) updateData.phone = phone;
        if (status) {
            if (!['active', 'inactive', 'suspended'].includes(status)) {
                throw new ValidationError('Invalid account status');
            }

            updateData.status = status;
        }

        const updatedUser = await UserModel.update(userId, updateData);

        res.json({
            success: true,
            message: 'User updated successfully',
            data: updatedUser
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete user (admin only - soft delete)
 */
exports.deleteUser = async (req, res, next) => {
    try {
        const { userId } = req.params;

        const user = await UserModel.findById(userId);
        if (!user) {
            throw new NotFoundError('User');
        }

        // Cannot delete self
        if (userId === req.user.id.toString()) {
            throw new ForbiddenError('Cannot delete your own account');
        }

        await UserModel.delete(userId);

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all agents
 */
exports.getAllAgents = async (req, res, next) => {
    try {
        const agents = await UserModel.findAllAgents();

        res.json({
            success: true,
            data: agents
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get user statistics
 */
exports.getUserStatistics = async (req, res, next) => {
    try {
        const query = `
            SELECT 
                COUNT(CASE WHEN role = 'customer' THEN 1 END) as total_customers,
                COUNT(CASE WHEN role = 'agent' THEN 1 END) as total_agents,
                COUNT(CASE WHEN role = 'admin' THEN 1 END) as total_admins,
                COUNT(CASE WHEN status = 'active' THEN 1 END) as active_users,
                COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive_users
            FROM users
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
