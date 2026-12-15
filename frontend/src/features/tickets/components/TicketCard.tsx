import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../../components/atoms/Badge'
import { formatShortDay } from '../../../utils/format'
import type { Ticket } from '../types'

function Detail({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-label-sm uppercase text-on-surface-muted">{label}</dt>
      <dd className={`text-body-md font-semibold tabular-nums ${className}`}>{children}</dd>
    </div>
  )
}

// US-06: digital ticket of the Stitch design: details on the left, perforated stub with the QR on the right
export function TicketCard({ ticket, link = false }: { ticket: Ticket; link?: boolean }) {
  const used = ticket.status === 'USED'

  return (
    <article className="grid w-full grid-cols-1 overflow-hidden rounded-md border border-outline-variant bg-surface shadow-2xl md:grid-cols-12">
      <div className="flex flex-col gap-4 p-6 sm:p-8 md:col-span-8">
        <div className="flex items-center justify-between gap-2 border-b border-outline-variant pb-4">
          <span className="font-headline text-headline-sm">
            <span className="text-primary">View</span>Plus • Digital ticket
          </span>
          {used ? <Badge>Used</Badge> : <Badge tone="success">Valid</Badge>}
        </div>

        <h2 className="font-headline text-headline-md">
          {link ? (
            <Link to={`/tickets/${ticket.bookingId}`} className="hover:text-secondary">
              {ticket.movieTitle}
            </Link>
          ) : (
            ticket.movieTitle
          )}
        </h2>

        <dl className="grid grid-cols-2 gap-4 border-t border-outline-variant pt-4 sm:grid-cols-4">
          <Detail label="Date">{formatShortDay(ticket.date)}</Detail>
          <Detail label="Time" className="font-mono">
            {ticket.showtime}
          </Detail>
          <Detail label="Auditorium">{ticket.auditorium}</Detail>
          <Detail label="Seats" className="font-mono text-secondary">
            {ticket.seats.join(', ')}
          </Detail>
        </dl>

        <p className="pt-1 text-body-sm text-on-surface-muted">
          Ticket number: <strong className="font-mono text-on-surface">{ticket.bookingId}</strong>
        </p>
      </div>

      <div className="relative flex flex-col items-center justify-center gap-3 border-t-2 border-dashed border-outline bg-surface-container p-6 sm:p-8 md:col-span-4 md:border-l-2 md:border-t-0">
        {/* Perforation notches */}
        <span
          aria-hidden="true"
          className="absolute -left-3 -top-3 hidden h-6 w-6 rounded-full border border-outline-variant bg-background md:block"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-3 -left-3 hidden h-6 w-6 rounded-full border border-outline-variant bg-background md:block"
        />
        <div className={`rounded-md bg-white p-3 shadow-inner ${used ? 'opacity-40' : ''}`}>
          <img src={ticket.qrImage} alt={`QR code of ticket ${ticket.bookingId}`} className="h-36 w-36" />
        </div>
        <p className="text-center font-mono text-label-sm text-on-surface-muted">
          {used ? 'This ticket has already been used' : `Show this QR at the entrance of ${ticket.auditorium}`}
        </p>
      </div>
    </article>
  )
}