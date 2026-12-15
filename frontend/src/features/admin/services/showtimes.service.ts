import { api } from '../../../conf/Api'
import type { Showtime, ShowtimeInput } from '../types'

export async function getShowtimes(): Promise<Showtime[]> {
  const { data } = await api.get<{ data: Showtime[] }>('/admin/showtimes')
  return data.data
}

export async function createShowtime(showtime: ShowtimeInput): Promise<void> {
  await api.post('/admin/showtimes', showtime)
}

export async function updateShowtime(id: number, showtime: ShowtimeInput): Promise<void> {
  await api.put(`/admin/showtimes/${id}`, showtime)
}

export async function deleteShowtime(id: number): Promise<void> {
  await api.delete(`/admin/showtimes/${id}`)
}
