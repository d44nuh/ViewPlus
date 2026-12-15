import type { ReactNode } from 'react'

// Round on/off button (day filter of the billboard)
export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-8 shrink-0 items-center rounded-full border px-3.5 text-label-md transition-colors ${
        active
          ? 'border-primary bg-primary text-on-primary hover:bg-primary-hover'
          : 'border-outline bg-surface-container text-on-surface-container hover:bg-surface-container-high'
      }`}
    >
      {children}
    </button>
  )
}
