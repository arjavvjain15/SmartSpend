const Expense = require('../models/Expense');
const { generateCSV } = require('../utils/csvExport');

const getExpenses = async (userId, query) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    category,
    sortBy = 'date',
    order = 'desc',
    startDate,
    endDate,
    isRecurring,
  } = query;

  const filter = { userId };
  if (search) filter.title = { $regex: search, $options: 'i' };
  if (category) filter.category = category;
  if (isRecurring !== undefined) filter.isRecurring = isRecurring === 'true';
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }

  const sort = { [sortBy]: order === 'asc' ? 1 : -1 };
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [expenses, total] = await Promise.all([
    Expense.find(filter).sort(sort).skip(skip).limit(parseInt(limit)).lean(),
    Expense.countDocuments(filter),
  ]);

  return {
    expenses,
    meta: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    },
  };
};

const createExpense = async (userId, data) => {
  return Expense.create({ userId, ...data });
};

const updateExpense = async (userId, expenseId, data) => {
  const expense = await Expense.findOneAndUpdate(
    { _id: expenseId, userId },
    data,
    { new: true, runValidators: true }
  );
  if (!expense) {
    const err = new Error('Expense not found.');
    err.statusCode = 404;
    throw err;
  }
  return expense;
};

const deleteExpense = async (userId, expenseId) => {
  const expense = await Expense.findOneAndDelete({ _id: expenseId, userId });
  if (!expense) {
    const err = new Error('Expense not found.');
    err.statusCode = 404;
    throw err;
  }
};

const bulkDeleteExpenses = async (userId, ids) => {
  const result = await Expense.deleteMany({ _id: { $in: ids }, userId });
  return result.deletedCount;
};

const exportExpensesCSV = async (userId, query) => {
  const filter = { userId };
  if (query.category) filter.category = query.category;
  if (query.startDate || query.endDate) {
    filter.date = {};
    if (query.startDate) filter.date.$gte = new Date(query.startDate);
    if (query.endDate) filter.date.$lte = new Date(query.endDate);
  }

  const expenses = await Expense.find(filter).sort({ date: -1 }).lean();
  return generateCSV(expenses);
};

module.exports = { getExpenses, createExpense, updateExpense, deleteExpense, bulkDeleteExpenses, exportExpensesCSV };
