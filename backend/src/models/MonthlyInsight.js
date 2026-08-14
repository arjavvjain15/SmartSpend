const mongoose = require('mongoose');

const monthlyInsightSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
    report: {
      summary: String,
      totalSpent: Number,
      largestCategory: String,
      largestCategoryAmount: Number,
      budgetPerformance: String,
      financialHealthScore: Number,
      savingsSuggestions: [String],
      personalizedRecommendations: [String],
      topExpenses: [
        {
          title: String,
          amount: Number,
          category: String,
          date: Date,
        },
      ],
      monthOverMonthChange: Number,
      generatedBy: { type: String, enum: ['gemini', 'rule-based'], default: 'rule-based' },
    },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

monthlyInsightSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('MonthlyInsight', monthlyInsightSchema);
