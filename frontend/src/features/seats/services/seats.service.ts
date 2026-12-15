import { api } from '../../../conf/Api'
import type { LayoutInput, LayoutResult, LayoutSeat, SeatMap } from '../types'

// US-03: seat map of a showtime (each seat with its status for the signed-in user)
export async function getSeatMap(showtimeId: number): Promise<SeatMap> {
  const { data } = await api.get<{ data: SeatMap }>(`/showtimes/${showtimeId}/seats`)
  return data.data
}

export async function getLayout(auditoriumId: number): Promise<LayoutSeat[]> {
  const { data } = await api.get<{ data: LayoutSeat[] }>(`/admin/auditoriums/${auditoriumId}/seats`)
  return data.data
}

export async function saveLayout(auditoriumId: number, layout: LayoutInput): Promise<LayoutResult> {
  const { data } = await api.post<LayoutResult>(`/admin/auditoriums/${auditoriumId}/seats`, layout)
  return data
}
