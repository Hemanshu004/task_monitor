const teamService = require('../services/teamService');

const teamController = {
    // GET /api/teams
    async getTeams(req, res) {
        try {
            const teams = await teamService.findByUserId(req.user.id);
            res.json({ teams });
        } catch (error) {
            console.error('Get teams error:', error);
            res.status(500).json({ error: 'Failed to get teams' });
        }
    },

    // POST /api/teams
    async createTeam(req, res) {
        try {
            const { name, description } = req.body;

            if (!name || name.trim().length === 0) {
                return res.status(400).json({ error: 'Team name is required' });
            }

            const team = await teamService.create({
                name: name.trim(),
                description: description?.trim() || null,
                ownerId: req.user.id
            });

            res.status(201).json({
                message: 'Team created successfully',
                team
            });
        } catch (error) {
            console.error('Create team error:', error);
            res.status(500).json({ error: 'Failed to create team' });
        }
    },

    // GET /api/teams/:id
    async getTeam(req, res) {
        try {
            const team = await teamService.findById(req.params.id, req.user.id);

            if (!team) {
                return res.status(404).json({ error: 'Team not found' });
            }

            res.json({ team });
        } catch (error) {
            console.error('Get team error:', error);
            res.status(500).json({ error: 'Failed to get team' });
        }
    },

    // PUT /api/teams/:id
    async updateTeam(req, res) {
        try {
            const { name, description } = req.body;

            if (!name || name.trim().length === 0) {
                return res.status(400).json({ error: 'Team name is required' });
            }

            const team = await teamService.update(req.params.id, req.user.id, {
                name: name.trim(),
                description: description?.trim() || null
            });

            if (!team) {
                return res.status(404).json({ error: 'Team not found or not authorized' });
            }

            res.json({
                message: 'Team updated successfully',
                team
            });
        } catch (error) {
            console.error('Update team error:', error);
            res.status(500).json({ error: 'Failed to update team' });
        }
    },

    // DELETE /api/teams/:id
    async deleteTeam(req, res) {
        try {
            const deleted = await teamService.delete(req.params.id, req.user.id);

            if (!deleted) {
                return res.status(404).json({ error: 'Team not found or not authorized' });
            }

            res.json({ message: 'Team deleted successfully' });
        } catch (error) {
            console.error('Delete team error:', error);
            res.status(500).json({ error: 'Failed to delete team' });
        }
    },

    // POST /api/teams/:id/members
    async addMember(req, res) {
        try {
            const { email, role } = req.body;

            if (!email) {
                return res.status(400).json({ error: 'Email is required' });
            }

            const member = await teamService.addMember(
                req.params.id,
                req.user.id,
                email,
                role || 'member'
            );

            if (!member) {
                return res.status(404).json({ error: 'Team not found, not authorized, or user not found' });
            }

            res.status(201).json({
                message: 'Member added successfully',
                member
            });
        } catch (error) {
            console.error('Add member error:', error);
            res.status(500).json({ error: 'Failed to add member' });
        }
    },

    // DELETE /api/teams/:id/members/:userId
    async removeMember(req, res) {
        try {
            const removed = await teamService.removeMember(
                req.params.id,
                req.user.id,
                req.params.userId
            );

            if (!removed) {
                return res.status(404).json({ error: 'Team or member not found, or not authorized' });
            }

            res.json({ message: 'Member removed successfully' });
        } catch (error) {
            console.error('Remove member error:', error);
            res.status(500).json({ error: 'Failed to remove member' });
        }
    }
};

module.exports = teamController;
