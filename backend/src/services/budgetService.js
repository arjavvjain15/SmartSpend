const mongoose = require('mongoose');
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');

const getBudgetsWithSpending = async (userId, month, year) => {
  let budget = await Budget.findOne({ userId, month, year }).lean();

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const userObjectId = new mongoose.Types.ObjectId(userId);

  const spending = await Expense.aggregate([
    { $match: { userId: userObjectId, date: { $gte: startDate, $lte: endDate } } },
    { $group: { _id: '$category', spent: { $sum: '$amount' } } },
  ]);

  const totalSpent = spending.reduce((sum, s) => sum + s.spent, 0);
  const categoryBreakdown = spending.map((s) => ({ category: s._id, spent: s.spent }));

  if (!budget) {
    return {
      exists: false,
      month,
      year,
      limit: 0,
      totalSpent,
      remaining: 0,
      percentUsed: 0,
      isNearLimit: false,
      isExceeded: false,
      categoryBreakdown,
    };
  }

  const remaining = budget.limit - totalSpent;
  const percentUsed = budget.limit > 0 ? Math.round((totalSpent / budget.limit) * 100) : 0;

  return {
    ...budget,
    exists: true,
    totalSpent,
    remaining,
    percentUsed,
    isNearLimit: percentUsed >= 80 && percentUsed < 100,
    isExceeded: totalSpent > budget.limit,
    categoryBreakdown,
  };
};

const createBudget = async (userId, data) => {
  try {
    const { limit, month, year } = data;
    return await Budget.findOneAndUpdate(
      { userId, month, year },
      { limit, category: 'all' },
      { new: true, upsert: true, runValidators: true }
    );
  } catch (err) {
    throw err;
  }
};

const updateBudget = async (userId, budgetId, data) => {
  const budget = await Budget.findOneAndUpdate(
    { _id: budgetId, userId },
    data,
    { new: true, runValidators: true }
  );
  if (!budget) {
    const err = new Error('Budget not found.');
    err.statusCode = 404;
    throw err;
  }
  return budget;
};

const deleteBudget = async (userId, budgetId) => {
  const budget = await Budget.findOneAndDelete({ _id: budgetId, userId });
  if (!budget) {
    const err = new Error('Budget not found.');
    err.statusCode = 404;
    throw err;
  }
};

module.exports = { getBudgetsWithSpending, createBudget, updateBudget, deleteBudget };
