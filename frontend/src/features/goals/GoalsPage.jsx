import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { Plus, Target, Trash2, Check, Gift, CalendarDays, Trophy } from 'lucide-react'
import { goalAPI } from '../../api'
import { useUIStore } from '../../stores/uiStore'
import { formatCurrency, formatDate } from '../../utils/helpers'
import AppLayout from '../../components/layout/AppLayout'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Input, { Textarea } from '../../components/ui/Input'
import EmptyState from '../../components/ui/EmptyState'
import { CardSkeleton } from '../../components/ui/Skeleton'
import toast from 'react-hot-toast'

function CircularProgress({ percent, color, size = 88 }) {
  const r = 36
  const circ = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox="0 0 88 88">
      <circle cx={44} cy={44} r={r} fill="none" stroke="var(--border)" strokeWidth="6" />
      <motion.circle
        cx={44} cy={44} r={r} fill="none"
        stroke={color} strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ * (1 - percent / 100) }}
        transition={{ duration: 1, ease: 'easeOut' }}
        style={{ transformOrigin: 'center', transform: 'rotate(-90deg)' }}
      />
      <text x={44} y={48} textAnchor="middle" fontSize={14} fontWeight={700} fill={color}>{percent}%</text>
    </svg>
  )
}

export default function GoalsPage() {
  const { currency } = useUIStore()
  const qc = useQueryClient()
  const [createOpen, setCreateOpen] = useState(false)
  const [contributeGoal, setContributeGoal] = useState(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const { register: regContrib, handleSubmit: submitContrib, reset: resetContrib } = useForm()

  const { data: goalsData, isLoading, isError, refetch } = useQuery({
    queryKey: ['goals'],
    queryFn: () => goalAPI.getAll().then((r) => r.data.data),
  })

  const goals = Array.isArray(goalsData) ? goalsData : []

  const { mutate: create, isPending: creating } = useMutation({
    mutationFn: (d) => goalAPI.create(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }); setCreateOpen(false); reset(); toast.success('Goal created successfully') },
    onError: (e) => {
      const errs = e.response?.data?.errors
      const msg = errs ? Object.values(errs).join(', ') : (e.response?.data?.message || 'Failed to create goal')
      toast.error(msg)
    },
  })

  const { mutate: deleteGoal } = useMutation({
    mutationFn: (id) => goalAPI.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }); toast.success('Goal deleted') },
  })

  const { mutate: contribute, isPending: contributing } = useMutation({
    mutationFn: ({ id, data }) => goalAPI.addContribution(id, data),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['goals'] })
      setContributeGoal(null)
      resetContrib()
      const goal = res.data.data
      if (goal.isCompleted) toast.success('Goal completed! Congratulations!')
      else toast.success('Contribution added!')
    },
    onError: (e) => {
      const errs = e.response?.data?.errors
      const msg = errs ? Object.values(errs).join(', ') : (e.response?.data?.message || 'Failed to add contribution')
      toast.error(msg)
    },
  })

  const GOAL_COLORS = ['#10b981', '#0284c7', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4']

  return (
    <AppLayout title="Savings Goals">
      <div className="space-y-5">
        <div className="flex justify-end">
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" /> New Goal
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : isError ? (
          <div className="glass-card p-8 text-center space-y-3">
            <Target className="w-8 h-8 text-amber-400 mx-auto" />
            <p className="text-sm font-semibold text-[var(--text)]">Failed to load goals</p>
            <p className="text-xs text-[var(--text-muted)]">Could not fetch savings goals data.</p>
            <Button size="sm" onClick={() => refetch()}>Try Again</Button>
          </div>
        ) : !goals?.length ? (
          <EmptyState icon={Target} title="No savings goals yet" description="Create a goal to track your savings progress towards something meaningful."
            action={<Button onClick={() => setCreateOpen(true)}><Plus className="w-4 h-4" /> Create Goal</Button>} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((g) => {
              const percent = g.progressPercent || Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100))
              const daysLeft = Math.ceil((new Date(g.deadline) - new Date()) / (1000 * 60 * 60 * 24))
              return (
                <motion.div
                  key={g._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`glass-card p-5 ${g.isCompleted ? 'border-emerald-500/30' : ''}`}
                  style={g.isCompleted ? { boxShadow: '0 0 20px rgba(16,185,129,0.15)' } : {}}
                >
                  {g.isCompleted && (
                    <div className="flex items-center gap-1.5 mb-3 text-emerald-400">
                      <Trophy className="w-4 h-4" />
                      <span className="text-xs font-semibold">Goal Completed!</span>
                    </div>
                  )}

                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm mb-2" style={{ background: `${g.color || '#10b981'}18`, color: g.color || '#10b981', border: `1px solid ${g.color || '#10b981'}30` }}>
                        <Target className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-bold text-[var(--text)]">{g.name}</h3>
                      {g.description && <p className="text-xs text-[var(--text-muted)] mt-0.5">{g.description}</p>}
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <button
                        onClick={() => { if (confirm('Delete this goal?')) deleteGoal(g._id) }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-red-400 hover:bg-red-400/10 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mb-4">
                    <CircularProgress percent={percent} color={g.color || '#10b981'} />
                    <div className="flex-1">
                      <p className="text-xs text-[var(--text-muted)] mb-0.5">Saved</p>
                      <p className="text-lg font-bold text-[var(--text)]">{formatCurrency(g.currentAmount, currency)}</p>
                      <p className="text-xs text-[var(--text-muted)]">of {formatCurrency(g.targetAmount, currency)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-4">
                    <span className="flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" /> Due {formatDate(g.deadline)}</span>
                    <span style={{ color: daysLeft < 30 ? '#f59e0b' : 'inherit' }}>
                      {daysLeft > 0 ? `${daysLeft} days left` : 'Past due'}
                    </span>
                  </div>

                  {!g.isCompleted && (
                    <Button onClick={() => setContributeGoal(g)} className="w-full justify-center" size="sm">
                      <Plus className="w-3.5 h-3.5" /> Add Contribution
                    </Button>
                  )}
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      {/* Create Goal Modal */}
      <Modal isOpen={createOpen} onClose={() => { setCreateOpen(false); reset() }} title="New Savings Goal">
        <form onSubmit={handleSubmit((d) => create({ ...d, targetAmount: parseFloat(d.targetAmount) }))} className="space-y-4">
          <Input label="Goal Name" placeholder="e.g. Emergency Fund" error={errors.name?.message}
            {...register('name', { required: 'Name is required' })} />
          <Input label="Target Amount" type="number" step="0.01" placeholder="50000" error={errors.targetAmount?.message}
            {...register('targetAmount', { required: 'Target amount required', min: { value: 1, message: 'Must be > 0' } })} />
          <Input label="Deadline" type="date" error={errors.deadline?.message}
            {...register('deadline', { required: 'Deadline is required' })} />
          <Textarea label="Description (optional)" placeholder="What are you saving for?" rows={2} {...register('description')} />
          <div>
            <label className="input-label">Color Accent</label>
            <div className="flex gap-2.5 mt-1.5">
              {GOAL_COLORS.map((c) => (
                <button key={c} type="button" onClick={(e) => { e.currentTarget.form.elements.color.value = c }}
                  className="w-7 h-7 rounded-full border-2 border-transparent hover:scale-110 focus:border-white transition-all"
                  style={{ background: c }} />
              ))}
            </div>
            <input type="hidden" {...register('color')} defaultValue="#10b981" />
          </div>
          <Button type="submit" loading={creating} className="w-full justify-center">Create Goal</Button>
        </form>
      </Modal>

      {/* Contribute Modal */}
      <Modal isOpen={!!contributeGoal} onClose={() => { setContributeGoal(null); resetContrib() }}
        title={`Add to "${contributeGoal?.name}"`}>
        {contributeGoal && (
          <form onSubmit={submitContrib((d) => contribute({ id: contributeGoal._id, data: { ...d, amount: parseFloat(d.amount) } }))} className="space-y-4">
            <div className="p-3 rounded-xl bg-[var(--primary-dim)] border border-[var(--primary-glow)]">
              <p className="text-xs text-[var(--text-muted)] mb-0.5">Progress so far</p>
              <p className="text-sm font-bold text-[var(--primary)]">
                {formatCurrency(contributeGoal.currentAmount, currency)} / {formatCurrency(contributeGoal.targetAmount, currency)}
              </p>
            </div>
            <Input label="Amount" type="number" step="0.01" placeholder="1000" autoFocus
              {...regContrib('amount', { required: 'Amount is required', min: { value: 0.01, message: 'Must be > 0' } })} />
            <Input label="Note (optional)" placeholder="Savings from this week" {...regContrib('note')} />
            <Button type="submit" loading={contributing} className="w-full justify-center">Add Contribution</Button>
          </form>
        )}
      </Modal>
    </AppLayout>
  )
}
