const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const { HEALTH_SCORE_WEIGHTS } = require('../config/constants');

const getDashboardStats = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const monthStart = new Date(currentYear, currentMonth - 1, 1);
  const monthEnd = new Date(currentYear, currentMonth, 0, 23, 59, 59);

  const [
    totalStats,
    currentMonthStats,
    categoryBreakdown,
    monthlyTrend,
    recentExpenses,
    budgets,
    goals,
  ] = await Promise.all([
    // All-time stats
    Expense.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 }, avg: { $avg: '$amount' } } },
    ]),
    // Current month stats
    Expense.aggregate([
      { $match: { userId: userObjectId, date: { $gte: monthStart, $lte: monthEnd } } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    // Category breakdown for current month
    Expense.aggregate([
      { $match: { userId: userObjectId, date: { $gte: monthStart, $lte: monthEnd } } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]),
    // Last 6 months trend
    Expense.aggregate([
      {
        $match: {
          userId: userObjectId,
          date: { $gte: new Date(currentYear, currentMonth - 7, 1) },
        },
      },
      {
        $group: {
          _id: { month: { $month: '$date' }, year: { $year: '$date' } },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    // Recent 5 transactions
    Expense.find({ userId }).sort({ date: -1 }).limit(5).lean(),
    // Current month budgets
    Budget.find({ userId, month: currentMonth, year: currentYear }).lean(),
    // Active goals
    SavingsGoal.find({ userId, isCompleted: false }),
  ]);

  const allTimeTotal = totalStats[0]?.total || 0;
  const allTimeCount = totalStats[0]?.count || 0;
  const avgTransaction = totalStats[0]?.avg || 0;
  const monthlyTotal = currentMonthStats[0]?.total || 0;

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  const budgetRemaining = Math.max(0, totalBudget - monthlyTotal);

  // Financial health score
  const budgetAdherence = totalBudget > 0 ? Math.min(1, budgetRemaining / totalBudget) : 0.5;
  const totalGoalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalGoalCurrent = goals.reduce((s, g) => s + g.currentAmount, 0);
  const savingsProgress = totalGoalTarget > 0 ? Math.min(1, totalGoalCurrent / totalGoalTarget) : 0.5;
  const healthScore = Math.round(
    (budgetAdherence * HEALTH_SCORE_WEIGHTS.budgetAdherence +
      savingsProgress * HEALTH_SCORE_WEIGHTS.savingsProgress +
      0.7 * HEALTH_SCORE_WEIGHTS.spendingConsistency +
      0.6 * HEALTH_SCORE_WEIGHTS.categoryDiversity) *
      100
  );

  return {
    allTimeTotal,
    allTimeCount,
    avgTransaction,
    monthlyTotal,
    budgetRemaining,
    totalBudget,
    healthScore: Math.min(100, Math.max(0, healthScore)),
    categoryBreakdown,
    monthlyTrend,
    recentExpenses,
    goals: goals.slice(0, 3),
    currentMonth,
    currentYear,
  };
};

module.exports = { getDashboardStats };
