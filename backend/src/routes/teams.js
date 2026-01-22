const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');
const auth = require('../middleware/auth');

// All team routes require authentication
router.use(auth);

// GET /api/teams - Get all teams for current user
router.get('/', teamController.getTeams);

// POST /api/teams - Create a new team
router.post('/', teamController.createTeam);

// GET /api/teams/:id - Get a specific team
router.get('/:id', teamController.getTeam);

// PUT /api/teams/:id - Update a team
router.put('/:id', teamController.updateTeam);

// DELETE /api/teams/:id - Delete a team
router.delete('/:id', teamController.deleteTeam);

// POST /api/teams/:id/members - Add member to team
router.post('/:id/members', teamController.addMember);

// DELETE /api/teams/:id/members/:userId - Remove member
router.delete('/:id/members/:userId', teamController.removeMember);

module.exports = router;
