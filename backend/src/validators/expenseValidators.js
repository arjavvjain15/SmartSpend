const { body, query } = require('express-validator');
const { CATEGORY_IDS, RECURRING_INTERVALS } = require('../config/constants');

const createExpenseValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }).withMessage('Title too long'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('category').isIn(CATEGORY_IDS).withMessage('Invalid category'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('note').optional().trim().isLength({ max: 500 }).withMessage('Note too long'),
  body('isRecurring').optional().isBoolean(),
  body('recurringInterval')
    .optional()
    .isIn([...RECURRING_INTERVALS, null, ''])
    .withMessage('Invalid recurring interval'),
];

const updateExpenseValidation = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty').isLength({ max: 100 }),
  body('amount').optional().isFloat({ min: 0.01 }).withMessage('Amount must be positive'),
  body('category').optional().isIn(CATEGORY_IDS).withMessage('Invalid category'),
  body('date').optional().isISO8601().withMessage('Valid date required'),
  body('note').optional().trim().isLength({ max: 500 }),
  body('isRecurring').optional().isBoolean(),
  body('recurringInterval').optional().isIn([...RECURRING_INTERVALS, null, '']),
];

const queryValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1–100'),
  query('category').optional().isIn(CATEGORY_IDS).withMessage('Invalid category'),
  query('sortBy').optional().isIn(['date', 'amount', 'title']).withMessage('Invalid sort field'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('Order must be asc or desc'),
];

module.exports = { createExpenseValidation, updateExpenseValidation, queryValidation };
