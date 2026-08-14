import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, CreditCard, Target, PiggyBank, Sparkles, Settings, LogOut,
  ChevronLeft, Wallet, X
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { useUIStore } from '../../stores/uiStore'
import { authAPI } from '../../api'
import { getInitials } from '../../utils/helpers'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/expenses', icon: CreditCard, label: 'Expenses' },
  { to: '/budgets', icon: Target, label: 'Budgets' },
  { to: '/goals', icon: PiggyBank, label: 'Goals' },
  { to: '/ai', icon: Sparkles, label: 'AI Assistant' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar({ mobile = false, onClose }) {
  const { user, logout } = useAuthStore()
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await authAPI.logout()
    } catch {}
    logout()
    navigate('/login')
    toast.success('Logged out successfully')
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between p-5 pb-4">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
          >
            <Wallet className="w-4 h-4" />
          </div>
          {(sidebarOpen || mobile) && (
            <span className="font-bold text-[var(--text)] text-base tracking-tight">SmartSpend</span>
          )}
        </div>
        {!mobile && sidebarOpen && (
          <button
            onClick={toggleSidebar}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
        {mobile && (
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)]">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={mobile ? onClose : undefined}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            {(sidebarOpen || mobile) && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="p-3 border-t border-[var(--border)]">
        {(sidebarOpen || mobile) ? (
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--surface-hover)] transition-all">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 flex-shrink-0"
            >
              {getInitials(user?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--text)] truncate">{user?.name}</p>
              <p className="text-xs text-[var(--text-muted)] truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-red-400 hover:bg-red-400/10 transition-all"
              title="Log out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="nav-item w-full justify-center hover:text-red-400 hover:bg-red-400/10"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  )

  if (mobile) {
    return (
      <div
        className="h-full w-64 glass border-r border-[var(--border)]"
        style={{ background: 'var(--surface)' }}
      >
        {sidebarContent}
      </div>
    )
  }

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 220 : 68 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="fixed left-0 top-0 bottom-0 z-40 flex-shrink-0 overflow-hidden"
      style={{
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
      }}
    >
      {sidebarContent}
    </motion.aside>
  )
}
