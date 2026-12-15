import type { ReactNode } from 'react'

// Label + field, with an optional hint under it
export function FormField({
  id,
  label,
  hint,
  children,
}: {
  id: string
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-label-md text-on-surface">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-body-sm text-on-surface-muted">{hint}</p>}
    </div>
  )
}
