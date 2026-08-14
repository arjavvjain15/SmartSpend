import { useState } from 'react'
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { Plus, Search, Filter, Download, Trash2, Edit2, X, ChevronLeft, ChevronRight, RefreshCw, Receipt, Repeat } from 'lucide-react'
import { expenseAPI } from '../../api'
import { useUIStore } from '../../stores/uiStore'
import { formatCurrency, formatDate, CATEGORY_CONFIG, CATEGORY_LIST } from '../../utils/helpers'
import AppLayout from '../../components/layout/AppLayout'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Input, { Select, Textarea } from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import { TableRowSkeleton } from '../../components/ui/Skeleton'
import toast from 'react-hot-toast'

function ExpenseForm({ defaultValues, onSubmit, loading }) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues })
  const isRecurring = watch('isRecurring')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Title" placeholder="e.g. Netflix subscription" error={errors.title?.message}
        {...register('title', { required: 'Title is required' })} />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Amount" type="number" step="0.01" placeholder="0.00" error={errors.amount?.message}
          {...register('amount', { required: 'Amount is required', min: { value: 0.01, message: 'Must be > 0' } })} />
        <Input label="Date" type="date" error={errors.date?.message}
          defaultValue={defaultValues?.date ? defaultValues.date.split('T')[0] : new Date().toISOString().split('T')[0]}
          {...register('date', { required: 'Date is required' })} />
      </div>
      <Select label="Category" error={errors.category?.message}
        {...register('category', { required: 'Category required' })}>
        <option value="">Select category</option>
        {CATEGORY_LIST.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
      </Select>
      <Textarea label="Note (optional)" placeholder="Add a note..." rows={2} {...register('note')} />
      <div className="flex items-center gap-3">
        <input type="checkbox" id="isRecurring" {...register('isRecurring')} className="rounded" />
        <label htmlFor="isRecurring" className="text-sm text-[var(--text-secondary)]">Recurring expense</label>
      </div>
      {isRecurring && (
        <Select label="Interval" {...register('recurringInterval')}>
          <option value="monthly">Monthly</option>
          <option value="weekly">Weekly</option>
          <option value="daily">Daily</option>
          <option value="yearly">Yearly</option>
        </Select>
      )}
      <Button type="submit" loading={loading} className="w-full justify-center">
        {defaultValues?._id ? 'Update Expense' : 'Add Expense'}
      </Button>
    </form>
  )
}

export default function ExpensesPage() {
  const { currency } = useUIStore()
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [order, setOrder] = useState('desc')
  const [selected, setSelected] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editExpense, setEditExpense] = useState(null)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['expenses', page, search, category, sortBy, order],
    queryFn: () => expenseAPI.getAll({ page, limit: 10, search, category, sortBy, order }).then((r) => r.data),
    placeholderData: keepPreviousData,
  })

  const { mutate: createMut, isPending: creating } = useMutation({
    mutationFn: (d) => expenseAPI.create(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['expenses'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); setModalOpen(false); toast.success('Expense added!') },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  })

  const { mutate: updateMut, isPending: updating } = useMutation({
    mutationFn: ({ id, data }) => expenseAPI.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['expenses'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); setEditExpense(null); toast.success('Expense updated!') },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  })

  const { mutate: deleteMut } = useMutation({
    mutationFn: (id) => expenseAPI.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['expenses'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); toast.success('Deleted') },
  })

  const { mutate: bulkDeleteMut, isPending: bulkDeleting } = useMutation({
    mutationFn: (ids) => expenseAPI.bulkDelete(ids),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['expenses'] }); setSelected([]); toast.success(`${selected.length} expenses deleted`) },
  })

  const handleExport = async () => {
    try {
      const res = await expenseAPI.exportCSV({ category })
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a'); a.href = url; a.download = 'expenses.csv'; a.click()
      URL.revokeObjectURL(url)
      toast.success('CSV downloaded!')
    } catch { toast.error('Export failed') }
  }

  const expenses = data?.data || []
  const meta = data?.meta || {}

  const toggleSelect = (id) => setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id])
  const toggleAll = () => setSelected(selected.length === expenses.length ? [] : expenses.map((e) => e._id))

  return (
    <AppLayout title="Expenses">
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              className="input-field pl-10 h-10"
              placeholder="Search expenses..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            />
          </div>
          <Select className="w-40 h-10" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1) }}>
            <option value="">All categories</option>
            {CATEGORY_LIST.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </Select>
          <Select className="w-36 h-10" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date">Sort: Date</option>
            <option value="amount">Sort: Amount</option>
            <option value="title">Sort: Title</option>
          </Select>
          <button
            onClick={() => setOrder((o) => o === 'desc' ? 'asc' : 'desc')}
            className="btn-ghost h-10 px-3"
            title="Toggle order"
          >
            <RefreshCw className="w-4 h-4" /> {order === 'desc' ? '↓' : '↑'}
          </button>

          <div className="ml-auto flex items-center gap-2">
            {selected.length > 0 && (
              <Button variant="danger" loading={bulkDeleting} onClick={() => bulkDeleteMut(selected)}>
                <Trash2 className="w-4 h-4" /> Delete {selected.length}
              </Button>
            )}
            <Button variant="ghost" onClick={handleExport}>
              <Download className="w-4 h-4" /> Export
            </Button>
            <Button onClick={() => { setEditExpense(null); setModalOpen(true) }}>
              <Plus className="w-4 h-4" /> Add Expense
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="px-4 py-3 text-left">
                    <input type="checkbox" checked={selected.length === expenses.length && expenses.length > 0} onChange={toggleAll} className="rounded" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => <TableRowSkeleton key={i} cols={6} />)
                ) : isError ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center">
                      <div className="space-y-3">
                        <Receipt className="w-8 h-8 text-amber-400 mx-auto" />
                        <p className="text-sm font-semibold text-[var(--text)]">Failed to load expenses</p>
                        <p className="text-xs text-[var(--text-muted)]">Could not retrieve your expense records.</p>
                        <Button size="sm" onClick={() => refetch()}>Try Again</Button>
                      </div>
                    </td>
                  </tr>
                ) : expenses.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState icon={Receipt} title="No expenses found" description="Add your first expense to get started." action={
                        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Add Expense</Button>
                      } />
                    </td>
                  </tr>
                ) : (
                  expenses.map((e) => {
                    const cfg = CATEGORY_CONFIG[e.category] || CATEGORY_CONFIG.other
                    return (
                      <motion.tr
                        key={e._id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="border-b border-[var(--border)] hover:bg-[var(--surface-hover)] transition-colors"
                      >
                        <td className="px-4 py-3">
                          <input type="checkbox" checked={selected.includes(e._id)} onChange={() => toggleSelect(e._id)} className="rounded" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-[var(--text)]">{e.title}</span>
                            {e.isRecurring && <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-[var(--primary-dim)] text-[var(--primary)] font-medium"><Repeat className="w-3 h-3" /> Auto</span>}
                          </div>
                          {e.note && <p className="text-xs text-[var(--text-muted)] truncate max-w-xs">{e.note}</p>}
                        </td>
                        <td className="px-4 py-3"><Badge category={e.category} /></td>
                        <td className="px-4 py-3 font-semibold text-[var(--text)]">{formatCurrency(e.amount, currency)}</td>
                        <td className="px-4 py-3 text-[var(--text-muted)]">{formatDate(e.date)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => setEditExpense(e)} className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary-dim)] transition-all">
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => { if (confirm('Delete this expense?')) deleteMut(e._id) }} className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-red-400 hover:bg-red-400/10 transition-all">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--border)]">
              <p className="text-xs text-[var(--text-muted)]">
                {(page - 1) * 10 + 1}–{Math.min(page * 10, meta.total)} of {meta.total}
              </p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => p - 1)} disabled={page === 1} className="btn-ghost px-2 py-1 disabled:opacity-40">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs text-[var(--text-muted)]">{page} / {meta.totalPages}</span>
                <button onClick={() => setPage((p) => p + 1)} disabled={page === meta.totalPages} className="btn-ghost px-2 py-1 disabled:opacity-40">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Expense">
        <ExpenseForm loading={creating} onSubmit={(d) => createMut({ ...d, amount: parseFloat(d.amount) })} />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editExpense} onClose={() => setEditExpense(null)} title="Edit Expense">
        {editExpense && (
          <ExpenseForm
            defaultValues={editExpense}
            loading={updating}
            onSubmit={(d) => updateMut({ id: editExpense._id, data: { ...d, amount: parseFloat(d.amount) } })}
          />
        )}
      </Modal>
    </AppLayout>
  )
}
