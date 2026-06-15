// ============================================================
// User Model - Database Operations
// ============================================================

const pool = require('../config/database');
const { hashPassword } = require('../utils/authUtils');

class UserModel {
    /**
     * Create a new user
     */
    static async create(userData) {
        const {
            firstName,
            lastName,
            email,
            password,
            role,
            agentType,
            departmentId,
            phone,
            status = 'active'
        } = userData;

        const hashedPassword = await hashPassword(password);

        const query = `
            INSERT INTO users (
                first_name, last_name, email, password_hash, 
                role, agent_type, department_id, phone, status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING id, first_name, last_name, email, role, department_id, status, created_at;
        `;

        const result = await pool.query(query, [
            firstName,
            lastName,
            email,
            hashedPassword,
            role,
            agentType || null,
            departmentId || null,
            phone || null,
            status
        ]);

        return result.rows[0];
    }

    /**
     * Find user by email
     */
    static async findByEmail(email, options = {}) {
        const { includeInactive = false } = options;

        let query = `
            SELECT * FROM users 
            WHERE email = $1
        `;

        if (!includeInactive) {
            query += " AND status = 'active'";
        }

        const result = await pool.query(query, [email]);
        return result.rows[0] || null;
    }

    /**
     * Find user by ID
     */
    static async findById(id) {
        const query = `
            SELECT 
                id, first_name, last_name, email, role, agent_type,
                department_id, phone, status, last_login, created_at, updated_at
            FROM users 
            WHERE id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    /**
     * Find all users with optional filters
     */
    static async findAll(filters = {}) {
        let query = `
            SELECT 
                u.id, u.first_name, u.last_name, u.email, u.role, 
                u.agent_type, u.phone, u.status, u.created_at,
                d.name as department_name
            FROM users u
            LEFT JOIN departments d ON u.department_id = d.id
            WHERE 1=1
        `;
        const values = [];
        let paramCount = 1;

        if (filters.role) {
            query += ` AND u.role = $${paramCount}`;
            values.push(filters.role);
            paramCount++;
        }

        if (filters.status) {
            query += ` AND u.status = $${paramCount}`;
            values.push(filters.status);
            paramCount++;
        }

        if (filters.departmentId) {
            query += ` AND u.department_id = $${paramCount}`;
            values.push(filters.departmentId);
            paramCount++;
        }

        query += ' ORDER BY u.created_at DESC';

        const result = await pool.query(query, values);
        return result.rows;
    }

    /**
     * Find all agents
     */
    static async findAllAgents() {
        const query = `
            SELECT 
                id, first_name, last_name, email, agent_type, 
                department_id, status
            FROM users 
            WHERE role = 'agent' AND status = 'active'
            ORDER BY first_name ASC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    /**
     * Update user
     */
    static async update(id, updateData) {
        const allowedFields = [
            'first_name', 'last_name', 'email', 'phone',
            'role', 'agent_type', 'department_id', 'status'
        ];

        const fields = [];
        const values = [];
        let paramCount = 1;

        for (const [key, value] of Object.entries(updateData)) {
            if (allowedFields.includes(key)) {
                fields.push(`${key} = $${paramCount}`);
                values.push(value);
                paramCount++;
            }
        }

        if (fields.length === 0) return null;

        fields.push('updated_at = CURRENT_TIMESTAMP');
        values.push(id);

        const query = `
            UPDATE users 
            SET ${fields.join(', ')}
            WHERE id = $${paramCount}
            RETURNING id, first_name, last_name, email, role, phone, department_id, agent_type, status, updated_at
        `;

        const result = await pool.query(query, values);
        return result.rows[0] || null;
    }

    /**
     * Update password
     */
    static async updatePassword(id, newPassword) {
        const hashedPassword = await hashPassword(newPassword);

        const query = `
            UPDATE users 
            SET password_hash = $1, updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING id, email
        `;

        const result = await pool.query(query, [hashedPassword, id]);
        return result.rows[0] || null;
    }

    /**
     * Set password reset token
     */
    static async setPasswordResetToken(email, resetToken, expiresIn = 3600) {
        const expiryTime = new Date(Date.now() + expiresIn * 1000);

        const query = `
            UPDATE users 
            SET password_reset_token = $1, password_reset_expires = $2
            WHERE email = $3
            RETURNING email
        `;

        const result = await pool.query(query, [resetToken, expiryTime, email]);
        return result.rows[0] || null;
    }

    /**
     * Verify password reset token
     */
    static async verifyPasswordResetToken(token) {
        const query = `
            SELECT * FROM users 
            WHERE password_reset_token = $1 
            AND password_reset_expires > CURRENT_TIMESTAMP
        `;

        const result = await pool.query(query, [token]);
        return result.rows[0] || null;
    }

    /**
     * Clear password reset token
     */
    static async clearPasswordResetToken(id) {
        const query = `
            UPDATE users 
            SET password_reset_token = NULL, password_reset_expires = NULL
            WHERE id = $1
        `;

        await pool.query(query, [id]);
    }

    /**
     * Update last login
     */
    static async updateLastLogin(id) {
        const query = `
            UPDATE users 
            SET last_login = CURRENT_TIMESTAMP
            WHERE id = $1
        `;

        await pool.query(query, [id]);
    }

    /**
     * Delete user (soft delete)
     */
    static async delete(id) {
        const query = `
            UPDATE users 
            SET status = 'suspended', updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING id
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    /**
     * Get user count by role
     */
    static async countByRole(role) {
        const query = `
            SELECT COUNT(*) as count FROM users 
            WHERE role = $1 AND status = 'active'
        `;

        const result = await pool.query(query, [role]);
        return parseInt(result.rows[0].count);
    }
}

module.exports = UserModel;
