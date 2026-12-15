import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline'
import { Button } from '../../../components/atoms/Button'
import { Td, Th } from '../../../components/atoms/Table'
import { formatMoney, formatShortDay, formatTime } from '../../../utils/format'
import type { Auditorium, Movie, Showtime } from '../types'

type ShowtimeTableProps = {
  showtimes: Showtime[]
  movies: Movie[]
  auditoriums: Auditorium[]
  onEdit: (showtime: Showtime) => void
  onDelete: (showtime: Showtime) => void
}

export function ShowtimeTable({ showtimes, movies, auditoriums, onEdit, onDelete }: ShowtimeTableProps) {
  return (
    <div className="overflow-x-auto rounded-md border border-outline-variant bg-surface">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <Th>Movie</Th>
            <Th>Auditorium</Th>
            <Th>Date and time</Th>
            <Th right>Price</Th>
            <Th right>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {showtimes.map((showtime) => (
            <tr key={showtime.id} className="hover:bg-surface-container/50">
              <Td className="text-label-lg">
                {movies.find((movie) => movie.id === showtime.movieId)?.title ?? `Movie ${showtime.movieId}`}
              </Td>
              <Td className="text-on-surface-container">
                {auditoriums.find((a) => a.id === showtime.auditoriumId)?.name ?? `Auditorium ${showtime.auditoriumId}`}
              </Td>
              <Td className="whitespace-nowrap">
                <div>{formatShortDay(showtime.startTime)}</div>
                <div className="font-mono text-body-sm tabular-nums text-on-surface-muted">
                  {formatTime(showtime.startTime)} to {formatTime(showtime.endTime)}
                </div>
              </Td>
              <Td className="whitespace-nowrap text-right font-mono tabular-nums">{formatMoney(showtime.price)}</Td>
              <Td>
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="sm" aria-label="Edit showtime" onClick={() => onEdit(showtime)}>
                    <PencilSquareIcon className="h-5 w-5" />
                  </Button>
                  <Button variant="ghost" size="sm" aria-label="Delete showtime" onClick={() => onDelete(showtime)}>
                    <TrashIcon className="h-5 w-5" />
                  </Button>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
