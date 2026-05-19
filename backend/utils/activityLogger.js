const pool = require('../config/database');

const logActivity = async ({
    userId = null,
    action,
    entityType,
    entityId = null,
    oldValues = null,
    newValues = null,
    ipAddress = null,
    userAgent = null
}) => {
    const query = `
        INSERT INTO activity_logs (
            user_id, action, entity_type, entity_id,
            old_values, new_values, ip_address, user_agent
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, created_at
    `;

    const values = [
        userId,
        action,
        entityType,
        entityId,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null,
        ipAddress,
        userAgent
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
};

const getTicketActivity = async (ticketId) => {
    const query = `
        SELECT
            al.id,
            al.action,
            al.entity_type,
            al.entity_id,
            al.old_values,
            al.new_values,
            al.created_at,
            u.first_name,
            u.last_name,
            u.email,
            u.role
        FROM activity_logs al
        LEFT JOIN users u ON u.id = al.user_id
        WHERE (al.entity_type = 'ticket' AND al.entity_id = $1)
           OR (al.entity_type = 'comment' AND (al.new_values->>'ticketId')::INTEGER = $1)
        ORDER BY al.created_at DESC
    `;

    const result = await pool.query(query, [ticketId]);
    return result.rows;
};

module.exports = {
    logActivity,
    getTicketActivity
};
