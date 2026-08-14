const User = require('../models/User');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const RefreshToken = require('../models/RefreshToken');
const MonthlyInsight = require('../models/MonthlyInsight');

const updateProfile = async (userId, data) => {
  const { name, currency, theme, monthlyBudget } = data;
  const allowed = {};
  if (name) allowed.name = name;
  if (currency) allowed.currency = currency;
  if (theme) allowed.theme = theme;
  if (monthlyBudget !== undefined) allowed.monthlyBudget = monthlyBudget;

  const user = await User.findByIdAndUpdate(userId, allowed, { new: true, runValidators: true });
  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  const isValid = await user.comparePassword(currentPassword);
  if (!isValid) {
    const err = new Error('Current password is incorrect.');
    err.statusCode = 400;
    throw err;
  }

  user.password = newPassword;
  await user.save();

  // Invalidate all refresh tokens
  await RefreshToken.deleteMany({ userId });
};

const deleteAccount = async (userId) => {
  await Promise.all([
    User.findByIdAndDelete(userId),
    Expense.deleteMany({ userId }),
    Budget.deleteMany({ userId }),
    SavingsGoal.deleteMany({ userId }),
    RefreshToken.deleteMany({ userId }),
    MonthlyInsight.deleteMany({ userId }),
  ]);
};

module.exports = { updateProfile, changePassword, deleteAccount };
