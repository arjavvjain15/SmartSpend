import { forwardRef } from 'react'

const Input = forwardRef(function Input(
  { label, error, hint, className = '', icon: Icon, rightElement, ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && <label className="input-label">{label}</label>}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          ref={ref}
          className={`input-field ${Icon ? 'pl-10' : ''} ${rightElement ? 'pr-12' : ''} ${
            error ? 'border-red-500/50 focus:border-red-500' : ''
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-xs text-[var(--text-muted)]">{hint}</p>}
    </div>
  )
})

export default Input

export const Select = forwardRef(function Select(
  { label, error, className = '', children, ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && <label className="input-label">{label}</label>}
      <select
        ref={ref}
        className={`input-field appearance-none cursor-pointer ${
          error ? 'border-red-500/50' : ''
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  )
})

export const Textarea = forwardRef(function Textarea(
  { label, error, className = '', ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && <label className="input-label">{label}</label>}
      <textarea
        ref={ref}
        className={`input-field resize-none ${error ? 'border-red-500/50' : ''} ${className}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  )
})
