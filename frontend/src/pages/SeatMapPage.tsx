import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Spinner } from '../components/atoms/Spinner'
import { Alert } from '../components/molecules/Alert'
import { PageContainer } from '../components/templates/PageContainer'
import { errorMessage } from '../conf/Api'
import { SeatGrid } from '../features/seats/components/SeatGrid'
import { ShowtimeBar } from '../features/seats/components/ShowtimeBar'
import { TicketPanel } from '../features/seats/components/TicketPanel'
import { getSeatMap } from '../features/seats/services/seats.service'
import type { MapSeat, SeatMap } from '../features/seats/types'

const MAX_SEATS = 8

// US-03: seat map of a showtime. For now the selection lives only in the browser;
// US-04 turns it into a real hold on the server.
export function SeatMapPage() {
  const showtimeId = Number(useParams().id)
  const [map, setMap] = useState<SeatMap | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignoreResult = false

    async function loadMap() {
      try {
        const data = await getSeatMap(showtimeId)
        if (!ignoreResult) setMap(data)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void loadMap()
    return () => {
      ignoreResult = true
    }
  }, [showtimeId])

  function toggle(label: string) {
    setError(null)
    if (selected.includes(label)) {
      setSelected(selected.filter((item) => item !== label))
    } else if (selected.length >= MAX_SEATS) {
      setError(`You can choose up to ${MAX_SEATS} seats per purchase.`)
    } else {
      setSelected([...selected, label].sort())
    }
  }

  if (!map) {
    return (
      <PageContainer>
        {error ? <Alert kind="error">{error}</Alert> : <Spinner label="Loading the auditorium…" />}
      </PageContainer>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 pb-72 sm:px-6 sm:py-8 lg:pb-8">
      <ShowtimeBar showtime={map.showtime} step="Choose your seats" />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface p-4 sm:p-6 lg:col-span-8">
          {error && <Alert kind="error">{error}</Alert>}
          <SeatGrid rows={map.rows} selected={selected} onSeatClick={(seat: MapSeat) => toggle(seat.label)} />
        </section>

        <TicketPanel
          seats={selected}
          price={map.showtime.price}
          available={map.summary.available}
          maxSeats={MAX_SEATS}
          onRemove={toggle}
        />
      </div>
    </div>
  )
}
