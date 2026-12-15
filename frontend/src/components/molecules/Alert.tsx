import type { ReactNode } from 'react'
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline'

type Kind = 'error' | 'success' | 'warning' | 'info'

const STYLES = {
  error: { box: 'border-error/40 bg-error-container text-on-error-container', Icon: ExclamationCircleIcon },
  success: { box: 'border-success/40 bg-success-container text-on-success-container', Icon: CheckCircleIcon },
  warning: { box: 'border-warning/40 bg-warning-container text-on-warning-container', Icon: ExclamationTriangleIcon },
  info: { box: 'border-outline bg-surface-container text-on-surface-container', Icon: InformationCircleIcon },
}

// Message box for errors, confirmations and notices
export function Alert({ kind = 'info', children }: { kind?: Kind; children: ReactNode }) {
  const { box, Icon } = STYLES[kind]
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-md border px-4 py-3 text-body-md ${box}`}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
