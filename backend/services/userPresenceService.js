// ============================================================
// User Presence helpers
// ============================================================

const { isUserOnline } = require('../socket');

/**
 * Convert a DB user row into a presence-aware payload.
 */
const toPresencePayload = (u) => {
    const presence = isUserOnline(u.id) ? 'online' : 'offline';

    return {
        id: u.id,
        first_name: u.first_name,
        last_name: u.last_name,
        email: u.email,
        role: u.role,
        status: u.status,
        agent_type: u.agent_type,
        department_id: u.department_id,
        department_name: u.department_name,
        phone: u.phone,
        presence
    };
};

module.exports = {
    toPresencePayload
};

