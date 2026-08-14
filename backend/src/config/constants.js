const CATEGORIES = [
  { id: 'food', label: 'Food & Dining', color: '#ea580c', icon: 'Utensils' },
  { id: 'transport', label: 'Transport', color: '#2563eb', icon: 'Car' },
  { id: 'shopping', label: 'Shopping', color: '#9333ea', icon: 'ShoppingBag' },
  { id: 'entertainment', label: 'Entertainment', color: '#db2777', icon: 'Film' },
  { id: 'education', label: 'Education', color: '#0891b2', icon: 'GraduationCap' },
  { id: 'utilities', label: 'Utilities', color: '#475569', icon: 'Zap' },
  { id: 'health', label: 'Health', color: '#059669', icon: 'HeartPulse' },
  { id: 'travel', label: 'Travel', color: '#d97706', icon: 'Plane' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#10b981', icon: 'CreditCard' },
  { id: 'other', label: 'Other', color: '#64748b', icon: 'Package' },
];

const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

const CURRENCIES = {
  INR: { symbol: '₹', name: 'Indian Rupee', locale: 'en-IN' },
  USD: { symbol: '$', name: 'US Dollar', locale: 'en-US' },
  EUR: { symbol: '€', name: 'Euro', locale: 'de-DE' },
  GBP: { symbol: '£', name: 'British Pound', locale: 'en-GB' },
};

const RECURRING_INTERVALS = ['daily', 'weekly', 'monthly', 'yearly'];

const HEALTH_SCORE_WEIGHTS = {
  budgetAdherence: 0.35,
  savingsProgress: 0.30,
  spendingConsistency: 0.20,
  categoryDiversity: 0.15,
};

module.exports = {
  CATEGORIES,
  CATEGORY_IDS,
  CURRENCIES,
  RECURRING_INTERVALS,
  HEALTH_SCORE_WEIGHTS,
};
