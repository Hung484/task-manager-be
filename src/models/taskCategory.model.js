const mongoose = require('mongoose');

const taskCategorySchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  }
}, {
  timestamps: true
});

// Compound index to ensure a task-category relationship is unique
taskCategorySchema.index({ taskId: 1, categoryId: 1 }, { unique: true });

const TaskCategory = mongoose.model('TaskCategory', taskCategorySchema);

module.exports = TaskCategory;