import { motion } from 'framer-motion'
import { useUIStore } from '../../stores/uiStore'
import Sidebar from './Sidebar'
import Header from './Header'

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

export default function AppLayout({ children, title = 'SmartSpend' }) {
  const { sidebarOpen } = useUIStore()

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Sidebar */}
      <div className="hidden lg:block flex-shrink-0" style={{ width: sidebarOpen ? 220 : 68 }}>
        <Sidebar />
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="p-4 lg:p-6 max-w-screen-2xl mx-auto"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}
