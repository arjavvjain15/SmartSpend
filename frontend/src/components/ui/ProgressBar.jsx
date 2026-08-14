import { motion } from 'framer-motion'

export default function ProgressBar({ value = 0, max = 100, color, className = '', animated = true, showLabel = false }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  const isNearLimit = percent >= 80 && percent < 100
  const isExceeded = percent >= 100

  const barColor = color
    ? color
    : isExceeded
    ? '#ef4444'
    : isNearLimit
    ? '#f59e0b'
    : '#6366f1'

  return (
    <div className={`space-y-1 ${className}`}>
      {showLabel && (
        <div className="flex justify-between text-xs text-[var(--text-muted)]">
          <span>{percent}% used</span>
          <span style={{ color: barColor }}>{isExceeded ? 'Exceeded!' : isNearLimit ? 'Near limit' : 'On track'}</span>
        </div>
      )}
      <div className="progress-bar">
        <motion.div
          className="progress-fill"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: animated ? 0.7 : 0, ease: 'easeOut' }}
          style={{
            background: isExceeded
              ? 'linear-gradient(90deg, #ef4444, #dc2626)'
              : isNearLimit
              ? 'linear-gradient(90deg, #f59e0b, #d97706)'
              : `linear-gradient(90deg, ${barColor}, ${barColor}aa)`,
          }}
        />
      </div>
    </div>
  )
}
