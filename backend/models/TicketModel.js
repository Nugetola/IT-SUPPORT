const pool = require('../config/database');

class TicketModel {
    static MAX_TICKET_NUMBER_ATTEMPTS = 50;

    static async generateTicketNumber() {
        const result = await pool.query(`
            SELECT 'TK' || LPAD(nextval('ticket_seq')::TEXT, 2, '0') AS ticket_number
        `);

        return result.rows[0].ticket_number;
    }

    static async create(ticketData) {
        const {
            title,
            description,
            categoryId,
            priority = 'medium',
            customerId,
            departmentId,
            status = 'open'
        } = ticketData;

        const query = `
            INSERT INTO tickets (
                ticket_number,
                title,
                description,
                category_id,
                priority,
                status,
                customer_id,
                department_id
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING id
        `;

        for (let attempt = 0; attempt < this.MAX_TICKET_NUMBER_ATTEMPTS; attempt += 1) {
            const ticketNumber = await this.generateTicketNumber();

            try {
                const result = await pool.query(query, [
                    ticketNumber,
                    title,
                    description,
                    categoryId,
                    priority,
                    status,
                    customerId,
                    departmentId || null
                ]);

                return this.findById(result.rows[0].id);
            } catch (error) {
                const isDuplicateTicketNumber = error.code === '23505' &&
                    error.constraint === 'tickets_ticket_number_key';

                if (!isDuplicateTicketNumber) {
                    throw error;
                }
            }
        }

        throw new Error('Unable to generate a unique ticket number');
    }

    static getTicketSelect() {
        return `
            SELECT
                t.id,
                t.ticket_number,
                t.title,
                t.description,
                t.category_id,
                c.name AS category,
                t.priority,
                t.status,
                t.customer_id,
                CONCAT(uc.first_name, ' ', uc.last_name) AS customer_name,
                uc.email AS customer_email,
                t.assigned_agent_id,
                CONCAT(ua.first_name, ' ', ua.last_name) AS assigned_agent_name,
                ua.email AS assigned_agent_email,
                t.department_id,
                d.name AS department,
                t.resolution_notes,
                t.sla_status,
                t.is_escalated,
                t.escalation_reason,
                t.created_at,
                t.updated_at,
                (
                    SELECT COUNT(*)
                    FROM comments cm
                    WHERE cm.ticket_id = t.id
                ) AS message_count,
                (
                    SELECT COUNT(*)
                    FROM attachments a
                    WHERE a.ticket_id = t.id
                ) AS attachment_count
            FROM tickets t
            JOIN categories c ON c.id = t.category_id
            JOIN users uc ON uc.id = t.customer_id
            LEFT JOIN users ua ON ua.id = t.assigned_agent_id
            LEFT JOIN departments d ON d.id = t.department_id
        `;
    }

    static async findById(id) {
        const query = `
            ${this.getTicketSelect()}
            WHERE t.id = $1
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    static async findByNumber(ticketNumber) {
        const query = `
            ${this.getTicketSelect()}
            WHERE t.ticket_number = $1
        `;

        const result = await pool.query(query, [ticketNumber]);
        return result.rows[0] || null;
    }

    static applyRoleScope(user, values) {
        if (user.role === 'customer') {
            values.push(user.id);
            return `t.customer_id = $${values.length}`;
        }

        if (user.role === 'agent') {
            values.push(user.id, user.id);
            return `
                (
                    t.assigned_agent_id = $${values.length - 1}
                    OR (
                        t.assigned_agent_id IS NULL
                        AND t.department_id = (
                            SELECT department_id
                            FROM users
                            WHERE id = $${values.length}
                        )
                    )
                )
            `;
        }

        return '1=1';
    }

    static buildTicketFilters(user, filters = {}) {
        const values = [];
        const conditions = [this.applyRoleScope(user, values)];

        if (filters.status) {
            values.push(filters.status);
            conditions.push(`t.status = $${values.length}`);
        }

        if (filters.priority) {
            values.push(filters.priority);
            conditions.push(`t.priority = $${values.length}`);
        }

        if (filters.categoryId) {
            values.push(filters.categoryId);
            conditions.push(`t.category_id = $${values.length}`);
        }

        if (filters.departmentId) {
            values.push(filters.departmentId);
            conditions.push(`t.department_id = $${values.length}`);
        }

        if (filters.assignedTo === 'unassigned') {
            conditions.push('t.assigned_agent_id IS NULL');
        } else if (filters.assignedTo === 'me' && user.role === 'agent') {
            values.push(user.id);
            conditions.push(`t.assigned_agent_id = $${values.length}`);
        } else if (filters.assignedTo && !Number.isNaN(Number(filters.assignedTo))) {
            values.push(filters.assignedTo);
            conditions.push(`t.assigned_agent_id = $${values.length}`);
        }

        if (filters.q) {
            values.push(`%${filters.q.toLowerCase()}%`);
            conditions.push(`
                (
                    LOWER(t.ticket_number) LIKE $${values.length}
                    OR LOWER(t.title) LIKE $${values.length}
                    OR LOWER(t.description) LIKE $${values.length}
                )
            `);
        }

        return {
            values,
            whereClause: conditions.filter(Boolean).join(' AND ')
        };
    }

    static async findVisibleToUser(user, filters = {}) {
        const page = Math.max(1, parseInt(filters.page, 10) || 1);
        const limit = Math.min(Math.max(parseInt(filters.limit, 10) || 10, 1), 50);
        const offset = (page - 1) * limit;
        const { values, whereClause } = this.buildTicketFilters(user, filters);

        const countQuery = `
            SELECT COUNT(*) AS total
            FROM tickets t
            WHERE ${whereClause}
        `;

        const dataQuery = `
            ${this.getTicketSelect()}
            WHERE ${whereClause}
            ORDER BY
                CASE t.priority
                    WHEN 'urgent' THEN 1
                    WHEN 'high' THEN 2
                    WHEN 'medium' THEN 3
                    ELSE 4
                END,
                t.updated_at DESC
            LIMIT $${values.length + 1}
            OFFSET $${values.length + 2}
        `;

        const [countResult, dataResult] = await Promise.all([
            pool.query(countQuery, values),
            pool.query(dataQuery, [...values, limit, offset])
        ]);

        const total = parseInt(countResult.rows[0].total, 10);

        return {
            tickets: dataResult.rows,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        };
    }

    static async update(id, updateData) {
        const allowedFields = [
            'title',
            'description',
            'category_id',
            'priority',
            'status',
            'assigned_agent_id',
            'department_id',
            'is_escalated',
            'escalation_reason',
            'sla_status',
            'resolution_notes'
        ];

        const fields = [];
        const values = [];

        Object.entries(updateData).forEach(([key, value]) => {
            if (allowedFields.includes(key)) {
                values.push(value);
                fields.push(`${key} = $${values.length}`);
            }
        });

        if (!fields.length) {
            return this.findById(id);
        }

        values.push(id);
        const query = `
            UPDATE tickets
            SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
            WHERE id = $${values.length}
            RETURNING id
        `;

        const result = await pool.query(query, values);
        return result.rows[0] ? this.findById(result.rows[0].id) : null;
    }

    static async assignToAgent(ticketId, agentId) {
        const query = `
            UPDATE tickets
            SET assigned_agent_id = $1,
                status = CASE WHEN status = 'open' THEN 'pending' ELSE status END,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING id
        `;

        const result = await pool.query(query, [agentId, ticketId]);
        return result.rows[0] ? this.findById(result.rows[0].id) : null;
    }

    static async getAssignmentLoad(agentIds = []) {
        if (!agentIds.length) {
            return new Map();
        }

        const query = `
            SELECT
                assigned_agent_id,
                COUNT(*) AS active_ticket_count
            FROM tickets
            WHERE assigned_agent_id = ANY($1::int[])
              AND status NOT IN ('closed', 'rejected')
            GROUP BY assigned_agent_id
        `;

        const result = await pool.query(query, [agentIds]);

        return new Map(
            result.rows.map((row) => [
                Number(row.assigned_agent_id),
                Number(row.active_ticket_count)
            ])
        );
    }

    static async acceptTicket(ticketId, agentId) {
        const query = `
            UPDATE tickets
            SET assigned_agent_id = $1,
                status = 'in_progress',
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING id
        `;

        const result = await pool.query(query, [agentId, ticketId]);
        return result.rows[0] ? this.findById(result.rows[0].id) : null;
    }

    static async closeTicket(ticketId, resolutionNotes) {
        const query = `
            UPDATE tickets
            SET status = 'closed',
                resolution_notes = $1,
                actual_resolution_date = CURRENT_DATE,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING id
        `;

        const result = await pool.query(query, [resolutionNotes, ticketId]);
        return result.rows[0] ? this.findById(result.rows[0].id) : null;
    }

    static async getStatistics() {
        const query = `
            SELECT
                COUNT(*) AS total_tickets,
                COUNT(*) FILTER (WHERE status = 'open') AS open_tickets,
                COUNT(*) FILTER (WHERE status = 'pending') AS pending_tickets,
                COUNT(*) FILTER (WHERE status = 'in_progress') AS in_progress_tickets,
                COUNT(*) FILTER (WHERE status = 'resolved') AS resolved_tickets,
                COUNT(*) FILTER (WHERE status = 'closed') AS closed_tickets,
                ROUND(AVG(EXTRACT(EPOCH FROM (updated_at - created_at)) / 86400)::numeric, 2) AS avg_resolution_days
            FROM tickets
        `;

        const result = await pool.query(query);
        return result.rows[0];
    }

    static async getDashboardSummary(user) {
        const { values, whereClause } = this.buildTicketFilters(user, {});

        const statsQuery = `
            SELECT
                COUNT(*) AS total_tickets,
                COUNT(*) FILTER (WHERE t.status = 'open') AS open_tickets,
                COUNT(*) FILTER (WHERE t.status = 'pending') AS pending_tickets,
                COUNT(*) FILTER (WHERE t.status = 'in_progress') AS in_progress_tickets,
                COUNT(*) FILTER (WHERE t.status = 'resolved') AS resolved_tickets,
                COUNT(*) FILTER (WHERE t.status = 'closed') AS closed_tickets,
                COUNT(*) FILTER (WHERE t.priority = 'urgent') AS urgent_tickets
            FROM tickets t
            WHERE ${whereClause}
        `;

        const recentQuery = `
            ${this.getTicketSelect()}
            WHERE ${whereClause}
            ORDER BY t.updated_at DESC
            LIMIT 5
        `;

        const [statsResult, recentResult] = await Promise.all([
            pool.query(statsQuery, values),
            pool.query(recentQuery, values)
        ]);

        return {
            stats: statsResult.rows[0],
            recentTickets: recentResult.rows
        };
    }

    static async delete(id) {
        const result = await pool.query(
            'DELETE FROM tickets WHERE id = $1 RETURNING id',
            [id]
        );

        return result.rows[0] || null;
    }
}

module.exports = TicketModel;
