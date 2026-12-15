import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRightIcon } from '@heroicons/react/24/outline'
import { Button } from '../components/atoms/Button'
import { Spinner } from '../components/atoms/Spinner'
import { Alert } from '../components/molecules/Alert'
import { PageContainer } from '../components/templates/PageContainer'
import { errorMessage } from '../conf/Api'
import { useAuthStore } from '../features/auth/store/authStore'
import { LockCountdown } from '../features/seat-locks/components/LockCountdown'
import {
  getSeatLocks,
  lockSeats,
  openSeatStream,
  releaseSeats,
} from '../features/seat-locks/services/seatLocks.service'
import type { SeatUpdateEvent } from '../features/seat-locks/types'
import { SeatGrid } from '../features/seats/components/SeatGrid'
import { ShowtimeBar } from '../features/seats/components/ShowtimeBar'
import { TicketPanel } from '../features/seats/components/TicketPanel'
import { getSeatMap } from '../features/seats/services/seats.service'
import type { MapSeat, SeatMap } from '../features/seats/types'

const MAX_SEATS = 8

// US-03 + US-04: seat map of a showtime. Tapping a seat holds it on the server
// for 10 minutes; changes made by other customers arrive through server-sent events.
export function SeatMapPage() {
  const showtimeId = Number(useParams().id)
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [map, setMap] = useState<SeatMap | null>(null)
  const [reload, setReload] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [expiresAt, setExpiresAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [expired, setExpired] = useState(false)
  const userId = user?.id

  // Seat map (again when the session or the seats change)
  useEffect(() => {
    let ignoreResult = false

    async function loadMap() {
      try {
        const data = await getSeatMap(showtimeId)
        // If the customer already had seats held (for example, after a reload),
        // the moment their hold expires is recovered
        const mine = data.rows.flatMap((row) => row.seats).filter((seat) => seat.status === 'SELECTED')
        let expires: number | null = null
        if (mine.length > 0) {
          const locks = await getSeatLocks(showtimeId)
          const times = locks
            .filter((lock) => mine.some((seat) => seat.label === lock.seatId))
            .map((lock) => lock.expiresAt)
          if (times.length > 0) expires = Math.min(...times)
        }
        if (ignoreResult) return
        setMap(data)
        setExpiresAt(expires)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void loadMap()
    return () => {
      ignoreResult = true
    }
  }, [showtimeId, userId, reload])

  // US-04: when another customer holds, releases or buys seats, the map is requested again
  useEffect(() => {
    const source = openSeatStream(showtimeId)
    source.onmessage = (message) => {
      const event = JSON.parse(message.data) as SeatUpdateEvent
      if (event.type === 'SEAT_UPDATE') setReload((count) => count + 1)
    }
    return () => source.close()
  }, [showtimeId])

  // US-04: clock of the hold; when it reaches zero the seats are free again
  useEffect(() => {
    if (expiresAt === null) return
    function tick() {
      const time = Date.now()
      setNow(time)
      if (expiresAt !== null && time >= expiresAt) {
        setExpiresAt(null)
        setExpired(true)
        setReload((count) => count + 1)
      }
    }
    const first = setTimeout(tick, 0)
    const timer = setInterval(tick, 1000)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [expiresAt])

  const mine = (map?.rows ?? []).flatMap((row) => row.seats).filter((seat) => seat.status === 'SELECTED')
  const labels = mine.map((seat) => seat.label)

  async function handleSeat(seat: MapSeat) {
    if (!user) {
      navigate(`/login?next=/showtimes/${showtimeId}/seats`)
      return
    }
    if (seat.status !== 'SELECTED' && labels.length >= MAX_SEATS) {
      setError(`You can hold up to ${MAX_SEATS} seats per purchase.`)
      return
    }
    setError(null)
    setExpired(false)
    setBusy(true)
    try {
      if (seat.status === 'SELECTED') {
        await releaseSeats(showtimeId, [seat.label])
      } else {
        const result = await lockSeats(showtimeId, [seat.label])
        setExpiresAt(result.expiresAt)
      }
    } catch (err) {
      setError(errorMessage(err))
    }
    setBusy(false)
    setReload(reload + 1)
  }

  function handleRemove(label: string) {
    const seat = mine.find((item) => item.label === label)
    if (seat) void handleSeat(seat)
  }

  if (!map) {
    return (
      <PageContainer>
        {error ? <Alert kind="error">{error}</Alert> : <Spinner label="Loading the auditorium…" />}
      </PageContainer>
    )
  }

  const secondsLeft = expiresAt === null ? null : Math.max(0, Math.ceil((expiresAt - now) / 1000))

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 pb-72 sm:px-6 sm:py-8 lg:pb-8">
      <ShowtimeBar showtime={map.showtime} step="Step 1 of 2: Choose your seats" />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface p-4 sm:p-6 lg:col-span-8">
          {error && <Alert kind="error">{error}</Alert>}
          {expired && <Alert kind="warning">Your 10 minutes ran out and your seats were released. Choose again.</Alert>}
          {!user && (
            <Alert>
              <Link
                className="font-semibold text-secondary hover:underline"
                to={`/login?next=/showtimes/${showtimeId}/seats`}
              >
                Sign in
              </Link>{' '}
              to reserve seats.
            </Alert>
          )}
          <SeatGrid rows={map.rows} busy={busy} onSeatClick={handleSeat} />
        </section>

        <TicketPanel
          seats={labels}
          price={map.showtime.price}
          available={map.summary.available}
          maxSeats={MAX_SEATS}
          busy={busy}
          onRemove={handleRemove}
          footer={
            <Button
              size="lg"
              className="w-full"
              disabled={labels.length === 0}
              onClick={() => navigate(`/checkout?showtime=${showtimeId}&seats=${labels.join(',')}`)}
            >
              Continue to payment
              <ArrowRightIcon className="h-5 w-5" />
            </Button>
          }
        >
          {secondsLeft !== null && labels.length > 0 && <LockCountdown seconds={secondsLeft} />}
        </TicketPanel>
      </div>
    </div>
  )
}
