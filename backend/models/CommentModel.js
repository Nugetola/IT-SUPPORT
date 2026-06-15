// ============================================================
// Comment Model - Database Operations
// ============================================================

const path = require('path');
const pool = require('../config/database');

const uploadsRoot = path.join(__dirname, '../', process.env.UPLOAD_FOLDER || 'uploads');

class CommentModel {
    /**
     * Create a new comment
     */
    static async create(commentData) {
        const {
            ticketId,
            userId,
            commentText,
            isSolution = false,
            isInternal = false
        } = commentData;

        const query = `
            INSERT INTO comments (
                ticket_id, user_id, comment_text, is_solution, is_internal, created_at
            )
            VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
            RETURNING id, ticket_id, user_id, comment_text, is_solution, is_internal, created_at
        `;

        const result = await pool.query(query, [
            ticketId,
            userId,
            commentText,
            isSolution,
            isInternal
        ]);

        return this.findById(result.rows[0].id);
    }

    /**
     * Find comments by ticket
     */
    static async findByTicket(ticketId, includeInternal = false) {
        let query = `
            SELECT 
                c.id, c.ticket_id, c.user_id, c.comment_text,
                c.is_solution, c.is_internal, c.created_at,
                u.first_name, u.last_name, u.email, u.role
            FROM comments c
            JOIN users u ON c.user_id = u.id
            WHERE c.ticket_id = $1
        `;

        const values = [ticketId];

        if (!includeInternal) {
            query += ' AND c.is_internal = false';
        }

        query += ' ORDER BY c.created_at ASC';

        const result = await pool.query(query, values);
        return result.rows;
    }

    /**
     * Find comment by ID
     */
    static async findById(id) {
        const query = `
            SELECT 
                c.id, c.ticket_id, c.user_id, c.comment_text,
                c.is_solution, c.is_internal, c.created_at, c.updated_at,
                u.first_name, u.last_name, u.email, u.role
            FROM comments c
            JOIN users u ON c.user_id = u.id
            WHERE c.id = $1
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    /**
     * Update comment
     */
    static async update(id, updateData) {
        const allowedFields = ['comment_text', 'is_solution', 'is_internal'];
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
            UPDATE comments 
            SET ${fields.join(', ')}
            WHERE id = $${paramCount}
            RETURNING id, comment_text, is_solution, updated_at
        `;

        const result = await pool.query(query, values);
        return result.rows[0] || null;
    }

    /**
     * Delete comment
     */
    static async delete(id) {
        const query = `
            DELETE FROM comments WHERE id = $1
            RETURNING id
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    /**
     * Get solution comment for ticket
     */
    static async getSolution(ticketId) {
        const query = `
            SELECT 
                c.id, c.comment_text, c.created_at,
                u.first_name, u.last_name, u.email
            FROM comments c
            JOIN users u ON c.user_id = u.id
            WHERE c.ticket_id = $1 AND c.is_solution = true
            LIMIT 1
        `;

        const result = await pool.query(query, [ticketId]);
        return result.rows[0] || null;
    }
}

// ============================================================
// Attachment Model - Database Operations
// ============================================================

class AttachmentModel {
    static toPublicFileUrl(filePath) {
        if (!filePath) {
            return null;
        }

        const relativePath = path.relative(uploadsRoot, filePath);
        if (!relativePath || relativePath.startsWith('..')) {
            return null;
        }

        return `/uploads/${relativePath.replace(/\\/g, '/')}`;
    }

    static normalizeAttachmentRow(row) {
        if (!row) {
            return null;
        }

        return {
            ...row,
            file_url: this.toPublicFileUrl(row.file_path),
            is_image: Boolean(row.mime_type && row.mime_type.startsWith('image/'))
        };
    }

    /**
     * Create a new attachment
     */
    static async create(attachmentData) {
        const {
            ticketId,
            commentId,
            userId,
            fileName,
            filePath,
            fileSize,
            fileType,
            mimeType,
            uploadedById
        } = attachmentData;

        const query = `
            INSERT INTO attachments (
                ticket_id, comment_id, user_id, file_name, 
                file_path, file_size, file_type, mime_type, 
                uploaded_by_id, created_at
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)
            RETURNING id
        `;

        const result = await pool.query(query, [
            ticketId || null,
            commentId || null,
            userId || null,
            fileName,
            filePath,
            fileSize,
            fileType,
            mimeType,
            uploadedById
        ]);

        return this.findDisplayById(result.rows[0].id);
    }

    /**
     * Find attachments by ticket
     */
    static async findByTicket(ticketId) {
        const query = `
            SELECT 
                a.id, a.file_name, a.file_path, a.file_size,
                a.file_type, a.mime_type, a.uploaded_by_id, a.created_at,
                u.first_name, u.last_name
            FROM attachments a
            JOIN users u ON a.uploaded_by_id = u.id
            WHERE a.ticket_id = $1
            ORDER BY a.created_at DESC
        `;

        const result = await pool.query(query, [ticketId]);
        return result.rows.map((row) => this.normalizeAttachmentRow(row));
    }

    static async findDisplayById(id) {
        const query = `
            SELECT 
                a.id, a.ticket_id, a.comment_id, a.user_id, a.file_name, a.file_path,
                a.file_size, a.file_type, a.mime_type, a.uploaded_by_id, a.created_at,
                u.first_name, u.last_name
            FROM attachments a
            JOIN users u ON a.uploaded_by_id = u.id
            WHERE a.id = $1
        `;

        const result = await pool.query(query, [id]);
        return this.normalizeAttachmentRow(result.rows[0] || null);
    }

    /**
     * Find attachment by ID
     */
    static async findById(id) {
        const query = `
            SELECT * FROM attachments WHERE id = $1
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    /**
     * Delete attachment
     */
    static async delete(id) {
        const query = `
            DELETE FROM attachments WHERE id = $1
            RETURNING id, file_path
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    /**
     * Get total attachment size for ticket
     */
    static async getTotalSizeByTicket(ticketId) {
        const query = `
            SELECT COALESCE(SUM(file_size), 0) as total_size 
            FROM attachments 
            WHERE ticket_id = $1
        `;

        const result = await pool.query(query, [ticketId]);
        return result.rows[0].total_size;
    }
}

module.exports = {
    CommentModel,
    AttachmentModel
};
