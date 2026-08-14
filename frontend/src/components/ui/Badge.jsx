import { CATEGORY_CONFIG } from '../../utils/helpers'

export default function Badge({ category, children, className = '' }) {
  if (category) {
    const cfg = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.other
    const IconComponent = cfg.icon
    return (
      <span
        className={`badge ${className}`}
        style={{ background: cfg.bg, color: cfg.color }}
      >
        {IconComponent && <IconComponent className="w-3.5 h-3.5" />}
        <span>{cfg.label}</span>
      </span>
    )
  }
  return <span className={`badge ${className}`}>{children}</span>
}
