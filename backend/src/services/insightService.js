const { GoogleGenerativeAI } = require('@google/generative-ai');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const MonthlyInsight = require('../models/MonthlyInsight');
const { CATEGORIES } = require('../config/constants');
const { buildUserContext } = require('./aiService');

const generateInsight = async (userId, month, year) => {
  // Check if already generated
  const existing = await MonthlyInsight.findOne({ userId, month, year });
  if (existing) return existing;

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const [expenses, budgets] = await Promise.all([
    Expense.find({ userId, date: { $gte: startDate, $lte: endDate } }).lean(),
    Budget.find({ userId, month, year }).lean(),
  ]);

  const catMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));
  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);

  const categoryTotals = expenses.reduce((acc, e) => {
    const label = catMap[e.category] || e.category;
    acc[label] = (acc[label] || 0) + e.amount;
    return acc;
  }, {});

  const sortedCategories = Object.entries(categoryTotals).sort(([, a], [, b]) => b - a);
  const largestCategory = sortedCategories[0]?.[0] || 'None';
  const largestCategoryAmount = sortedCategories[0]?.[1] || 0;

  const topExpenses = expenses
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)
    .map((e) => ({ title: e.title, amount: e.amount, category: e.category, date: e.date }));

  const totalBudget = budgets.reduce((s, b) => s + b.limit, 0);
  const budgetPerformance =
    totalBudget === 0
      ? 'No budgets set'
      : totalSpent <= totalBudget
      ? `Under budget by ₹${(totalBudget - totalSpent).toFixed(0)}`
      : `Over budget by ₹${(totalSpent - totalBudget).toFixed(0)}`;

  const healthScore = totalBudget > 0 ? Math.round(Math.min(100, (1 - totalSpent / totalBudget) * 100 + 50)) : 60;

  let report;
  let generatedBy = 'rule-based';

  try {
    const genAI = process.env.GOOGLE_GEMINI_API_KEY
      ? new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY)
      : null;

    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `Generate a concise monthly financial report for a user with these stats:
- Month: ${month}/${year}
- Total spent: ₹${totalSpent.toFixed(0)}
- Largest category: ${largestCategory} (₹${largestCategoryAmount.toFixed(0)})
- Budget performance: ${budgetPerformance}
- Category breakdown: ${JSON.stringify(categoryTotals)}

Return a JSON object with these exact fields:
{
  "summary": "2-3 sentence summary",
  "savingsSuggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "personalizedRecommendations": ["rec1", "rec2", "rec3"]
}`;

      const result = await model.generateContent(prompt);
      const text = result.response.text().replace(/```json\n?|\n?```/g, '').trim();
      const parsed = JSON.parse(text);
      report = {
        summary: parsed.summary,
        totalSpent,
        largestCategory,
        largestCategoryAmount,
        budgetPerformance,
        financialHealthScore: healthScore,
        savingsSuggestions: parsed.savingsSuggestions,
        personalizedRecommendations: parsed.personalizedRecommendations,
        topExpenses,
        generatedBy: 'gemini',
      };
      generatedBy = 'gemini';
    }
  } catch (err) {
    console.error('Gemini insight error, using rule-based:', err.message);
  }

  if (!report) {
    report = {
      summary: `In ${month}/${year}, you spent ₹${totalSpent.toFixed(0)} across ${expenses.length} transactions. Your largest spending area was ${largestCategory}. ${budgetPerformance}.`,
      totalSpent,
      largestCategory,
      largestCategoryAmount,
      budgetPerformance,
      financialHealthScore: healthScore,
      savingsSuggestions: [
        `Reduce ${largestCategory} spending by 10% next month`,
        'Set up automatic savings for at least 10% of income',
        'Review recurring subscriptions and cancel unused ones',
      ],
      personalizedRecommendations: [
        `Your ${largestCategory} spending is your highest — consider a weekly cap`,
        'Track daily expenses to identify small recurring costs',
        'Compare this month vs last month for trend awareness',
      ],
      topExpenses,
      generatedBy: 'rule-based',
    };
  }

  const insight = await MonthlyInsight.create({ userId, month, year, report });
  return insight;
};

const getInsights = async (userId) => {
  return MonthlyInsight.find({ userId }).sort({ year: -1, month: -1 }).limit(12).lean();
};

module.exports = { generateInsight, getInsights };
