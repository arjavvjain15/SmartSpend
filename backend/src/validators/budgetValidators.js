const { body } = require('express-validator');
const { CATEGORY_IDS } = require('../config/constants');

const createBudgetValidation = [
  body('category').optional(),
  body('limit').toFloat().isFloat({ min: 1 }).withMessage('Budget limit must be greater than 0'),
  body('month').toInt().isInt({ min: 1, max: 12 }).withMessage('Month must be 1–12'),
  body('year').toInt().isInt({ min: 2020, max: 2100 }).withMessage('Invalid year'),
];

const updateBudgetValidation = [
  body('limit').isFloat({ min: 1 }).withMessage('Budget limit must be greater than 0'),
];

module.exports = { createBudgetValidation, updateBudgetValidation };
