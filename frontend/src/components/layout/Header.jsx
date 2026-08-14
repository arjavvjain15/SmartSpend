import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, Sun, Moon, Bell, Search } from 'lucide-react'
import { useUIStore } from '../../stores/uiStore'
import { useAuthStore } from '../../stores/authStore'
import { getInitials } from '../../utils/helpers'
import Sidebar from './Sidebar'

export default function Header({ title }) {
  const { theme, toggleTheme, sidebarOpen, setSidebarOpen } = useUIStore()
  const { user } = useAuthStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <>
      <header
        className="sticky top-0 z-30 flex items-center gap-4 px-4 lg:px-6 h-14"
        style={{
          background: 'rgba(18, 20, 29, 0.85)',
          borderBottom: '1px solid var(--border)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
      >
        {/* Mobile menu */}
        <button
          className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-hover)] transition-all"
          onClick={() => setMobileMenuOpen(true)}
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Desktop sidebar toggle */}
        {!sidebarOpen && (
          <button
            className="hidden lg:flex w-8 h-8 rounded-lg items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-hover)] transition-all"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        {/* Title */}
        <h1 className="text-sm font-semibold text-[var(--text)] flex-1">{title}</h1>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-all"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20"
          >
            {getInitials(user?.name)}
          </div>
        </div>
      </header>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 30, stiffness: 400 }}
              className="absolute left-0 top-0 bottom-0"
            >
              <Sidebar mobile onClose={() => setMobileMenuOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
