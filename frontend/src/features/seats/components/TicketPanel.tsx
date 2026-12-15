import type { ReactNode } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { formatMoney } from '../../../utils/format'

type TicketPanelProps = {
  seats: string[]
  price: number
  available: number
  maxSeats: number
  busy?: boolean
  onRemove: (label: string) => void
  // Extra content under the seats (US-04 countdown) and at the bottom (US-05 button)
  children?: ReactNode
  footer?: ReactNode
}

// US-03: chosen seats and total. Bottom sheet on phones, side panel on desktop.
export function TicketPanel({
  seats,
  price,
  available,
  maxSeats,
  busy = false,
  onRemove,
  children,
  footer,
}: TicketPanelProps) {
  return (
    <aside className="fixed inset-x-0 bottom-0 z-20 flex flex-col gap-4 border-t border-outline-variant bg-surface p-4 shadow-2xl sm:p-6 lg:static lg:col-span-4 lg:rounded-md lg:border">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-headline text-headline-sm">Your tickets</h2>
        <span className="rounded-full bg-secondary-container px-2.5 py-1 text-label-sm text-secondary">
          Maximum {maxSeats} seats per purchase
        </span>
      </div>

      {seats.length === 0 ? (
        <p className="text-body-md text-on-surface-muted">Tap an available seat to choose it.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {seats.map((label) => (
            <span
              key={label}
              className="inline-flex items-center gap-1 rounded-full border border-outline bg-surface-container py-1 pl-3 pr-1 font-mono text-label-md"
            >
              {label}
              <button
                type="button"
                className="rounded-full p-1 text-on-surface-muted hover:bg-surface-container-high hover:text-on-surface"
                aria-label={`Remove ${label}`}
                disabled={busy}
                onClick={() => onRemove(label)}
              >
                <XMarkIcon className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
      {children}

      <div className="flex flex-col gap-2 border-t border-outline-variant pt-3 text-body-md">
        <div className="flex items-center justify-between text-on-surface-muted">
          <span>
            Tickets (<span className="tabular-nums">{seats.length}</span> ×{' '}
            <span className="font-mono tabular-nums">{formatMoney(price)}</span>)
          </span>
          <span className="font-mono tabular-nums text-on-surface">{formatMoney(price * seats.length)} MXN</span>
        </div>
        <div className="flex items-center justify-between text-body-sm text-on-surface-muted">
          <span>Available in the auditorium</span>
          <span className="tabular-nums">{available}</span>
        </div>
      </div>
      {footer}
    </aside>
  )
}
