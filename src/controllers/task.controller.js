const { validationResult } = require('express-validator');
const Task = require('../models/task.model');
const Category = require('../models/category.model');
const TaskCategory = require('../models/taskCategory.model');
const Reminder = require('../models/reminder.model');

// Create a new task
exports.createTask = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, dueDate, priority, categoryNames, reminder } = req.body;
    const userId = req.userId; // From auth middleware

    // Create a new task
    const newTask = new Task({
      userId,
      title,
      description,
      dueDate: dueDate || null,
      priority: priority || 'Medium',
      status: 'ToDo'
    });

    await newTask.save();

    // Handle categories if provided
    if (categoryNames && categoryNames.length > 0) {
      // Process each category
      for (const categoryName of categoryNames) {
        // Find or create the category
        let category = await Category.findOne({ name: categoryName, userId });
        
        if (!category) {
          // Create new category
          category = new Category({
            name: categoryName,
            userId
          });
          await category.save();
        }
        
        // Create task-category relationship
        const taskCategory = new TaskCategory({
          taskId: newTask._id,
          categoryId: category._id
        });
        
        await taskCategory.save();
      }
    }

    // Handle reminder if provided
    if (reminder && reminder.remindAt) {
      const newReminder = new Reminder({
        taskId: newTask._id,
        remindAt: new Date(reminder.remindAt),
        method: reminder.method || 'Email',
        status: 'Scheduled'
      });
      
      await newReminder.save();
    }

    res.status(201).json({
      message: 'Task created successfully',
      task: newTask
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error while creating task' });
  }
};

// Get all tasks for the current user
exports.getAllTasks = async (req, res) => {
  try {
    const userId = req.userId; // From auth middleware
    const { status, priority, search, category, sortBy, sortDir } = req.query;

    // Build the query
    let query = { userId };

    // Filter by status if provided
    if (status) {
      query.status = status;
    }

    // Filter by priority if provided
    if (priority) {
      query.priority = priority;
    }

    // Search in title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Basic query without category filter first
    let tasks = await Task.find(query);

    // If category filter is applied, filter tasks by category
    if (category) {
      // Find the category
      const categoryObj = await Category.findOne({ name: category, userId });
      
      if (categoryObj) {
        // Find task IDs that belong to this category
        const taskCategories = await TaskCategory.find({ categoryId: categoryObj._id });
        const taskIds = taskCategories.map(tc => tc.taskId.toString());
        
        // Filter tasks that match these IDs
        tasks = tasks.filter(task => taskIds.includes(task._id.toString()));
      } else {
        // Category not found, return empty array
        tasks = [];
      }
    }

    // Sort results if requested
    if (sortBy) {
      const sortDirection = sortDir === 'desc' ? -1 : 1;
      tasks.sort((a, b) => {
        if (a[sortBy] < b[sortBy]) return -1 * sortDirection;
        if (a[sortBy] > b[sortBy]) return 1 * sortDirection;
        return 0;
      });
    }

    res.json({ tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error while retrieving tasks' });
  }
};

// Get a single task by ID
exports.getTaskById = async (req, res) => {
  try {
    const taskId = req.params.id;
    const userId = req.userId; // From auth middleware

    const task = await Task.findOne({ _id: taskId, userId });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Get categories for this task
    const taskCategories = await TaskCategory.find({ taskId }).populate('categoryId');
    const categories = taskCategories.map(tc => tc.categoryId);

    // Get reminders for this task
    const reminders = await Reminder.find({ taskId });

    res.json({
      task,
      categories,
      reminders
    });
  } catch (error) {
    console.error('Get task by id error:', error);
    res.status(500).json({ message: 'Server error while retrieving task' });
  }
};

// Update a task
exports.updateTask = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const taskId = req.params.id;
    const userId = req.userId; // From auth middleware
    const { title, description, dueDate, priority, status, categoryNames, reminder } = req.body;

    // Find task and ensure it belongs to the current user
    let task = await Task.findOne({ _id: taskId, userId });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Update task fields
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (dueDate !== undefined) task.dueDate = dueDate || null;
    if (priority !== undefined) task.priority = priority;
    
    // Handle status change
    if (status !== undefined && status !== task.status) {
      task.status = status;
      
      // If task is being marked as completed, record completion time
      if (status === 'Completed' && task.completedAt === undefined) {
        task.completedAt = new Date();
      } else if (status !== 'Completed') {
        // If task is being moved from completed to another status, remove completion time
        task.completedAt = undefined;
      }
    }

    task.updatedAt = new Date();
    await task.save();

    // Update categories if provided
    if (categoryNames !== undefined) {
      // Remove existing task-category relationships
      await TaskCategory.deleteMany({ taskId });

      // Add new categories
      if (categoryNames && categoryNames.length > 0) {
        for (const categoryName of categoryNames) {
          // Find or create category
          let category = await Category.findOne({ name: categoryName, userId });
          
          if (!category) {
            category = new Category({
              name: categoryName,
              userId
            });
            await category.save();
          }
          
          // Create new task-category relationship
          const taskCategory = new TaskCategory({
            taskId,
            categoryId: category._id
          });
          
          await taskCategory.save();
        }
      }
    }

    // Update reminder if provided
    if (reminder !== undefined) {
      // Remove existing reminders
      await Reminder.deleteMany({ taskId });

      // Create new reminder if provided
      if (reminder && reminder.remindAt) {
        const newReminder = new Reminder({
          taskId,
          remindAt: new Date(reminder.remindAt),
          method: reminder.method || 'Email',
          status: 'Scheduled'
        });
        
        await newReminder.save();
      }
    }

    res.json({
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error while updating task' });
  }
};

// Delete a task
exports.deleteTask = async (req, res) => {
  try {
    const taskId = req.params.id;
    const userId = req.userId; // From auth middleware

    // Find task and ensure it belongs to the current user
    const task = await Task.findOne({ _id: taskId, userId });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Delete task
    await Task.deleteOne({ _id: taskId });

    // Delete related records
    await TaskCategory.deleteMany({ taskId });
    await Reminder.deleteMany({ taskId });

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error while deleting task' });
  }
};