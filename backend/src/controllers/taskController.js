const taskService = require('../services/taskService');

const VALID_STATUSES = ['todo', 'in_progress', 'review', 'done'];
const VALID_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const taskController = {
    // GET /api/tasks
    async getTasks(req, res) {
        try {
            const { teamId, status, assigneeId } = req.query;

            const tasks = await taskService.findAll(req.user.id, {
                teamId,
                status,
                assigneeId
            });

            res.json({ tasks });
        } catch (error) {
            console.error('Get tasks error:', error);
            res.status(500).json({ error: 'Failed to get tasks' });
        }
    },

    // POST /api/tasks
    async createTask(req, res) {
        try {
            const { title, description, teamId, assigneeId, priority, dueDate } = req.body;

            if (!title || title.trim().length === 0) {
                return res.status(400).json({ error: 'Task title is required' });
            }

            if (!teamId) {
                return res.status(400).json({ error: 'Team ID is required' });
            }

            if (priority && !VALID_PRIORITIES.includes(priority)) {
                return res.status(400).json({
                    error: `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}`
                });
            }

            const task = await taskService.create({
                title: title.trim(),
                description: description?.trim() || null,
                teamId,
                assigneeId: assigneeId || null,
                createdBy: req.user.id,
                priority: priority || 'medium',
                dueDate: dueDate || null
            });

            res.status(201).json({
                message: 'Task created successfully',
                task
            });
        } catch (error) {
            console.error('Create task error:', error);
            res.status(500).json({ error: 'Failed to create task' });
        }
    },

    // GET /api/tasks/:id
    async getTask(req, res) {
        try {
            const task = await taskService.findById(req.params.id, req.user.id);

            if (!task) {
                return res.status(404).json({ error: 'Task not found' });
            }

            res.json({ task });
        } catch (error) {
            console.error('Get task error:', error);
            res.status(500).json({ error: 'Failed to get task' });
        }
    },

    // PUT /api/tasks/:id
    async updateTask(req, res) {
        try {
            const { title, description, assigneeId, priority, dueDate, status } = req.body;

            if (title !== undefined && title.trim().length === 0) {
                return res.status(400).json({ error: 'Task title cannot be empty' });
            }

            if (status && !VALID_STATUSES.includes(status)) {
                return res.status(400).json({
                    error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`
                });
            }

            if (priority && !VALID_PRIORITIES.includes(priority)) {
                return res.status(400).json({
                    error: `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}`
                });
            }

            const task = await taskService.update(req.params.id, req.user.id, {
                title: title?.trim(),
                description: description?.trim(),
                assigneeId,
                priority,
                dueDate,
                status
            });

            if (!task) {
                return res.status(404).json({ error: 'Task not found or not authorized' });
            }

            res.json({
                message: 'Task updated successfully',
                task
            });
        } catch (error) {
            console.error('Update task error:', error);
            res.status(500).json({ error: 'Failed to update task' });
        }
    },

    // PATCH /api/tasks/:id/status
    async updateStatus(req, res) {
        try {
            const { status } = req.body;

            if (!status) {
                return res.status(400).json({ error: 'Status is required' });
            }

            if (!VALID_STATUSES.includes(status)) {
                return res.status(400).json({
                    error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`
                });
            }

            const task = await taskService.updateStatus(req.params.id, req.user.id, status);

            if (!task) {
                return res.status(404).json({ error: 'Task not found or not authorized' });
            }

            res.json({
                message: 'Task status updated successfully',
                task
            });
        } catch (error) {
            console.error('Update status error:', error);
            res.status(500).json({ error: 'Failed to update task status' });
        }
    },

    // DELETE /api/tasks/:id
    async deleteTask(req, res) {
        try {
            const deleted = await taskService.delete(req.params.id, req.user.id);

            if (!deleted) {
                return res.status(404).json({ error: 'Task not found or not authorized' });
            }

            res.json({ message: 'Task deleted successfully' });
        } catch (error) {
            console.error('Delete task error:', error);
            res.status(500).json({ error: 'Failed to delete task' });
        }
    }
};

module.exports = taskController;
