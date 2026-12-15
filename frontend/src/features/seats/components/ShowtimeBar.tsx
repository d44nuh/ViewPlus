import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import { formatShortDay, formatTime } from '../../../utils/format'
import type { SeatMap } from '../types'

// Top bar of the seat map: movie, auditorium, day and time
export function ShowtimeBar({ showtime, step }: { showtime: SeatMap['showtime']; step: string }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-outline-variant bg-surface p-4 sm:p-5">
      <div className="flex items-center gap-4">
        <Link
          to="/"
          aria-label="Back to movies"
          className="rounded-sm border border-outline bg-surface-container p-2 hover:bg-surface-container-high"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </Link>
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-sm sm:text-headline-md">{showtime.movieTitle}</h1>
          <p className="text-body-sm text-on-surface-muted">
            <strong className="text-on-surface">{showtime.auditoriumName}</strong> •{' '}
            {formatShortDay(showtime.startTime)} •{' '}
            <span className="font-mono tabular-nums text-on-surface">{formatTime(showtime.startTime)} hrs</span>
          </p>
        </div>
      </div>
      <p className="text-body-sm text-on-surface-muted">{step}</p>
    </section>
  )
}
