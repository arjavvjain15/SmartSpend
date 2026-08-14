const express = require('express');
const router = express.Router();
const controller = require('../controllers/budgetController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createBudgetValidation, updateBudgetValidation } = require('../validators/budgetValidators');

router.use(protect);

router.get('/', controller.getBudgets);
router.post('/', createBudgetValidation, validate, controller.createBudget);
router.put('/:id', updateBudgetValidation, validate, controller.updateBudget);
router.delete('/:id', controller.deleteBudget);

module.exports = router;
