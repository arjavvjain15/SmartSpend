import { motion } from 'framer-motion'

export default function Card({ children, className = '', hover = true, onClick, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClick}
      className={`glass-card ${hover ? '' : 'hover:border-[var(--border)]'} ${onClick ? 'cursor-pointer' : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function StatCard({ title, value, subtitle, icon: Icon, trend, color = '#10b981', className = '' }) {
  return (
    <Card className={`stat-card ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-medium"
          style={{ background: `${color}18`, border: `1px solid ${color}30`, color: color }}
        >
          {typeof Icon === 'function' || (typeof Icon === 'object' && Icon !== null) ? (
            <Icon className="w-5 h-5" />
          ) : (
            Icon
          )}
        </div>
        {trend !== undefined && (
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-lg ${
              trend >= 0 ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'
            }`}
          >
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}%
          </span>
        )}
      </div>
      <p className="text-[var(--text-muted)] text-xs font-medium uppercase tracking-wider mb-1">{title}</p>
      <p className="text-2xl font-bold text-[var(--text)] mb-1">{value}</p>
      {subtitle && <p className="text-[var(--text-muted)] text-xs">{subtitle}</p>}
    </Card>
  )
}
