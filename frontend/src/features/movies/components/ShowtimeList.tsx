import { formatDay } from '../../../utils/format'
import { groupByDay } from '../showtimes'
import type { BillboardShowtime } from '../types'
import { TimeChip } from './TimeChip'

// Showtimes of a movie grouped by day
export function ShowtimeList({ showtimes }: { showtimes: BillboardShowtime[] }) {
  if (showtimes.length === 0) {
    return <p className="text-body-md text-on-surface-muted">No showtimes scheduled yet.</p>
  }
  return (
    <div className="flex flex-col gap-5">
      {groupByDay(showtimes).map((group) => (
        <div key={group.day} className="flex flex-col gap-2">
          <span className="text-label-md text-on-surface-muted">{formatDay(group.showtimes[0]!.startTime)}</span>
          <div className="flex flex-wrap gap-2">
            {group.showtimes.map((showtime) => (
              <TimeChip key={showtime.id} showtime={showtime} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
