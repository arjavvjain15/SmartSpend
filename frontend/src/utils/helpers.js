const CURRENCY_LOCALES = {
  INR: { locale: 'en-IN', currency: 'INR' },
  USD: { locale: 'en-US', currency: 'USD' },
  EUR: { locale: 'de-DE', currency: 'EUR' },
  GBP: { locale: 'en-GB', currency: 'GBP' },
}

export const formatCurrency = (amount, currencyCode = 'INR') => {
  const { locale, currency } = CURRENCY_LOCALES[currencyCode] || CURRENCY_LOCALES.INR
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount || 0)
}

export const formatDate = (date, options = {}) => {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  })
}

export const formatRelativeTime = (date) => {
  if (!date) return '—'
  const now = new Date()
  const d = new Date(date)
  const diff = Math.floor((now - d) / 1000)

  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
  return formatDate(date)
}

export const getMonthName = (month) => {
  return new Date(2024, month - 1, 1).toLocaleString('en-IN', { month: 'long' })
}

export const truncate = (str, n = 30) => {
  if (!str) return ''
  return str.length > n ? str.slice(0, n) + '…' : str
}

export const getInitials = (name = '') => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

import {
  Utensils, Car, ShoppingBag, Film, GraduationCap, Zap, HeartPulse, Plane, CreditCard, Package
} from 'lucide-react'

export const CATEGORY_ICONS = {
  Utensils,
  Car,
  ShoppingBag,
  Film,
  GraduationCap,
  Zap,
  HeartPulse,
  Plane,
  CreditCard,
  Package,
}

export const CATEGORY_CONFIG = {
  food: { label: 'Food & Dining', color: '#ea580c', bg: 'rgba(234,88,12,0.12)', icon: Utensils, iconName: 'Utensils' },
  transport: { label: 'Transport', color: '#2563eb', bg: 'rgba(37,99,235,0.12)', icon: Car, iconName: 'Car' },
  shopping: { label: 'Shopping', color: '#9333ea', bg: 'rgba(147,51,234,0.12)', icon: ShoppingBag, iconName: 'ShoppingBag' },
  entertainment: { label: 'Entertainment', color: '#db2777', bg: 'rgba(219,39,119,0.12)', icon: Film, iconName: 'Film' },
  education: { label: 'Education', color: '#0891b2', bg: 'rgba(8,145,178,0.12)', icon: GraduationCap, iconName: 'GraduationCap' },
  utilities: { label: 'Utilities', color: '#475569', bg: 'rgba(71,85,105,0.12)', icon: Zap, iconName: 'Zap' },
  health: { label: 'Health', color: '#059669', bg: 'rgba(5,150,105,0.12)', icon: HeartPulse, iconName: 'HeartPulse' },
  travel: { label: 'Travel', color: '#d97706', bg: 'rgba(217,119,6,0.12)', icon: Plane, iconName: 'Plane' },
  subscriptions: { label: 'Subscriptions', color: '#10b981', bg: 'rgba(16,185,129,0.12)', icon: CreditCard, iconName: 'CreditCard' },
  other: { label: 'Other', color: '#64748b', bg: 'rgba(100,116,139,0.12)', icon: Package, iconName: 'Package' },
}

export const CATEGORY_LIST = Object.entries(CATEGORY_CONFIG).map(([id, cfg]) => ({ id, ...cfg }))
