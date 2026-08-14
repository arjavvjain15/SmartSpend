import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TrendingUp, CreditCard, Wallet, Activity, Target, Brain, ArrowUpRight, CalendarDays, BarChart3, ShieldCheck } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { dashboardAPI } from '../../api'
import { useUIStore } from '../../stores/uiStore'
import { formatCurrency, formatDate, getMonthName, CATEGORY_CONFIG } from '../../utils/helpers'
import AppLayout from '../../components/layout/AppLayout'
import { StatCard } from '../../components/ui/Card'
import { PageSkeleton } from '../../components/ui/Skeleton'
import Badge from '../../components/ui/Badge'
import ProgressBar from '../../components/ui/ProgressBar'

const chartTooltipStyle = {
  backgroundColor: '#171924',
  border: '1px solid #232636',
  borderRadius: 12,
  color: '#f3f4f6',
  fontSize: 12,
}

export default function DashboardPage() {
  const { currency } = useUIStore()
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardAPI.getStats().then((r) => r.data.data),
    staleTime: 1000 * 60,
  })

  if (isLoading) {
    return (
      <AppLayout title="Dashboard">
        <PageSkeleton />
      </AppLayout>
    )
  }

  const d = data || {}
  const monthName = getMonthName(d.currentMonth || new Date().getMonth() + 1)

  // Format monthly trend for chart
  const trendData = (d.monthlyTrend || []).map((t) => ({
    name: getMonthName(t._id.month).slice(0, 3),
    amount: t.total,
    count: t.count,
  }))

  // Format category breakdown for charts
  const categoryData = (d.categoryBreakdown || []).map((c) => ({
    name: CATEGORY_CONFIG[c._id]?.label || c._id,
    value: c.total,
    color: CATEGORY_CONFIG[c._id]?.color || '#64748b',
    icon: CATEGORY_CONFIG[c._id]?.icon,
  }))

  const healthScore = d.healthScore || 0
  const healthColor = healthScore >= 70 ? '#10b981' : healthScore >= 40 ? '#f59e0b' : '#ef4444'

  return (
    <AppLayout title="Dashboard">
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Spending"
            value={formatCurrency(d.allTimeTotal, currency)}
            subtitle={`${d.allTimeCount || 0} transactions total`}
            icon={Wallet}
            color="#10b981"
          />
          <StatCard
            title={`${monthName} Spending`}
            value={formatCurrency(d.monthlyTotal, currency)}
            subtitle="This calendar month"
            icon={CalendarDays}
            color="#0284c7"
          />
          <StatCard
            title="Budget Remaining"
            value={formatCurrency(d.budgetRemaining, currency)}
            subtitle={`of ${formatCurrency(d.totalBudget, currency)} budget`}
            icon={Target}
            color="#f59e0b"
          />
          <StatCard
            title="Avg Transaction"
            value={formatCurrency(d.avgTransaction, currency)}
            subtitle="Per expense"
            icon={BarChart3}
            color="#8b5cf6"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Monthly Trend — 2/3 width */}
          <div className="lg:col-span-2 glass-card p-5">
            <h2 className="text-sm font-semibold text-[var(--text)] mb-4">Monthly Spending Trend</h2>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={chartTooltipStyle} formatter={(v) => [formatCurrency(v, currency), 'Amount']} />
                  <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} fill="url(#colorAmount)" dot={{ fill: '#10b981', r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-[var(--text-muted)] text-sm">No spending data yet</div>
            )}
          </div>

          {/* Health Score */}
          <div className="glass-card p-5 flex flex-col items-center justify-center text-center">
            <ShieldCheck className="w-6 h-6 mb-3" style={{ color: healthColor }} />
            <h2 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">Financial Health</h2>
            <div className="relative w-28 h-28 mb-3">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="var(--border)" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r="42" fill="none"
                  stroke={healthColor} strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 42}`}
                  strokeDashoffset={`${2 * Math.PI * 42 * (1 - healthScore / 100)}`}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold" style={{ color: healthColor }}>{healthScore}</span>
                <span className="text-xs text-[var(--text-muted)]">/ 100</span>
              </div>
            </div>
            <p className="text-sm font-semibold flex items-center gap-1.5" style={{ color: healthColor }}>
              <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: healthColor }} />
              {healthScore >= 70 ? 'Excellent' : healthScore >= 40 ? 'Fair' : 'Needs work'}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">Based on budgets & goals</p>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Category Bar Chart */}
          <div className="glass-card p-5">
            <h2 className="text-sm font-semibold text-[var(--text)] mb-4">Category Breakdown</h2>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={categoryData} layout="vertical">
                  <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} width={100} />
                  <Tooltip contentStyle={chartTooltipStyle} formatter={(v) => [formatCurrency(v, currency), 'Amount']} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {categoryData.map((c, i) => <Cell key={i} fill={c.color} fillOpacity={0.8} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-40 flex items-center justify-center text-[var(--text-muted)] text-sm">No data yet</div>
            )}
          </div>

          {/* Recent Transactions */}
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[var(--text)]">Recent Transactions</h2>
              <Link to="/expenses" className="text-xs text-[var(--primary)] hover:underline flex items-center gap-1">
                View all <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {(d.recentExpenses || []).length === 0 ? (
                <p className="text-sm text-[var(--text-muted)] text-center py-6">No transactions yet</p>
              ) : (
                (d.recentExpenses || []).map((e) => {
                  const cfg = CATEGORY_CONFIG[e.category] || CATEGORY_CONFIG.other
                  const IconComp = cfg.icon
                  return (
                    <div key={e._id} className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                        style={{ background: cfg.bg, color: cfg.color }}
                      >
                        {IconComp && <IconComp className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[var(--text)] truncate">{e.title}</p>
                        <p className="text-xs text-[var(--text-muted)]">{formatDate(e.date)}</p>
                      </div>
                      <p className="text-sm font-semibold text-[var(--text)]">{formatCurrency(e.amount, currency)}</p>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
