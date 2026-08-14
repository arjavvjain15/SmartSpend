import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react'
import { authAPI } from '../../api'
import { useAuthStore } from '../../stores/authStore'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import toast from 'react-hot-toast'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [done, setDone] = useState(false)
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()

  const onSubmit = async ({ password }) => {
    if (!token) { toast.error('Invalid reset link'); return }
    setLoading(true)
    try {
      const res = await authAPI.resetPassword(token, password)
      const { user, accessToken } = res.data.data
      setAuth(user, accessToken)
      setDone(true)
      setTimeout(() => navigate('/dashboard'), 2000)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. Link may have expired.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        {done ? (
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-400" />
            </div>
            <h1 className="text-xl font-bold text-[var(--text)] mb-2">Password reset!</h1>
            <p className="text-sm text-[var(--text-muted)]">Redirecting to dashboard...</p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-[var(--text)] mb-2">Set new password</h1>
            <p className="text-sm text-[var(--text-muted)] mb-8">Enter your new password below.</p>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input label="New Password" type={showPw ? 'text' : 'password'} placeholder="Min 8 characters"
                icon={Lock}
                error={errors.password?.message}
                rightElement={
                  <button type="button" onClick={() => setShowPw(!showPw)} className="text-[var(--text-muted)]">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                {...register('password', {
                  required: 'Password required',
                  minLength: { value: 8, message: 'Min 8 characters' },
                  pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: 'Must include upper, lower, number' },
                })}
              />
              <Button type="submit" loading={loading} className="w-full justify-center">Reset Password</Button>
            </form>
            <p className="mt-4 text-center text-xs text-[var(--text-muted)]">
              <Link to="/login" className="text-[var(--primary)] hover:underline">Back to login</Link>
            </p>
          </>
        )}
      </motion.div>
    </div>
  )
}
