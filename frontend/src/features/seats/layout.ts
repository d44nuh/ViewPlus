import type { LayoutSeat, MapRow, MapSeat } from './types'

// US-03: preview of an auditorium layout while the administrator edits it.
// Same rules as the backend: at most 26 rows (A-Z) and 40 seats per row.
export const MAX_ROWS = 26
export const MAX_SEATS = 40

export type SeatKind = 'seat' | 'aisle' | 'accessible'

// Seat kinds are kept in an object: { A5: 'aisle', B1: 'accessible' }; missing labels are regular seats
export type SeatKinds = Record<string, SeatKind>

// Builds the preview with the same labels as the backend
export function buildPreview(rows: number, seatsPerRow: number, kinds: SeatKinds): MapRow[] {
  const result: MapRow[] = []
  for (let r = 0; r < rows; r++) {
    const row = String.fromCharCode(65 + r)
    const seats: MapSeat[] = []
    for (let n = 1; n <= seatsPerRow; n++) {
      const label = `${row}${n}`
      const kind = kinds[label] ?? 'seat'
      seats.push({
        id: r * 100 + n,
        label,
        number: n,
        type: kind === 'accessible' ? 'accessible' : 'standard',
        status: kind === 'aisle' ? 'UNAVAILABLE' : 'AVAILABLE',
      })
    }
    result.push({ row, seats })
  }
  return result
}

// Regular seat → aisle → accessible → regular seat
export const NEXT_KIND: Record<SeatKind, SeatKind> = { seat: 'aisle', aisle: 'accessible', accessible: 'seat' }

export function kindsFromLayout(seats: LayoutSeat[]): SeatKinds {
  const kinds: SeatKinds = {}
  for (const seat of seats) {
    if (!seat.isActive) kinds[seat.label] = 'aisle'
    else if (seat.type === 'accessible') kinds[seat.label] = 'accessible'
  }
  return kinds
}
