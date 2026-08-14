import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User, Wallet } from 'lucide-react'
import { authAPI } from '../../api'
import { useAuthStore } from '../../stores/authStore'
import { useUIStore } from '../../stores/uiStore'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const { setCurrency } = useUIStore()

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const res = await authAPI.register({ name: data.name, email: data.email, password: data.password })
      const { user, accessToken } = res.data.data
      setAuth(user, accessToken)
      setCurrency(user.currency)
      toast.success(`Welcome to SmartSpend, ${user.name}!`)
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-2/5 p-12" style={{ background: 'var(--surface)' }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Wallet className="w-4 h-4" />
          </div>
          <span className="font-bold text-[var(--text)]">SmartSpend</span>
        </div>
        <div>
          <blockquote className="text-xl font-medium text-[var(--text)] mb-4 leading-relaxed">
            "SmartSpend transformed how I manage money. The financial insights are remarkably clear and actionable."
          </blockquote>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm">AR</div>
            <div>
              <p className="text-sm font-semibold text-[var(--text)]">Arjav Raina</p>
              <p className="text-xs text-[var(--text-muted)]">Software Engineer</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[['10k+', 'Users'], ['₹50M+', 'Tracked'], ['98%', 'Satisfaction']].map(([val, label]) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-bold gradient-text">{val}</p>
              <p className="text-xs text-[var(--text-muted)]">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-[var(--text)] mb-2">Create account</h1>
            <p className="text-sm text-[var(--text-muted)]">Start managing your finances intelligently.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="John Doe"
              icon={User}
              error={errors.name?.message}
              {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Name too short' } })}
            />
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              icon={Mail}
              error={errors.email?.message}
              {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
            />
            <Input
              label="Password"
              type={showPw ? 'text' : 'password'}
              placeholder="Min 8 characters"
              icon={Lock}
              error={errors.password?.message}
              rightElement={
                <button type="button" onClick={() => setShowPw(!showPw)} className="text-[var(--text-muted)]">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Min 8 characters' },
                pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: 'Must include uppercase, lowercase, number' },
              })}
            />

            <Button type="submit" loading={loading} className="w-full justify-center mt-2">
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            Already have an account?{' '}
            <Link to="/login" className="text-[var(--primary)] hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
