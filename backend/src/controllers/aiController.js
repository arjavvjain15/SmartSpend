const aiService = require('../services/aiService');
const insightService = require('../services/insightService');
const { success } = require('../utils/apiResponse');

const chat = async (req, res, next) => {
  try {
    const { message, history } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }
    const result = await aiService.chat(req.user._id, message, history || []);
    return success(res, 'AI response generated.', result);
  } catch (err) {
    next(err);
  }
};

const generateInsight = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();
    const insight = await insightService.generateInsight(req.user._id, month, year);
    return success(res, 'Monthly insight generated.', insight);
  } catch (err) {
    next(err);
  }
};

const getInsights = async (req, res, next) => {
  try {
    const insights = await insightService.getInsights(req.user._id);
    return success(res, 'Insights fetched.', insights);
  } catch (err) {
    next(err);
  }
};

module.exports = { chat, generateInsight, getInsights };
