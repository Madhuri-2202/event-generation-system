const { body, param, validationResult } = require('express-validator');
const { errorResponse } = require('../utils/apiResponse');

/**
 * Common helper to check validation result and send responses
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Format error details
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg
    }));
    return errorResponse(res, 'Validation Error', 400, formattedErrors);
  }
  next();
};

/**
 * Validation rules for Register
 */
const validateRegister = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .optional()
    .isIn(['user', 'admin'])
    .withMessage('Role must be either user or admin'),
  validate
];

/**
 * Validation rules for Login
 */
const validateLogin = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validate
];

/**
 * Validation rules for Event Creation & Update
 */
const validateEvent = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required'),
  body('date')
    .notEmpty()
    .withMessage('Date is required')
    .isISO8601()
    .withMessage('Please provide a valid ISO8601 date (e.g. YYYY-MM-DD)'),
  body('time')
    .trim()
    .notEmpty()
    .withMessage('Time is required')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Please provide time in 24-hour HH:MM format'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required'),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required'),
  body('availableSeats')
    .notEmpty()
    .withMessage('Available seats count is required')
    .isInt({ min: 0 })
    .withMessage('Available seats must be a non-negative integer'),
  validate
];

/**
 * Validation rules for ID path parameters
 */
const validateIdParam = [
  param('id')
    .isMongoId()
    .withMessage('Invalid Resource ID format'),
  validate
];

/**
 * Validation rules for Registration Creation
 */
const validateRegistration = [
  body('eventId')
    .notEmpty()
    .withMessage('Event ID is required')
    .isMongoId()
    .withMessage('Invalid Event ID format'),
  validate
];

module.exports = {
  validateRegister,
  validateLogin,
  validateEvent,
  validateIdParam,
  validateRegistration
};
