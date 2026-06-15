// ============================================================
// Authentication Controller
// ============================================================

const UserModel = require('../models/UserModel');
const NotificationModel = require('../models/NotificationModel');
const { DepartmentModel } = require('../models/DepartmentModel');
const {
    comparePasswords,
    generateTokenPair,
    generateResetToken
} = require('../utils/authUtils');
const { sendPasswordResetEmail } = require('../utils/emailService');
const { validateEmail, validatePassword, validatePhone, sanitizeInput } = require('../utils/validators');
const {
    ValidationError,
    NotFoundError,
    UnauthorizedError,
    ConflictError
} = require('../utils/errorHandler');
const isBranchDepartment = (department) => {
    const normalized = (department?.name || '').trim().toUpperCase();
    return normalized.endsWith('BRANCH') || normalized === 'CHALCHALI';
};

const splitFullName = (fullName) => {
    const normalized = sanitizeInput(fullName || '').replace(/\s+/g, ' ').trim();
    const parts = normalized.split(' ').filter(Boolean);

    if (parts.length < 2) {
        throw new ValidationError('Please enter your full name');
    }

    return {
        firstName: parts.shift(),
        lastName: parts.join(' ')
    };
};

/**
 * Register new user
 */
exports.register = async (req, res, next) => {
    try {
        const {
            fullName,
            firstName,
            lastName,
            email,
            password,
            confirmPassword,
            departmentId,
            phone
        } = req.body;

        // Validation
        if ((!fullName && (!firstName || !lastName)) || !email || !password || !departmentId || !phone) {
            throw new ValidationError('All fields are required');
        }

        if (password !== confirmPassword) {
            throw new ValidationError('Passwords do not match');
        }

        if (!validateEmail(email)) {
            throw new ValidationError('Invalid email format');
        }

        const passwordValidation = validatePassword(password);
        if (!passwordValidation.isValid) {
            throw new ValidationError(passwordValidation.errors.join(', '));
        }

        if (!validatePhone(phone)) {
            throw new ValidationError('Invalid phone number');
        }

        const department = await DepartmentModel.findById(departmentId);
        if (!department || department.status !== 'active' || !isBranchDepartment(department)) {
            throw new ValidationError('Please select a valid branch');
        }

        const parsedName = fullName
            ? splitFullName(fullName)
            : {
                firstName: sanitizeInput(firstName),
                lastName: sanitizeInput(lastName)
            };

        // Check if user already exists
        const existingUser = await UserModel.findByEmail(email.toLowerCase(), { includeInactive: true });
        if (existingUser) {
            throw new ConflictError('Email already registered');
        }

        // Create user
        const newUser = await UserModel.create({
            firstName: parsedName.firstName,
            lastName: parsedName.lastName,
            email: email.toLowerCase(),
            password,
            role: 'customer',
            departmentId,
            phone: sanitizeInput(phone),
            status: 'inactive'
        });

        await NotificationModel.notifyAdmins(
            'New account approval needed',
            `${newUser.first_name} ${newUser.last_name} requested customer access for ${department.name}.`,
            'user_approval_required'
        );

        res.status(201).json({
            success: true,
            message: 'Signup submitted successfully. An admin must approve your account before you can sign in.',
            data: {
                id: newUser.id,
                firstName: newUser.first_name,
                lastName: newUser.last_name,
                email: newUser.email,
                role: newUser.role,
                status: newUser.status
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Login user
 */
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            throw new ValidationError('Email and password are required');
        }

        if (!validateEmail(email)) {
            throw new ValidationError('Invalid email format');
        }

        // Find user
        const userQuery = `
            SELECT * FROM users WHERE email = $1
        `;
        const pool = require('../config/database');
        const result = await pool.query(userQuery, [email.toLowerCase()]);

        if (result.rows.length === 0) {
            throw new UnauthorizedError('Invalid email or password');
        }

        const user = result.rows[0];

        // Check password
        const isPasswordValid = await comparePasswords(password, user.password_hash);
        if (!isPasswordValid) {
            throw new UnauthorizedError('Invalid email or password');
        }

        // Check account status
        if (user.status === 'inactive') {
            throw new UnauthorizedError('Your account is waiting for admin approval');
        }

        if (user.status === 'suspended') {
            throw new UnauthorizedError('Your account has been suspended');
        }

        if (user.status !== 'active') {
            throw new UnauthorizedError('Account is not active');
        }

        // Update last login
        await UserModel.updateLastLogin(user.id);

        // Generate tokens
        const { accessToken, refreshToken } = generateTokenPair(user);

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    email: user.email,
                    role: user.role
                },
                tokens: {
                    accessToken,
                    refreshToken
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Request password reset
 */
exports.forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email || !validateEmail(email)) {
            throw new ValidationError('Valid email is required');
        }

        const user = await UserModel.findByEmail(email);

        if (user) {
            const resetToken = generateResetToken();
            await UserModel.setPasswordResetToken(email, resetToken, 3600);
            const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
            await sendPasswordResetEmail(email, resetLink);
        }

        res.json({
            success: true,
            message: 'If that email exists in our system, a reset link has been sent'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get public registration options
 */
exports.getRegistrationOptions = async (req, res, next) => {
    try {
        const departments = await DepartmentModel.findBranches(false);

        res.json({
            success: true,
            data: {
                departments
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Reset password
 */
exports.resetPassword = async (req, res, next) => {
    try {
        const { token, password, confirmPassword } = req.body;

        if (!token || !password || !confirmPassword) {
            throw new ValidationError('Token and new password are required');
        }

        if (password !== confirmPassword) {
            throw new ValidationError('Passwords do not match');
        }

        const passwordValidation = validatePassword(password);
        if (!passwordValidation.isValid) {
            throw new ValidationError(passwordValidation.errors.join(', '));
        }

        // Verify token
        const user = await UserModel.verifyPasswordResetToken(token);
        if (!user) {
            throw new UnauthorizedError('Invalid or expired reset token');
        }

        // Update password
        await UserModel.updatePassword(user.id, password);

        // Clear reset token
        await UserModel.clearPasswordResetToken(user.id);

        res.json({
            success: true,
            message: 'Password reset successfully'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get current user
 */
exports.getCurrentUser = async (req, res, next) => {
    try {
        const user = await UserModel.findById(req.user.id);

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
                lastLogin: user.last_login
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Logout user
 */
exports.logout = async (req, res, next) => {
    try {
        // In a real-world scenario, you would invalidate the token
        // by adding it to a blacklist or using Redis
        res.json({
            success: true,
            message: 'Logged out successfully'
        });
    } catch (error) {
        next(error);
    }
};
