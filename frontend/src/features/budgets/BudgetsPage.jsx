import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { Plus, AlertTriangle, AlertCircle, Trash2, Target, Wallet, CalendarDays } from 'lucide-react'
import { budgetAPI } from '../../api'
import { useUIStore } from '../../stores/uiStore'
import { formatCurrency, CATEGORY_CONFIG, getMonthName } from '../../utils/helpers'
import AppLayout from '../../components/layout/AppLayout'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Input, { Select } from '../../components/ui/Input'
import ProgressBar from '../../components/ui/ProgressBar'
import EmptyState from '../../components/ui/EmptyState'
import { CardSkeleton } from '../../components/ui/Skeleton'
import toast from 'react-hot-toast'

export default function BudgetsPage() {
  const { currency } = useUIStore()
  const qc = useQueryClient()
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [modalOpen, setModalOpen] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      month: month,
      year: year,
      limit: '',
    },
  })

  const { data: budgetData, isLoading, isError, refetch } = useQuery({
    queryKey: ['budgets', month, year],
    queryFn: () => budgetAPI.getAll({ month, year }).then((r) => r.data.data),
  })

  const { mutate: create, isPending: creating } = useMutation({
    mutationFn: (d) => budgetAPI.create(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['budgets'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      setModalOpen(false)
      toast.success('Monthly budget saved!')
    },
    onError: (e) => {
      const errs = e.response?.data?.errors
      const msg = errs ? Object.values(errs).join(', ') : (e.response?.data?.message || 'Failed to save budget')
      toast.error(msg)
    },
  })

  const handleOpenModal = () => {
    reset({
      limit: b.limit || '',
      month: month,
      year: year,
    })
    setModalOpen(true)
  }

  const months = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: getMonthName(i + 1) }))

  const b = budgetData && typeof budgetData === 'object' && !Array.isArray(budgetData) ? budgetData : {}
  const hasBudget = Boolean(b.exists && b.limit > 0)

  return (
    <AppLayout title="Monthly Budget">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <Select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="w-36">
            {months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </Select>
          <Select value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-24">
            {[2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
          </Select>
          <div className="ml-auto">
            <Button onClick={handleOpenModal}>
              <Plus className="w-4 h-4" /> {hasBudget ? 'Edit Monthly Budget' : 'Set Monthly Budget'}
            </Button>
          </div>
        </div>

        {/* Budget Content */}
        {isLoading ? (
          <CardSkeleton />
        ) : isError ? (
          <div className="glass-card p-8 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
            <p className="text-sm font-semibold text-[var(--text)]">Failed to load budget</p>
            <p className="text-xs text-[var(--text-muted)]">Could not fetch budget data for this period.</p>
            <Button size="sm" onClick={() => refetch()}>Try Again</Button>
          </div>
        ) : !hasBudget ? (
          <EmptyState
            icon={Target}
            title={`No budget set for ${getMonthName(month)} ${year}`}
            description="Set a total monthly spending limit to manage your overall finances."
            action={<Button onClick={handleOpenModal}><Plus className="w-4 h-4" /> Set Monthly Budget</Button>}
          />
        ) : (
          <div className="space-y-6">
            {/* Main Total Monthly Card */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[var(--text)]">
                      {getMonthName(month)} {year} Budget
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">Overall Total Monthly Spending Limit</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={handleOpenModal}>
                  Edit Budget
                </Button>
              </div>

              {/* Stat Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-card)]">
                  <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1">Monthly Limit</p>
                  <p className="text-xl font-bold text-[var(--text)]">{formatCurrency(b.limit, currency)}</p>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-card)]">
                  <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1">Total Spent</p>
                  <p className="text-xl font-bold text-[var(--text)]">{formatCurrency(b.totalSpent, currency)}</p>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-card)]">
                  <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1">Remaining</p>
                  <p className={`text-xl font-bold ${b.isExceeded ? 'text-red-400' : 'text-emerald-400'}`}>
                    {formatCurrency(Math.abs(b.remaining), currency)} {b.isExceeded && '(Over)'}
                  </p>
                </div>
              </div>

              {/* Progress Bar & Warning */}
              <div className="space-y-2">
                <ProgressBar value={b.totalSpent} max={b.limit} showLabel />
                {b.isExceeded && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-xs text-red-400 font-semibold">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>Warning: You have exceeded your total monthly budget by {formatCurrency(Math.abs(b.remaining), currency)}!</span>
                  </div>
                )}
                {b.isNearLimit && !b.isExceeded && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2 text-xs text-amber-400 font-semibold">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>Nearing Limit: You have used {b.percentUsed}% of your overall monthly budget.</span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Category Breakdown of Spending in this month */}
            {b.categoryBreakdown?.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 space-y-4">
                <h3 className="text-sm font-bold text-[var(--text)]">Category Spending Breakdown</h3>
                <div className="space-y-3">
                  {b.categoryBreakdown.map((item) => {
                    const cfg = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.other
                    const IconComp = cfg.icon
                    const catPercent = Math.min(100, Math.round((item.spent / b.limit) * 100))
                    return (
                      <div key={item.category} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: cfg.bg, color: cfg.color }}>
                              {IconComp && <IconComp className="w-3.5 h-3.5" />}
                            </div>
                            <span className="font-semibold text-[var(--text)]">{cfg.label}</span>
                          </div>
                          <span className="font-semibold text-[var(--text-muted)]">
                            {formatCurrency(item.spent, currency)} ({catPercent}% of budget)
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[var(--border)] overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${catPercent}%`, backgroundColor: cfg.color }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); reset({ month, year, limit: '' }) }} title="Set Total Monthly Budget">
        <form onSubmit={handleSubmit((d) => create({
          limit: Number(d.limit),
          month: Number(d.month || month),
          year: Number(d.year || year),
        }))} className="space-y-4">
          <Input
            label="Total Monthly Limit"
            type="number"
            step="0.01"
            placeholder="e.g. 50000"
            defaultValue={hasBudget ? b.limit : ''}
            error={errors.limit?.message}
            {...register('limit', { required: 'Limit is required', min: { value: 1, message: 'Must be > 0' } })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Month" defaultValue={month} {...register('month')}>
              {months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </Select>
            <Select label="Year" defaultValue={year} {...register('year')}>
              {[2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
            </Select>
          </div>
          <Button type="submit" loading={creating} className="w-full justify-center">Save Monthly Budget</Button>
        </form>
      </Modal>
    </AppLayout>
  )
}
