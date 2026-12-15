import { api } from '../../../conf/Api'
import type { LoginResponse } from '../types'

// US-01: POST /api/auth/login answers { token, user }
export async function login(email: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', { email, password })
  return data
}

// Sign up: POST /api/auth/register creates a CUSTOMER account and answers { token, user }, like login
export async function register(email: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/register', { email, password })
  return data
}
