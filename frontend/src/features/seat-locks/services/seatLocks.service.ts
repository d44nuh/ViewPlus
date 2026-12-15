import { api } from '../../../conf/Api'
import type { LockResult, SeatLock } from '../types'

export async function lockSeats(showtimeId: number, seatIds: string[]): Promise<LockResult> {
  const { data } = await api.post<{ data: LockResult }>('/seat-locks/lock', { showtimeId, seatIds })
  return data.data
}

export async function releaseSeats(showtimeId: number, seatIds: string[]): Promise<void> {
  await api.post('/seat-locks/release', { showtimeId, seatIds })
}

// Seats held right now in a showtime, with the moment each hold expires
export async function getSeatLocks(showtimeId: number): Promise<SeatLock[]> {
  const { data } = await api.get<{ data: SeatLock[] }>(`/seat-locks/${showtimeId}`)
  return data.data
}

// Opens the server-sent events stream of a showtime; the browser reconnects on its own if it drops.
// axios cannot keep a stream open, so this one uses the browser EventSource.
export function openSeatStream(showtimeId: number): EventSource {
  return new EventSource(`${api.defaults.baseURL}/seat-locks/${showtimeId}/stream`)
}
