import { CheckCircleIcon, QrCodeIcon, XCircleIcon } from '@heroicons/react/24/outline'
import type { Ticket } from '../types'

// US-06: result of the entrance check (allowed, denied or still empty)
export function ValidationResultCard({ ticket, error }: { ticket: Ticket | null; error: string | null }) {
  if (error) {
    return (
      <div
        role="alert"
        className="flex items-center gap-4 rounded-md border border-error/50 bg-error-container p-6 text-on-error-container"
      >
        <XCircleIcon className="h-10 w-10 shrink-0 text-error" />
        <div>
          <p className="font-headline text-headline-sm">Entry denied</p>
          <p className="text-body-md">{error}</p>
        </div>
      </div>
    )
  }
  if (ticket) {
    return (
      <div role="status" className="flex flex-col gap-4 rounded-md border border-success/50 bg-surface p-6">
        <div className="flex items-center gap-4">
          <CheckCircleIcon className="h-10 w-10 shrink-0 text-success" />
          <p className="font-headline text-headline-md text-on-success-container">Entry allowed</p>
        </div>
        <dl className="flex flex-col gap-2 border-t border-outline-variant pt-4 text-body-md">
          <div className="flex justify-between gap-4">
            <dt className="text-on-surface-muted">Movie</dt>
            <dd className="text-right font-semibold">{ticket.movieTitle}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-on-surface-muted">Auditorium and time</dt>
            <dd className="text-right">
              {ticket.auditorium}, <span className="font-mono">{ticket.showtime}</span>
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-on-surface-muted">Seats</dt>
            <dd className="font-mono text-secondary">{ticket.seats.join(', ')}</dd>
          </div>
        </dl>
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center gap-3 rounded-md border border-outline-variant bg-surface px-6 py-12 text-center text-on-surface-muted">
      <QrCodeIcon className="h-10 w-10" />
      <p className="text-body-md">The result will appear here.</p>
    </div>
  )
}
