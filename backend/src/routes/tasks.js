const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const auth = require('../middleware/auth');

// All task routes require authentication
router.use(auth);

// GET /api/tasks - Get all tasks (with optional filters)
router.get('/', taskController.getTasks);

// POST /api/tasks - Create a new task
router.post('/', taskController.createTask);

// GET /api/tasks/:id - Get a specific task
router.get('/:id', taskController.getTask);

// PUT /api/tasks/:id - Update a task
router.put('/:id', taskController.updateTask);

// PATCH /api/tasks/:id/status - Update task status only
router.patch('/:id/status', taskController.updateStatus);

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', taskController.deleteTask);

module.exports = router;
