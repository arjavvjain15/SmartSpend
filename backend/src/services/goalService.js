const SavingsGoal = require('../models/SavingsGoal');

const getGoals = async (userId) => {
  return SavingsGoal.find({ userId }).sort({ createdAt: -1 });
};

const createGoal = async (userId, data) => {
  return SavingsGoal.create({ userId, ...data });
};

const updateGoal = async (userId, goalId, data) => {
  const goal = await SavingsGoal.findOneAndUpdate(
    { _id: goalId, userId },
    data,
    { new: true, runValidators: true }
  );
  if (!goal) {
    const err = new Error('Goal not found.');
    err.statusCode = 404;
    throw err;
  }
  return goal;
};

const deleteGoal = async (userId, goalId) => {
  const goal = await SavingsGoal.findOneAndDelete({ _id: goalId, userId });
  if (!goal) {
    const err = new Error('Goal not found.');
    err.statusCode = 404;
    throw err;
  }
};

const addContribution = async (userId, goalId, { amount, note }) => {
  const goal = await SavingsGoal.findOne({ _id: goalId, userId });
  if (!goal) {
    const err = new Error('Goal not found.');
    err.statusCode = 404;
    throw err;
  }

  goal.contributions.push({ amount, note });
  goal.currentAmount = Math.min(goal.currentAmount + amount, goal.targetAmount);
  if (goal.currentAmount >= goal.targetAmount) {
    goal.isCompleted = true;
  }

  await goal.save();
  return goal.toJSON();
};

module.exports = { getGoals, createGoal, updateGoal, deleteGoal, addContribution };
