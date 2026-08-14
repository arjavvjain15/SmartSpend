const { GoogleGenerativeAI } = require('@google/generative-ai');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const { CATEGORIES } = require('../config/constants');

let genAI = null;
const initGemini = () => {
  if (!genAI && process.env.GOOGLE_GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);
  }
  return genAI;
};

const buildUserContext = async (userId) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  const [currentExpenses, lastMonthExpenses, budgets, goals] = await Promise.all([
    Expense.find({ userId, date: { $gte: monthStart } }).lean(),
    Expense.find({ userId, date: { $gte: lastMonthStart, $lte: lastMonthEnd } }).lean(),
    Budget.find({ userId, month: now.getMonth() + 1, year: now.getFullYear() }).lean(),
    SavingsGoal.find({ userId }).lean(),
  ]);

  const catMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

  const categoryTotals = currentExpenses.reduce((acc, e) => {
    acc[catMap[e.category] || e.category] = (acc[catMap[e.category] || e.category] || 0) + e.amount;
    return acc;
  }, {});

  const currentMonthTotal = currentExpenses.reduce((s, e) => s + e.amount, 0);
  const lastMonthTotal = lastMonthExpenses.reduce((s, e) => s + e.amount, 0);

  return `
USER FINANCIAL CONTEXT:
- Current month spending: ₹${currentMonthTotal.toFixed(2)}
- Last month spending: ₹${lastMonthTotal.toFixed(2)}
- Month-over-month change: ${lastMonthTotal > 0 ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal * 100).toFixed(1) : 'N/A'}%
- Category breakdown (this month): ${JSON.stringify(categoryTotals, null, 2)}
- Budgets: ${budgets.map((b) => `${catMap[b.category]}: ₹${b.limit} limit`).join(', ') || 'None set'}
- Savings goals: ${goals.map((g) => `${g.name}: ₹${g.currentAmount}/₹${g.targetAmount}`).join(', ') || 'None set'}
- Top expense this month: ${currentExpenses.sort((a, b) => b.amount - a.amount)[0]?.title || 'N/A'}
`;
};

const ruleBasedInsight = (userContext, message) => {
  const lowerMsg = message.toLowerCase();
  if (lowerMsg.includes('overspend') || lowerMsg.includes('spending too much')) {
    return "Based on your data, I can see some spending patterns. To identify overspending, compare your category totals with your set budgets. Categories exceeding their budget are where you need to cut back. Consider the 50/30/20 rule: 50% needs, 30% wants, 20% savings.";
  }
  if (lowerMsg.includes('savings') || lowerMsg.includes('save')) {
    return "Great question on savings! A practical approach: automate savings on payday before spending. Even saving 10% of income consistently beats sporadic large savings. Review your subscriptions category — it's often where hidden expenses accumulate.";
  }
  if (lowerMsg.includes('budget')) {
    return "For effective budgeting, start with your top 3 spending categories and set realistic limits. Your budget data shows where you currently stand. Use the 80% warning threshold as your real limit — not the full budget amount.";
  }
  return "I analyze your spending patterns to provide personalized financial advice. Based on your expense history, I recommend reviewing your top spending categories and comparing them to industry averages for your income level. Setting specific category budgets is the most effective first step.";
};

const chat = async (userId, message, history = []) => {
  const userContext = await buildUserContext(userId);
  const ai = initGemini();

  if (!ai) {
    return {
      response: ruleBasedInsight(userContext, message),
      generatedBy: 'rule-based',
    };
  }

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const systemPrompt = `You are SmartSpend AI, a personal financial advisor. You have access to the user's real financial data. Be specific, actionable, and empathetic. Keep responses concise (under 200 words). Never make up numbers not in the context.

${userContext}`;

    const chatHistory = history.map((h) => ({
      role: h.role,
      parts: [{ text: h.content }],
    }));

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: 'I have your financial context. I\'m ready to provide personalized advice.' }] },
        ...chatHistory,
      ],
    });

    const result = await chat.sendMessage(message);
    return { response: result.response.text(), generatedBy: 'gemini' };
  } catch (err) {
    console.error('Gemini error, falling back to rule-based:', err.message);
    return { response: ruleBasedInsight(userContext, message), generatedBy: 'rule-based' };
  }
};

module.exports = { chat, buildUserContext };
