import type { ReactNode } from 'react'

export type Tone = 'success' | 'warning' | 'error' | 'gold' | 'neutral'

const TONES: Record<Tone, string> = {
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
  error: 'bg-error-container text-on-error-container',
  gold: 'bg-secondary text-on-secondary',
  neutral: 'border border-outline bg-surface-container text-on-surface',
}

// Small colored label (status, rating) of the Stitch design
export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-sm px-2.5 py-1 text-label-md ${TONES[tone]}`}>{children}</span>
  )
}
