const express = require('express');
const router = express.Router();
const controller = require('../controllers/goalController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createGoalValidation, addContributionValidation } = require('../validators/goalValidators');

router.use(protect);

router.get('/', controller.getGoals);
router.post('/', createGoalValidation, validate, controller.createGoal);
router.put('/:id', controller.updateGoal);
router.delete('/:id', controller.deleteGoal);
router.post('/:id/contribute', addContributionValidation, validate, controller.addContribution);

module.exports = router;
