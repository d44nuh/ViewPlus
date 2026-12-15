import { XMarkIcon } from '@heroicons/react/24/outline'
import { WheelchairIcon } from '../../../components/atoms/WheelchairIcon'
import type { MapRow, MapSeat, SeatStatus } from '../types'

// US-03: seat grid. Used by the customer seat map and by the auditorium editor.
// mode "select": the customer picks free seats; taken seats cannot be tapped.
// mode "edit": the administrator marks aisles and accessible seats.

type SeatGridProps = {
  rows: MapRow[]
  mode?: 'select' | 'edit'
  selected?: string[]
  busy?: boolean
  onSeatClick: (seat: MapSeat) => void
}

const STATUS_TEXT: Record<SeatStatus, string> = {
  AVAILABLE: 'available',
  SELECTED: 'selected by you',
  LOCKED: 'held by someone else',
  SOLD: 'sold',
  UNAVAILABLE: 'aisle',
}

// Same colors as the Stitch design: red = yours, amber dashed = someone else's hold, gold = accessible
const LOOK = {
  available:
    'border-outline bg-surface-container text-on-surface-muted enabled:hover:border-primary enabled:hover:text-on-surface',
  accessible:
    'border-secondary bg-secondary-container text-secondary enabled:hover:bg-secondary enabled:hover:text-on-secondary',
  selected: 'border-primary bg-primary text-on-primary',
  locked: 'border-dashed border-warning bg-warning-container font-semibold text-on-warning-container',
  sold: 'border-outline-variant bg-background text-on-surface-muted',
  aisle: 'border-dashed border-outline bg-transparent text-on-surface-muted/50',
}

function seatLook(seat: MapSeat, status: SeatStatus): string {
  if (status === 'SELECTED') return LOOK.selected
  if (status === 'LOCKED') return LOOK.locked
  if (status === 'SOLD') return LOOK.sold
  if (status === 'UNAVAILABLE') return LOOK.aisle
  return seat.type === 'accessible' ? LOOK.accessible : LOOK.available
}

function Legend({ className, children }: { className: string; children: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`inline-block h-5 w-5 rounded-sm border ${className}`} />
      {children}
    </span>
  )
}

export function SeatGrid({ rows, mode = 'select', selected = [], busy = false, onSeatClick }: SeatGridProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Curved screen at the top */}
      <div className="flex flex-col items-center gap-2 pt-2" aria-hidden="true">
        <svg viewBox="0 0 600 36" className="h-8 w-full max-w-lg">
          <path d="M 20 30 Q 300 4 580 30" fill="none" stroke="#E50914" strokeWidth="4" strokeLinecap="round" />
          <path d="M 20 30 Q 300 4 580 30" fill="none" stroke="#F5C518" strokeWidth="1" strokeOpacity="0.4" />
        </svg>
        <span className="text-label-md uppercase tracking-widest text-on-surface-muted">Screen</span>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="mx-auto flex w-max flex-col items-center gap-2" role="group" aria-label="Seat map">
          {rows.map((row) => (
            <div key={row.row} className="flex items-center gap-1.5 sm:gap-2">
              <span className="w-5 text-center font-mono text-label-md text-on-surface-muted" aria-hidden="true">
                {row.row}
              </span>
              {row.seats.map((seat) => {
                // On the customer map an aisle is a gap, not a button
                if (seat.status === 'UNAVAILABLE' && mode === 'select') {
                  return <span key={seat.label} className="h-8 w-8 shrink-0" aria-hidden="true" />
                }
                const status = selected.includes(seat.label) ? 'SELECTED' : seat.status
                // The customer can only tap free seats or the ones already chosen
                const clickable = mode === 'edit' || status === 'AVAILABLE' || status === 'SELECTED'
                const accessible = seat.type === 'accessible' ? ', accessible' : ''
                return (
                  <button
                    key={seat.label}
                    type="button"
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border font-mono text-label-sm transition-colors disabled:cursor-not-allowed ${seatLook(seat, status)}`}
                    disabled={busy || !clickable}
                    aria-pressed={mode === 'select' ? status === 'SELECTED' : undefined}
                    aria-label={`${seat.label}, ${STATUS_TEXT[status]}${accessible}`}
                    title={`${seat.label}: ${STATUS_TEXT[status]}${accessible}`}
                    onClick={() => onSeatClick(seat)}
                  >
                    {status === 'SOLD' && <XMarkIcon className="h-4 w-4" />}
                    {status !== 'SOLD' && seat.type === 'accessible' && status !== 'LOCKED' && (
                      <WheelchairIcon className="h-4 w-4" />
                    )}
                    {status !== 'SOLD' && (seat.type !== 'accessible' || status === 'LOCKED') && seat.number}
                  </button>
                )
              })}
              <span className="w-5 text-center font-mono text-label-md text-on-surface-muted" aria-hidden="true">
                {row.row}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div
        className="flex flex-wrap items-center justify-center gap-4 border-t border-outline-variant pt-4 text-body-sm text-on-surface-container sm:gap-6"
        aria-hidden="true"
      >
        {mode === 'select' ? (
          <>
            <Legend className={LOOK.available}>Available</Legend>
            <Legend className={LOOK.selected}>Selected</Legend>
            <Legend className={LOOK.sold}>Taken</Legend>
            <Legend className={LOOK.locked}>Temporarily held</Legend>
            <Legend className={LOOK.accessible}>Wheelchair access</Legend>
          </>
        ) : (
          <>
            <Legend className={LOOK.available}>Seat</Legend>
            <Legend className={LOOK.aisle}>Aisle</Legend>
            <Legend className={LOOK.accessible}>Accessible</Legend>
          </>
        )}
      </div>
    </div>
  )
}
