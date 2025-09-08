const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/reminder.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { reminderValidator } = require('../middleware/validators');

// All routes require authentication
router.use(authMiddleware);

// Reminder routes
router.post('/', reminderValidator, reminderController.createReminder);
router.get('/task/:taskId', reminderController.getTaskReminders);
router.put('/:id', reminderValidator, reminderController.updateReminder);
router.delete('/:id', reminderController.deleteReminder);

module.exports = router;