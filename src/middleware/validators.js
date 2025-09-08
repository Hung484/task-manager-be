const { body } = require('express-validator');

// User validators
exports.registerValidator = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters'),
  
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
];

exports.loginValidator = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username is required'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Task validators
exports.taskValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Task title cannot exceed 100 characters')
    .matches(/^[^<>&"]*$/)
    .withMessage('Task title contains invalid characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format. Please use YYYY-MM-DD')
    .custom(value => {
      if (value && new Date(value) < new Date().setHours(0, 0, 0, 0)) {
        throw new Error('Due date cannot be in the past');
      }
      return true;
    }),
  
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Priority must be one of: Low, Medium, High'),
  
  body('status')
    .optional()
    .isIn(['ToDo', 'InProgress', 'Completed', 'Cancelled'])
    .withMessage('Status must be one of: ToDo, InProgress, Completed, Cancelled'),
  
  body('reminder.remindAt')
    .optional()
    .isISO8601()
    .withMessage('Invalid reminder date/time format')
    .custom(value => {
      if (value && new Date(value) < new Date()) {
        throw new Error('Reminder time cannot be in the past');
      }
      return true;
    }),
  
  body('reminder.method')
    .optional()
    .isIn(['Email', 'Push'])
    .withMessage('Reminder method must be either Email or Push'),
  
  // Cross-field validation for due date and reminder
  body()
    .custom((body) => {
      if (body.dueDate && body.reminder && body.reminder.remindAt) {
        const dueDate = new Date(body.dueDate);
        const remindAt = new Date(body.reminder.remindAt);
        
        if (remindAt > dueDate) {
          throw new Error('Reminder date/time cannot be after the task due date');
        }
      }
      return true;
    })
];

// Category validators
exports.categoryValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ max: 50 })
    .withMessage('Category name cannot exceed 50 characters')
];

// Reminder validators
exports.reminderValidator = [
  body('taskId')
    .notEmpty()
    .withMessage('Task ID is required'),
  
  body('remindAt')
    .notEmpty()
    .withMessage('Reminder date/time is required')
    .isISO8601()
    .withMessage('Invalid reminder date/time format')
    .custom(value => {
      if (new Date(value) < new Date()) {
        throw new Error('Reminder time cannot be in the past');
      }
      return true;
    }),
  
  body('method')
    .optional()
    .isIn(['Email', 'Push'])
    .withMessage('Reminder method must be either Email or Push')
];