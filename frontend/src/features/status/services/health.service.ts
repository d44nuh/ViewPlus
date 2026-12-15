import { api } from '../../../conf/Api'
import type { Health } from '../types'

// Base: GET /api/health tells whether the server and the database respond
export async function getHealth(): Promise<Health> {
  const { data } = await api.get<Health>('/health')
  return data
}
