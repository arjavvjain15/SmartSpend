const express = require('express');
const router = express.Router();
const controller = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createExpenseValidation, updateExpenseValidation, queryValidation } = require('../validators/expenseValidators');

router.use(protect);

router.get('/', queryValidation, validate, controller.getExpenses);
router.post('/', createExpenseValidation, validate, controller.createExpense);
router.put('/:id', updateExpenseValidation, validate, controller.updateExpense);
router.delete('/bulk', controller.bulkDelete);
router.delete('/:id', controller.deleteExpense);
router.get('/export/csv', controller.exportCSV);

module.exports = router;
