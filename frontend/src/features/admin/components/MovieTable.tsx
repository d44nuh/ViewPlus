import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline'
import { Badge } from '../../../components/atoms/Badge'
import { Button } from '../../../components/atoms/Button'
import { Td, Th } from '../../../components/atoms/Table'
import { Poster } from '../../../components/molecules/Poster'
import { MOVIE_STATUSES, ratingTone } from '../movieStatus'
import type { Movie } from '../types'

type MovieTableProps = {
  movies: Movie[]
  onEdit: (movie: Movie) => void
  onDelete: (movie: Movie) => void
}

export function MovieTable({ movies, onEdit, onDelete }: MovieTableProps) {
  return (
    <div className="overflow-x-auto rounded-md border border-outline-variant bg-surface">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <Th>Movie</Th>
            <Th>Duration</Th>
            <Th>Rating</Th>
            <Th>Status</Th>
            <Th right>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {movies.map((movie) => {
            const status = MOVIE_STATUSES.find((s) => s.value === movie.status)
            return (
              <tr key={movie.id} className="hover:bg-surface-container/50">
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="w-10 shrink-0 overflow-hidden rounded-sm">
                      <Poster title={movie.title} url={movie.posterUrl} initialSize="text-headline-sm" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-label-lg">{movie.title}</div>
                      <div className="text-body-sm text-on-surface-muted">{movie.genre}</div>
                    </div>
                  </div>
                </Td>
                <Td className="whitespace-nowrap tabular-nums text-on-surface-container">
                  {movie.durationMinutes} min
                </Td>
                <Td>
                  <Badge tone={ratingTone(movie.rating)}>{movie.rating}</Badge>
                </Td>
                <Td>
                  <Badge tone={status?.tone}>{status?.label}</Badge>
                </Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" aria-label={`Edit ${movie.title}`} onClick={() => onEdit(movie)}>
                      <PencilSquareIcon className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${movie.title}`}
                      onClick={() => onDelete(movie)}
                    >
                      <TrashIcon className="h-5 w-5" />
                    </Button>
                  </div>
                </Td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
