const budgetService = require('../services/budgetService');
const { success } = require('../utils/apiResponse');

const getBudgets = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();
    const budgets = await budgetService.getBudgetsWithSpending(req.user._id, month, year);
    return success(res, 'Budgets fetched.', budgets);
  } catch (err) {
    next(err);
  }
};

const createBudget = async (req, res, next) => {
  try {
    const budget = await budgetService.createBudget(req.user._id, req.body);
    return success(res, 'Budget created.', budget, 201);
  } catch (err) {
    next(err);
  }
};

const updateBudget = async (req, res, next) => {
  try {
    const budget = await budgetService.updateBudget(req.user._id, req.params.id, req.body);
    return success(res, 'Budget updated.', budget);
  } catch (err) {
    next(err);
  }
};

const deleteBudget = async (req, res, next) => {
  try {
    await budgetService.deleteBudget(req.user._id, req.params.id);
    return success(res, 'Budget deleted.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getBudgets, createBudget, updateBudget, deleteBudget };
