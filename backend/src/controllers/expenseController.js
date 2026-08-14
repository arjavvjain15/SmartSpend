const expenseService = require('../services/expenseService');
const { success, error, paginated } = require('../utils/apiResponse');

const getExpenses = async (req, res, next) => {
  try {
    const { expenses, meta } = await expenseService.getExpenses(req.user._id, req.query);
    return paginated(res, 'Expenses fetched.', expenses, meta);
  } catch (err) {
    next(err);
  }
};

const createExpense = async (req, res, next) => {
  try {
    const expense = await expenseService.createExpense(req.user._id, req.body);
    return success(res, 'Expense created.', expense, 201);
  } catch (err) {
    next(err);
  }
};

const updateExpense = async (req, res, next) => {
  try {
    const expense = await expenseService.updateExpense(req.user._id, req.params.id, req.body);
    return success(res, 'Expense updated.', expense);
  } catch (err) {
    next(err);
  }
};

const deleteExpense = async (req, res, next) => {
  try {
    await expenseService.deleteExpense(req.user._id, req.params.id);
    return success(res, 'Expense deleted.');
  } catch (err) {
    next(err);
  }
};

const bulkDelete = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return error(res, 'ids array is required.', 400);
    }
    const count = await expenseService.bulkDeleteExpenses(req.user._id, ids);
    return success(res, `${count} expenses deleted.`);
  } catch (err) {
    next(err);
  }
};

const exportCSV = async (req, res, next) => {
  try {
    const csv = await expenseService.exportExpensesCSV(req.user._id, req.query);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=smartspend-expenses.csv');
    return res.send(csv);
  } catch (err) {
    next(err);
  }
};

module.exports = { getExpenses, createExpense, updateExpense, deleteExpense, bulkDelete, exportCSV };
