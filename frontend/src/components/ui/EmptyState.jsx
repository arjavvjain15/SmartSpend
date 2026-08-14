import { motion } from 'framer-motion'
import { Inbox } from 'lucide-react'

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center text-emerald-400 mb-4 bg-emerald-500/10 border border-emerald-500/20"
      >
        {Icon ? (
          typeof Icon === 'function' ? <Icon className="w-7 h-7" /> : Icon
        ) : (
          <Inbox className="w-7 h-7" />
        )}
      </div>
      <h3 className="text-base font-semibold text-[var(--text)] mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--text-muted)] max-w-xs mb-6">{description}</p>
      )}
      {action}
    </motion.div>
  )
}
