import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { User, Lock, Globe, Palette, Trash2, Save, AlertTriangle } from 'lucide-react'
import { settingsAPI } from '../../api'
import { useAuthStore } from '../../stores/authStore'
import { useUIStore } from '../../stores/uiStore'
import AppLayout from '../../components/layout/AppLayout'
import Button from '../../components/ui/Button'
import Input, { Select } from '../../components/ui/Input'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

function SectionCard({ title, icon: Icon, children }) {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-2.5 mb-5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--primary-dim)', border: '1px solid var(--border)' }}>
          <Icon className="w-4 h-4 text-[var(--primary)]" />
        </div>
        <h2 className="text-sm font-semibold text-[var(--text)]">{title}</h2>
      </div>
      {children}
    </div>
  )
}

export default function SettingsPage() {
  const { user, setUser, logout } = useAuthStore()
  const { theme, setTheme, currency, setCurrency } = useUIStore()
  const navigate = useNavigate()
  const [deleteConfirm, setDeleteConfirm] = useState('')

  const profileForm = useForm({ defaultValues: { name: user?.name, currency: user?.currency, monthlyBudget: user?.monthlyBudget } })
  const passwordForm = useForm()

  const { mutate: updateProfile, isPending: savingProfile } = useMutation({
    mutationFn: (d) => settingsAPI.updateProfile(d),
    onSuccess: (res) => {
      const updated = res.data.data.user
      setUser(updated)
      setCurrency(updated.currency)
      toast.success('Profile updated!')
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  })

  const { mutate: changePassword, isPending: changingPw } = useMutation({
    mutationFn: (d) => settingsAPI.changePassword(d),
    onSuccess: () => { passwordForm.reset(); toast.success('Password changed! Please log in again.'); setTimeout(() => { logout(); navigate('/login') }, 1500) },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  })

  const { mutate: deleteAccount, isPending: deleting } = useMutation({
    mutationFn: () => settingsAPI.deleteAccount(),
    onSuccess: () => { logout(); navigate('/login'); toast.success('Account deleted') },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  })

  return (
    <AppLayout title="Settings">
      <div className="max-w-2xl space-y-4">
        {/* Profile */}
        <SectionCard title="Profile" icon={User}>
          <form onSubmit={profileForm.handleSubmit((d) => updateProfile(d))} className="space-y-4">
            <Input label="Full Name" {...profileForm.register('name', { required: true })}
              error={profileForm.formState.errors.name?.message} />
            <div className="grid grid-cols-2 gap-3">
              <Select label="Currency" {...profileForm.register('currency')}>
                <option value="INR">₹ INR — Indian Rupee</option>
                <option value="USD">$ USD — US Dollar</option>
                <option value="EUR">€ EUR — Euro</option>
                <option value="GBP">£ GBP — British Pound</option>
              </Select>
              <Input label="Monthly Budget Cap" type="number" placeholder="0"
                {...profileForm.register('monthlyBudget', { min: 0 })} />
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={savingProfile}>
                <Save className="w-4 h-4" /> Save Changes
              </Button>
            </div>
          </form>
        </SectionCard>

        {/* Theme */}
        <SectionCard title="Appearance" icon={Palette}>
          <div className="flex gap-3">
            {['dark', 'light'].map((t) => (
              <button key={t} onClick={() => setTheme(t)}
                className={`flex-1 p-3 rounded-xl border transition-all text-sm font-medium ${
                  theme === t
                    ? 'border-[var(--primary)] text-[var(--primary)] bg-[var(--primary-dim)]'
                    : 'border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {t === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'}
              </button>
            ))}
          </div>
        </SectionCard>

        {/* Password */}
        <SectionCard title="Change Password" icon={Lock}>
          <form onSubmit={passwordForm.handleSubmit((d) => changePassword(d))} className="space-y-4">
            <Input label="Current Password" type="password" {...passwordForm.register('currentPassword', { required: true })}
              error={passwordForm.formState.errors.currentPassword?.message} />
            <Input label="New Password" type="password" {...passwordForm.register('newPassword', {
              required: true,
              minLength: { value: 8, message: 'Min 8 characters' },
              pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: 'Must include uppercase, lowercase, number' },
            })} error={passwordForm.formState.errors.newPassword?.message} />
            <div className="flex justify-end">
              <Button type="submit" loading={changingPw}>
                <Lock className="w-4 h-4" /> Change Password
              </Button>
            </div>
          </form>
        </SectionCard>

        {/* Danger Zone */}
        <SectionCard title="Danger Zone" icon={AlertTriangle}>
          <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 space-y-4">
            <div>
              <p className="text-sm font-semibold text-red-400 mb-1">Delete Account</p>
              <p className="text-xs text-[var(--text-muted)]">
                This permanently deletes your account and all data including expenses, budgets, and goals. This action cannot be undone.
              </p>
            </div>
            <Input
              placeholder='Type "DELETE" to confirm'
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
            />
            <Button
              variant="danger"
              loading={deleting}
              disabled={deleteConfirm !== 'DELETE'}
              onClick={() => deleteAccount()}
            >
              <Trash2 className="w-4 h-4" /> Delete My Account
            </Button>
          </div>
        </SectionCard>
      </div>
    </AppLayout>
  )
}
