const express = require('express');
const router = express.Router();
const taskController = require('../controllers/task.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { taskValidator } = require('../middleware/validators');

// All routes require authentication
router.use(authMiddleware);

// Task routes
router.post('/', taskValidator, taskController.createTask);
router.get('/', taskController.getAllTasks);
router.get('/:id', taskController.getTaskById);
router.put('/:id', taskValidator, taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;