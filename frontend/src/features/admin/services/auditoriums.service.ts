import { api } from '../../../conf/Api'
import type { Auditorium, AuditoriumInput } from '../types'

export async function getAuditoriums(): Promise<Auditorium[]> {
  const { data } = await api.get<{ data: Auditorium[] }>('/admin/auditoriums')
  return data.data
}

export async function createAuditorium(auditorium: AuditoriumInput): Promise<void> {
  await api.post('/admin/auditoriums', auditorium)
}

// The backend also answers whether the capacity still matches the seat layout (US-03)
export async function updateAuditorium(id: number, auditorium: AuditoriumInput): Promise<boolean> {
  const { data } = await api.put<{ layoutMatchesCapacity?: boolean }>(`/admin/auditoriums/${id}`, auditorium)
  return data.layoutMatchesCapacity !== false
}

export async function deleteAuditorium(id: number): Promise<void> {
  await api.delete(`/admin/auditoriums/${id}`)
}
