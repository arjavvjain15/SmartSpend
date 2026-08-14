const { CATEGORIES } = require('../config/constants');

const generateCSV = (expenses) => {
  const categoryMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

  const headers = ['Title', 'Amount', 'Category', 'Date', 'Note', 'Recurring'];
  const rows = expenses.map((e) => [
    `"${(e.title || '').replace(/"/g, '""')}"`,
    e.amount,
    categoryMap[e.category] || e.category,
    new Date(e.date).toLocaleDateString('en-IN'),
    `"${(e.note || '').replace(/"/g, '""')}"`,
    e.isRecurring ? 'Yes' : 'No',
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
};

module.exports = { generateCSV };
