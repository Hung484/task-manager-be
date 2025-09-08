const { validationResult } = require('express-validator');
const Category = require('../models/category.model');
const TaskCategory = require('../models/taskCategory.model');
const Task = require('../models/task.model');

// Create a new category
exports.createCategory = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name } = req.body;
    const userId = req.userId; // From auth middleware

    // Check if category already exists for this user
    const existingCategory = await Category.findOne({ name, userId });
    if (existingCategory) {
      return res.status(400).json({ 
        message: 'Category already exists for this user.',
        code: 'ERR10'
      });
    }

    // Create new category
    const newCategory = new Category({
      name,
      userId
    });

    await newCategory.save();

    res.status(201).json({
      message: 'Category created successfully',
      category: newCategory
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Server error while creating category' });
  }
};

// Get all categories for the current user
exports.getAllCategories = async (req, res) => {
  try {
    const userId = req.userId; // From auth middleware

    const categories = await Category.find({ userId }).sort({ name: 1 });

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error while retrieving categories' });
  }
};

// Get a single category by ID with its tasks
exports.getCategoryById = async (req, res) => {
  try {
    const categoryId = req.params.id;
    const userId = req.userId; // From auth middleware

    const category = await Category.findOne({ _id: categoryId, userId });
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Get tasks in this category
    const taskCategories = await TaskCategory.find({ categoryId });
    const taskIds = taskCategories.map(tc => tc.taskId);
    
    const tasks = await Task.find({ 
      _id: { $in: taskIds },
      userId // Extra security to ensure we only get tasks owned by the user
    });

    res.json({
      category,
      tasks
    });
  } catch (error) {
    console.error('Get category by id error:', error);
    res.status(500).json({ message: 'Server error while retrieving category' });
  }
};

// Update a category
exports.updateCategory = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const categoryId = req.params.id;
    const userId = req.userId; // From auth middleware
    const { name } = req.body;

    // Check if category exists
    let category = await Category.findOne({ _id: categoryId, userId });
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if new name conflicts with existing category
    if (name && name !== category.name) {
      const existingCategory = await Category.findOne({ name, userId });
      if (existingCategory) {
        return res.status(400).json({ 
          message: 'Category with this name already exists.',
          code: 'ERR10'
        });
      }
    }

    // Update category
    category.name = name;
    category.updatedAt = new Date();
    await category.save();

    res.json({
      message: 'Category updated successfully',
      category
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Server error while updating category' });
  }
};

// Delete a category
exports.deleteCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;
    const userId = req.userId; // From auth middleware

    // Check if category exists
    const category = await Category.findOne({ _id: categoryId, userId });
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Delete category
    await Category.deleteOne({ _id: categoryId });

    // Remove all associations with tasks
    await TaskCategory.deleteMany({ categoryId });

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error while deleting category' });
  }
};