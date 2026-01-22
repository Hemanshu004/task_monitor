const pool = require('../db/pool');

const teamService = {
    async create({ name, description, ownerId }) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Create team
            const teamResult = await client.query(
                `INSERT INTO teams (name, description, owner_id) 
         VALUES ($1, $2, $3) 
         RETURNING *`,
                [name, description, ownerId]
            );
            const team = teamResult.rows[0];

            // Add owner as member with 'owner' role
            await client.query(
                `INSERT INTO team_members (team_id, user_id, role) 
         VALUES ($1, $2, 'owner')`,
                [team.id, ownerId]
            );

            await client.query('COMMIT');
            return team;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    },

    async findByUserId(userId) {
        const result = await pool.query(
            `SELECT t.*, tm.role as user_role,
         (SELECT COUNT(*) FROM team_members WHERE team_id = t.id) as member_count,
         (SELECT COUNT(*) FROM tasks WHERE team_id = t.id) as task_count
       FROM teams t
       JOIN team_members tm ON t.id = tm.team_id
       WHERE tm.user_id = $1
       ORDER BY t.created_at DESC`,
            [userId]
        );
        return result.rows;
    },

    async findById(teamId, userId) {
        const result = await pool.query(
            `SELECT t.*, tm.role as user_role
       FROM teams t
       JOIN team_members tm ON t.id = tm.team_id
       WHERE t.id = $1 AND tm.user_id = $2`,
            [teamId, userId]
        );

        if (result.rows.length === 0) return null;

        const team = result.rows[0];

        // Get members
        const membersResult = await pool.query(
            `SELECT u.id, u.email, u.name, tm.role, tm.joined_at
       FROM team_members tm
       JOIN users u ON tm.user_id = u.id
       WHERE tm.team_id = $1
       ORDER BY tm.joined_at`,
            [teamId]
        );

        team.members = membersResult.rows;
        return team;
    },

    async update(teamId, userId, { name, description }) {
        // Check if user is owner
        const check = await pool.query(
            `SELECT 1 FROM teams WHERE id = $1 AND owner_id = $2`,
            [teamId, userId]
        );

        if (check.rows.length === 0) return null;

        const result = await pool.query(
            `UPDATE teams 
       SET name = $1, description = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
            [name, description, teamId]
        );
        return result.rows[0];
    },

    async delete(teamId, userId) {
        // Only owner can delete
        const result = await pool.query(
            `DELETE FROM teams WHERE id = $1 AND owner_id = $2 RETURNING id`,
            [teamId, userId]
        );
        return result.rows.length > 0;
    },

    async addMember(teamId, ownerId, email, role) {
        // Check if requester is owner
        const ownerCheck = await pool.query(
            `SELECT 1 FROM teams WHERE id = $1 AND owner_id = $2`,
            [teamId, ownerId]
        );
        if (ownerCheck.rows.length === 0) return null;

        // Find user by email
        const userResult = await pool.query(
            `SELECT id, email, name FROM users WHERE email = $1`,
            [email]
        );
        if (userResult.rows.length === 0) return null;

        const user = userResult.rows[0];

        // Add to team (will fail on duplicate due to unique constraint)
        try {
            await pool.query(
                `INSERT INTO team_members (team_id, user_id, role) 
         VALUES ($1, $2, $3)`,
                [teamId, user.id, role]
            );
            return { ...user, role };
        } catch (error) {
            if (error.code === '23505') {
                // Already a member - return existing
                return { ...user, role, alreadyMember: true };
            }
            throw error;
        }
    },

    async removeMember(teamId, ownerId, targetUserId) {
        // Check if requester is owner
        const ownerCheck = await pool.query(
            `SELECT 1 FROM teams WHERE id = $1 AND owner_id = $2`,
            [teamId, ownerId]
        );
        if (ownerCheck.rows.length === 0) return false;

        // Can't remove owner
        if (ownerId === targetUserId) return false;

        const result = await pool.query(
            `DELETE FROM team_members 
       WHERE team_id = $1 AND user_id = $2 
       RETURNING id`,
            [teamId, targetUserId]
        );
        return result.rows.length > 0;
    }
};

module.exports = teamService;
