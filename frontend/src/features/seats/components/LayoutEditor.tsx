import { useState } from 'react'
import { Button } from '../../../components/atoms/Button'
import { Input } from '../../../components/atoms/Input'
import { Alert } from '../../../components/molecules/Alert'
import { FormField } from '../../../components/molecules/FormField'
import { MAX_ROWS, MAX_SEATS, NEXT_KIND, buildPreview, kindsFromLayout } from '../layout'
import type { SeatKind } from '../layout'
import type { LayoutInput, LayoutSeat, MapSeat } from '../types'
import { SeatGrid } from './SeatGrid'

type LayoutEditorProps = {
  capacity: number
  layout: LayoutSeat[]
  saving: boolean
  onSave: (layout: LayoutInput, seatsForSale: number) => void
}

// US-03: the editor starts from the saved layout (or 8 x 12 when there is none yet)
export function LayoutEditor({ capacity, layout, saving, onSave }: LayoutEditorProps) {
  const [rows, setRows] = useState(layout.length > 0 ? new Set(layout.map((seat) => seat.row)).size : 8)
  const [seatsPerRow, setSeatsPerRow] = useState(
    layout.length > 0 ? Math.max(...layout.map((seat) => seat.number)) : 12,
  )
  const [kinds, setKinds] = useState(kindsFromLayout(layout))

  const preview = buildPreview(rows, seatsPerRow, kinds)
  const seats = preview.flatMap((row) => row.seats)
  const seatsForSale = seats.filter((seat) => seat.status !== 'UNAVAILABLE').length
  const matches = seatsForSale === capacity

  function handleSeatClick(seat: MapSeat) {
    const next = NEXT_KIND[kinds[seat.label] ?? 'seat']
    setKinds({ ...kinds, [seat.label]: next })
  }

  function handleSave() {
    // Only seats of the current grid are sent
    const labelsOf = (kind: SeatKind) => seats.filter((seat) => kinds[seat.label] === kind).map((seat) => seat.label)
    onSave(
      { rows, seatsPerRow, accessibleSeats: labelsOf('accessible'), disabledSeats: labelsOf('aisle') },
      seatsForSale,
    )
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[280px_1fr]">
      <div className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface p-5">
        <div className="grid grid-cols-2 gap-4">
          <FormField id="rows" label="Rows">
            <Input
              id="rows"
              type="number"
              min={1}
              max={MAX_ROWS}
              value={rows}
              onChange={(e) => setRows(Math.min(MAX_ROWS, Math.max(1, Number(e.target.value))))}
            />
          </FormField>
          <FormField id="perRow" label="Seats per row">
            <Input
              id="perRow"
              type="number"
              min={1}
              max={MAX_SEATS}
              value={seatsPerRow}
              onChange={(e) => setSeatsPerRow(Math.min(MAX_SEATS, Math.max(1, Number(e.target.value))))}
            />
          </FormField>
        </div>
        <dl className="flex flex-col gap-2 border-t border-outline-variant pt-4 text-body-md">
          <div className="flex justify-between">
            <dt className="text-on-surface-muted">Seats for sale</dt>
            <dd className={`font-mono tabular-nums ${matches ? 'text-success' : 'text-warning'}`}>{seatsForSale}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-on-surface-muted">Auditorium capacity</dt>
            <dd className="font-mono tabular-nums">{capacity}</dd>
          </div>
        </dl>
        {!matches && (
          <Alert kind="warning">
            They must match.{' '}
            {seatsForSale > capacity
              ? `Mark ${seatsForSale - capacity} as aisle`
              : `${capacity - seatsForSale} seats are missing`}
            , or adjust the capacity in Auditoriums.
          </Alert>
        )}
        <Button className="w-full" disabled={saving || !matches} onClick={handleSave}>
          Save layout
        </Button>
        <p className="text-body-sm text-on-surface-muted">
          It cannot change if the auditorium has scheduled showtimes.
        </p>
      </div>
      <div className="min-w-0 rounded-md border border-outline-variant bg-surface p-4 sm:p-6">
        <SeatGrid rows={preview} mode="edit" onSeatClick={handleSeatClick} />
      </div>
    </div>
  )
}
