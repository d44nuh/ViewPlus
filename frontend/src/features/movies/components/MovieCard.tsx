import { Link } from 'react-router-dom'
import { Poster } from '../../../components/molecules/Poster'
import { dayKey, formatShortDay } from '../../../utils/format'
import { groupByDay } from '../showtimes'
import type { BillboardMovie } from '../types'
import { TimeChip } from './TimeChip'

// Billboard card: poster, data and the times of the first day with showtimes
export function MovieCard({ movie }: { movie: BillboardMovie }) {
  const groups = groupByDay(movie.showtimes)
  const first = groups[0]

  return (
    <li className="flex h-full flex-col overflow-hidden rounded-md border border-outline-variant bg-surface shadow-lg">
      <Link to={`/movies/${movie.id}`} className="relative block" aria-label={`View ${movie.title}`}>
        <Poster title={movie.title} url={movie.posterUrl} />
        {movie.status === 'proximamente' && (
          <span className="absolute left-3 top-3 rounded-sm bg-secondary px-2.5 py-1 text-label-md text-on-secondary shadow">
            Coming soon
          </span>
        )}
        <span className="absolute right-3 top-3 rounded-sm border border-outline bg-background/85 px-2.5 py-1 text-label-md text-on-surface">
          {movie.rating}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-headline text-headline-sm">
          <Link to={`/movies/${movie.id}`} className="hover:text-secondary">
            {movie.title}
          </Link>
        </h3>
        <p className="text-body-sm tabular-nums text-on-surface-muted">
          {movie.durationMinutes} min • {movie.genre}
        </p>
        <div className="mt-auto flex flex-col gap-2 pt-3">
          {first ? (
            <>
              <span className="text-label-sm text-on-surface-muted">
                {first.day === dayKey(new Date())
                  ? 'Times today'
                  : `Times ${formatShortDay(first.showtimes[0]!.startTime)}`}
              </span>
              <div className="flex flex-wrap gap-2">
                {first.showtimes.map((showtime) => (
                  <TimeChip key={showtime.id} showtime={showtime} />
                ))}
              </div>
              {groups.length > 1 && (
                <Link to={`/movies/${movie.id}`} className="text-label-md text-secondary hover:underline">
                  See showtimes on other days
                </Link>
              )}
            </>
          ) : (
            <span className="text-body-sm text-on-surface-muted">No showtimes scheduled yet.</span>
          )}
        </div>
      </div>
    </li>
  )
}
