const goalService = require('../services/goalService');
const { success } = require('../utils/apiResponse');

const getGoals = async (req, res, next) => {
  try {
    const goals = await goalService.getGoals(req.user._id);
    return success(res, 'Goals fetched.', goals);
  } catch (err) {
    next(err);
  }
};

const createGoal = async (req, res, next) => {
  try {
    const goal = await goalService.createGoal(req.user._id, req.body);
    return success(res, 'Goal created.', goal, 201);
  } catch (err) {
    next(err);
  }
};

const updateGoal = async (req, res, next) => {
  try {
    const goal = await goalService.updateGoal(req.user._id, req.params.id, req.body);
    return success(res, 'Goal updated.', goal);
  } catch (err) {
    next(err);
  }
};

const deleteGoal = async (req, res, next) => {
  try {
    await goalService.deleteGoal(req.user._id, req.params.id);
    return success(res, 'Goal deleted.');
  } catch (err) {
    next(err);
  }
};

const addContribution = async (req, res, next) => {
  try {
    const goal = await goalService.addContribution(req.user._id, req.params.id, req.body);
    return success(res, 'Contribution added!', goal);
  } catch (err) {
    next(err);
  }
};

module.exports = { getGoals, createGoal, updateGoal, deleteGoal, addContribution };
