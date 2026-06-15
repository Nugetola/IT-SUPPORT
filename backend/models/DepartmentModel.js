// ============================================================
// Department Model - Database Operations
// ============================================================

const pool = require('../config/database');
const isBranchName = (name) => {
    const normalized = (name || '').trim().toUpperCase();
    return normalized.endsWith('BRANCH') || normalized === 'CHALCHALI' || normalized === 'HEAD OFFICE';
};

class DepartmentModel {
    /**
     * Create a new department
     */
    static async create(deptData) {
        const { name, description, code, status = 'active' } = deptData;

        const query = `
            INSERT INTO departments (name, description, code, status, created_at)
            VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
            RETURNING id, name, code, status, created_at
        `;

        const result = await pool.query(query, [name, description || null, code, status]);
        return result.rows[0];
    }

    /**
     * Find department by ID
     */
    static async findById(id) {
        const query = `
            SELECT * FROM departments WHERE id = $1
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    /**
     * Find all departments
     */
    static async findAll(includeInactive = false) {
        let query = 'SELECT * FROM departments';

        if (!includeInactive) {
            query += " WHERE status = 'active'";
        }

        query += ' ORDER BY name ASC';

        const result = await pool.query(query);
        return result.rows;
    }

    static async findBranches(includeInactive = false) {
        let query = `
            SELECT *
            FROM departments
            WHERE (name ~* 'BRANCH$'
               OR UPPER(TRIM(name)) IN ('CHALCHALI', 'HEAD OFFICE'))
        `;

        if (!includeInactive) {
            query += " AND status = 'active'";
        }

        query += ' ORDER BY name ASC';

        const result = await pool.query(query);
        return result.rows.filter((department) => isBranchName(department.name));
    }

    /**
     * Update department
     */
    static async update(id, updateData) {
        const allowedFields = ['name', 'description', 'code', 'status'];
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
            UPDATE departments 
            SET ${fields.join(', ')}
            WHERE id = $${paramCount}
            RETURNING id, name, status, updated_at
        `;

        const result = await pool.query(query, values);
        return result.rows[0] || null;
    }

    /**
     * Delete department
     */
    static async delete(id) {
        const query = `
            DELETE FROM departments WHERE id = $1
            RETURNING id
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }
}

// ============================================================
// Category Model - Database Operations
// ============================================================

class CategoryModel {
    /**
     * Create a new category
     */
    static async create(catData) {
        const { name, description, icon, color, status = 'active' } = catData;

        const query = `
            INSERT INTO categories (name, description, icon, color, status, created_at)
            VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
            RETURNING id, name, icon, color, status, created_at
        `;

        const result = await pool.query(query, [name, description || null, icon || null, color || null, status]);
        return result.rows[0];
    }

    /**
     * Find category by ID
     */
    static async findById(id) {
        const query = `
            SELECT * FROM categories WHERE id = $1
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    /**
     * Find all categories
     */
    static async findAll(includeInactive = false) {
        let query = 'SELECT * FROM categories';

        if (!includeInactive) {
            query += " WHERE status = 'active'";
        }

        query += ' ORDER BY name ASC';

        const result = await pool.query(query);
        return result.rows;
    }

    /**
     * Update category
     */
    static async update(id, updateData) {
        const allowedFields = ['name', 'description', 'icon', 'color', 'status'];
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
            UPDATE categories 
            SET ${fields.join(', ')}
            WHERE id = $${paramCount}
            RETURNING id, name, status, updated_at
        `;

        const result = await pool.query(query, values);
        return result.rows[0] || null;
    }

    /**
     * Delete category
     */
    static async delete(id) {
        const query = `
            DELETE FROM categories WHERE id = $1
            RETURNING id
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }
}

module.exports = {
    DepartmentModel,
    CategoryModel
};
