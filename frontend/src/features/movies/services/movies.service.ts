import { api } from '../../../conf/Api'
import type { BillboardFilters, BillboardMovie } from '../types'

export async function getBillboard(filters: BillboardFilters): Promise<BillboardMovie[]> {
  const params: Record<string, string> = {}
  if (filters.search.trim()) params.search = filters.search.trim()
  if (filters.genre) params.genre = filters.genre
  if (filters.status) params.status = filters.status
  if (filters.date) params.date = filters.date

  const { data } = await api.get<{ data: BillboardMovie[] }>('/movies', { params })
  return data.data
}

export async function getMovie(id: number): Promise<BillboardMovie> {
  const { data } = await api.get<{ data: BillboardMovie }>(`/movies/${id}`)
  return data.data
}
