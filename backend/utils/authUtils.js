// ============================================================
// Authentication Utilities
// ============================================================

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// ============================================================
// PASSWORD HASHING FUNCTIONS
// ============================================================

/**
 * Hash password using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} - Hashed password
 */
const hashPassword = async (password) => {
    try {
        const salt = await bcrypt.genSalt(10);
        return await bcrypt.hash(password, salt);
    } catch (error) {
        throw new Error(`Password hashing error: ${error.message}`);
    }
};

/**
 * Compare plain text password with hashed password
 * @param {string} password - Plain text password
 * @param {string} hashedPassword - Hashed password
 * @returns {Promise<boolean>} - True if passwords match
 */
const comparePasswords = async (password, hashedPassword) => {
    try {
        return await bcrypt.compare(password, hashedPassword);
    } catch (error) {
        throw new Error(`Password comparison error: ${error.message}`);
    }
};

// ============================================================
// JWT TOKEN FUNCTIONS
// ============================================================

/**
 * Generate JWT token
 * @param {object} payload - Token payload data
 * @param {string} expiresIn - Token expiration time
 * @returns {string} - JWT token
 */
const generateToken = (payload, expiresIn = process.env.JWT_EXPIRE || '7d') => {
    try {
        return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
    } catch (error) {
        throw new Error(`Token generation error: ${error.message}`);
    }
};

/**
 * Verify JWT token
 * @param {string} token - JWT token to verify
 * @returns {object} - Decoded token payload
 */
const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw new Error('Token has expired');
        }
        throw new Error(`Invalid token: ${error.message}`);
    }
};

/**
 * Generate password reset token
 * @returns {string} - Reset token
 */
const generateResetToken = () => {
    const resetToken = require('crypto').randomBytes(32).toString('hex');
    return resetToken;
};

/**
 * Generate access and refresh token pair
 * @param {object} user - User object
 * @returns {object} - { accessToken, refreshToken }
 */
const generateTokenPair = (user) => {
    const accessToken = generateToken(
        {
            id: user.id,
            email: user.email,
            role: user.role
        },
        '1h'
    );

    const refreshToken = generateToken(
        {
            id: user.id,
            email: user.email,
            role: user.role
        },
        '7d'
    );

    return { accessToken, refreshToken };
};

module.exports = {
    hashPassword,
    comparePasswords,
    generateToken,
    verifyToken,
    generateResetToken,
    generateTokenPair
};
