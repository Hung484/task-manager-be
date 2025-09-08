const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  remindAt: {
    type: Date,
    required: true
  },
  method: {
    type: String,
    enum: ['Email', 'Push'],
    default: 'Email'
  },
  status: {
    type: String,
    enum: ['Scheduled', 'Sent', 'Failed'],
    default: 'Scheduled'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const Reminder = mongoose.model('Reminder', reminderSchema);

module.exports = Reminder;