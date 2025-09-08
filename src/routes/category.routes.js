const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { categoryValidator } = require('../middleware/validators');

// All routes require authentication
router.use(authMiddleware);

// Category routes
router.post('/', categoryValidator, categoryController.createCategory);
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);
router.put('/:id', categoryValidator, categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

module.exports = router;