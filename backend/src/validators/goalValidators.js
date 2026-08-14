const { body } = require('express-validator');

const createGoalValidation = [
  body('name').trim().notEmpty().withMessage('Goal name is required').isLength({ max: 80 }),
  body('targetAmount').toFloat().isFloat({ min: 1 }).withMessage('Target amount must be greater than 0'),
  body('deadline').isISO8601().withMessage('Valid deadline date is required'),
  body('description').optional().trim().isLength({ max: 300 }),
  body('emoji').optional().trim(),
  body('color').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Invalid hex color'),
];

const addContributionValidation = [
  body('amount').toFloat().isFloat({ min: 0.01 }).withMessage('Contribution amount must be positive'),
  body('note').optional().trim().isLength({ max: 200 }),
];

module.exports = { createGoalValidation, addContributionValidation };
