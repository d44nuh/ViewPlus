import { Link } from 'react-router-dom'
import { formatTime } from '../../../utils/format'
import type { BillboardShowtime } from '../types'

// Time of a showtime; it opens its seat map (US-03)
export function TimeChip({ showtime }: { showtime: BillboardShowtime }) {
  const time = formatTime(showtime.startTime)
  return (
    <Link
      to={`/showtimes/${showtime.id}/seats`}
      aria-label={`Showtime at ${time}, choose seats`}
      className="rounded-sm border border-outline bg-surface-container px-3 py-1.5 font-mono text-mono-md tabular-nums text-on-surface transition-colors hover:border-primary hover:bg-primary hover:text-on-primary"
    >
      {time}
    </Link>
  )
}
