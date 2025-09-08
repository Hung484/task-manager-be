const { validationResult } = require('express-validator');
const Reminder = require('../models/reminder.model');
const Task = require('../models/task.model');

// Create a new reminder
exports.createReminder = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { taskId, remindAt, method } = req.body;
    const userId = req.userId; // From auth middleware

    // Verify the task exists and belongs to the user
    const task = await Task.findOne({ _id: taskId, userId });
    if (!task) {
      return res.status(404).json({ message: 'Task not found or does not belong to you' });
    }

    // Create a new reminder
    const newReminder = new Reminder({
      taskId,
      remindAt: new Date(remindAt),
      method: method || 'Email',
      status: 'Scheduled'
    });

    await newReminder.save();

    res.status(201).json({
      message: 'Reminder created successfully',
      reminder: newReminder
    });
  } catch (error) {
    console.error('Create reminder error:', error);
    res.status(500).json({ message: 'Server error while creating reminder' });
  }
};

// Get all reminders for a specific task
exports.getTaskReminders = async (req, res) => {
  try {
    const taskId = req.params.taskId;
    const userId = req.userId; // From auth middleware

    // Verify the task exists and belongs to the user
    const task = await Task.findOne({ _id: taskId, userId });
    if (!task) {
      return res.status(404).json({ message: 'Task not found or does not belong to you' });
    }

    // Get all reminders for this task
    const reminders = await Reminder.find({ taskId }).sort({ remindAt: 1 });

    res.json({ reminders });
  } catch (error) {
    console.error('Get task reminders error:', error);
    res.status(500).json({ message: 'Server error while retrieving reminders' });
  }
};

// Update a reminder
exports.updateReminder = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const reminderId = req.params.id;
    const { remindAt, method, status } = req.body;
    const userId = req.userId; // From auth middleware

    // Find the reminder
    const reminder = await Reminder.findById(reminderId);
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }

    // Verify the associated task belongs to the user
    const task = await Task.findOne({ _id: reminder.taskId, userId });
    if (!task) {
      return res.status(403).json({ message: 'You do not have permission to update this reminder' });
    }

    // Update reminder fields
    if (remindAt) reminder.remindAt = new Date(remindAt);
    if (method) reminder.method = method;
    if (status) reminder.status = status;

    reminder.updatedAt = new Date();
    await reminder.save();

    res.json({
      message: 'Reminder updated successfully',
      reminder
    });
  } catch (error) {
    console.error('Update reminder error:', error);
    res.status(500).json({ message: 'Server error while updating reminder' });
  }
};

// Delete a reminder
exports.deleteReminder = async (req, res) => {
  try {
    const reminderId = req.params.id;
    const userId = req.userId; // From auth middleware

    // Find the reminder
    const reminder = await Reminder.findById(reminderId);
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }

    // Verify the associated task belongs to the user
    const task = await Task.findOne({ _id: reminder.taskId, userId });
    if (!task) {
      return res.status(403).json({ message: 'You do not have permission to delete this reminder' });
    }

    // Delete the reminder
    await Reminder.deleteOne({ _id: reminderId });

    res.json({ message: 'Reminder deleted successfully' });
  } catch (error) {
    console.error('Delete reminder error:', error);
    res.status(500).json({ message: 'Server error while deleting reminder' });
  }
};