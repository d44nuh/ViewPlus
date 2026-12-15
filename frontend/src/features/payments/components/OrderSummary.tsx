import { Link } from 'react-router-dom'
import { SeatTags } from '../../../components/molecules/SeatTags'
import { formatMoney, formatShortDay, formatTime } from '../../../utils/format'
import type { SeatMap } from '../../seats/types'

type OrderSummaryProps = {
  showtime: SeatMap['showtime'] | null
  seats: string[]
  total: number | null
}

// US-05: movie, seats and total before paying
export function OrderSummary({ showtime, seats, total }: OrderSummaryProps) {
  return (
    <section className="flex flex-col gap-5 rounded-md border border-outline-variant bg-surface p-6">
      <h2 className="font-headline text-headline-md">Order summary</h2>
      {showtime && (
        <div className="flex flex-col gap-1">
          <span className="font-headline text-headline-sm">{showtime.movieTitle}</span>
          <span className="text-body-sm text-on-surface-muted">{showtime.auditoriumName}</span>
          <span className="text-body-sm text-on-surface-container">
            {formatShortDay(showtime.startTime)} •{' '}
            <span className="font-mono tabular-nums">{formatTime(showtime.startTime)} hrs</span>
          </span>
        </div>
      )}
      <div className="flex items-center justify-between gap-4 border-t border-outline-variant pt-4 text-body-md">
        <span className="text-on-surface-muted">Seats</span>
        <SeatTags seats={seats} />
      </div>
      {showtime && (
        <div className="flex items-center justify-between gap-4 text-body-md">
          <span className="text-on-surface-container">
            {seats.length} × Ticket ({formatMoney(showtime.price)})
          </span>
          <span className="font-mono tabular-nums">{formatMoney(showtime.price * seats.length)} MXN</span>
        </div>
      )}
      {total !== null && (
        <div className="flex items-center justify-between gap-4 border-t border-outline-variant pt-4">
          <span className="font-headline text-headline-sm">Total</span>
          <span className="font-mono text-headline-md tabular-nums text-secondary">{formatMoney(total)} MXN</span>
        </div>
      )}
      {showtime && (
        <Link to={`/showtimes/${showtime.id}/seats`} className="text-label-md text-secondary hover:underline">
          Change seats
        </Link>
      )}
    </section>
  )
}
