import { MOVIE_STATUSES } from '../../admin/movieStatus'
import type { Movie } from '../../admin/types'

// Status, rating, duration and genre in one line (hero and detail)
export function MovieInfo({ movie }: { movie: Movie }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-sm bg-secondary px-2.5 py-1 text-label-md text-on-secondary">
        {MOVIE_STATUSES.find((status) => status.value === movie.status)?.label}
      </span>
      <span className="rounded-sm border border-outline bg-surface-container px-2.5 py-1 text-label-md text-on-surface">
        {movie.rating}
      </span>
      <span className="text-body-sm tabular-nums text-on-surface-container">
        {movie.durationMinutes} min • {movie.genre}
      </span>
    </div>
  )
}
