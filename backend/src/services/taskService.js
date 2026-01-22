const pool = require('../db/pool');

const taskService = {
    async create({ title, description, teamId, assigneeId, createdBy, priority, dueDate }) {
        // Verify user has access to team
        const teamCheck = await pool.query(
            `SELECT 1 FROM team_members WHERE team_id = $1 AND user_id = $2`,
            [teamId, createdBy]
        );
        if (teamCheck.rows.length === 0) {
            throw new Error('Not authorized to create tasks in this team');
        }

        const result = await pool.query(
            `INSERT INTO tasks (title, description, team_id, assignee_id, created_by, priority, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
            [title, description, teamId, assigneeId, createdBy, priority, dueDate]
        );
        return result.rows[0];
    },

    async findAll(userId, filters = {}) {
        let query = `
      SELECT t.*, 
        u.name as assignee_name, 
        u.email as assignee_email,
        c.name as creator_name,
        tm.name as team_name
      FROM tasks t
      JOIN team_members mem ON t.team_id = mem.team_id AND mem.user_id = $1
      JOIN teams tm ON t.team_id = tm.id
      LEFT JOIN users u ON t.assignee_id = u.id
      LEFT JOIN users c ON t.created_by = c.id
      WHERE 1=1
    `;
        const params = [userId];
        let paramIndex = 2;

        if (filters.teamId) {
            query += ` AND t.team_id = $${paramIndex}`;
            params.push(filters.teamId);
            paramIndex++;
        }

        if (filters.status) {
            query += ` AND t.status = $${paramIndex}`;
            params.push(filters.status);
            paramIndex++;
        }

        if (filters.assigneeId) {
            query += ` AND t.assignee_id = $${paramIndex}`;
            params.push(filters.assigneeId);
            paramIndex++;
        }

        query += ` ORDER BY t.created_at DESC`;

        const result = await pool.query(query, params);
        return result.rows;
    },

    async findById(taskId, userId) {
        const result = await pool.query(
            `SELECT t.*, 
        u.name as assignee_name, 
        u.email as assignee_email,
        c.name as creator_name,
        tm.name as team_name
       FROM tasks t
       JOIN team_members mem ON t.team_id = mem.team_id AND mem.user_id = $2
       JOIN teams tm ON t.team_id = tm.id
       LEFT JOIN users u ON t.assignee_id = u.id
       LEFT JOIN users c ON t.created_by = c.id
       WHERE t.id = $1`,
            [taskId, userId]
        );
        return result.rows[0] || null;
    },

    async update(taskId, userId, updates) {
        // First verify access
        const task = await this.findById(taskId, userId);
        if (!task) return null;

        const fields = [];
        const values = [];
        let paramIndex = 1;

        if (updates.title !== undefined) {
            fields.push(`title = $${paramIndex}`);
            values.push(updates.title);
            paramIndex++;
        }
        if (updates.description !== undefined) {
            fields.push(`description = $${paramIndex}`);
            values.push(updates.description);
            paramIndex++;
        }
        if (updates.assigneeId !== undefined) {
            fields.push(`assignee_id = $${paramIndex}`);
            values.push(updates.assigneeId);
            paramIndex++;
        }
        if (updates.priority !== undefined) {
            fields.push(`priority = $${paramIndex}`);
            values.push(updates.priority);
            paramIndex++;
        }
        if (updates.dueDate !== undefined) {
            fields.push(`due_date = $${paramIndex}`);
            values.push(updates.dueDate);
            paramIndex++;
        }
        if (updates.status !== undefined) {
            fields.push(`status = $${paramIndex}`);
            values.push(updates.status);
            paramIndex++;
        }

        if (fields.length === 0) {
            return task;
        }

        fields.push('updated_at = NOW()');
        values.push(taskId);

        const result = await pool.query(
            `UPDATE tasks SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
            values
        );
        return result.rows[0];
    },

    async updateStatus(taskId, userId, status) {
        const task = await this.findById(taskId, userId);
        if (!task) return null;

        const result = await pool.query(
            `UPDATE tasks SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
            [status, taskId]
        );
        return result.rows[0];
    },

    async delete(taskId, userId) {
        // Verify access first
        const task = await this.findById(taskId, userId);
        if (!task) return false;

        const result = await pool.query(
            `DELETE FROM tasks WHERE id = $1 RETURNING id`,
            [taskId]
        );
        return result.rows.length > 0;
    }
};

module.exports = taskService;
