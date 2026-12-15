import { api } from '../../../conf/Api'
import type { Ticket, ValidationResult } from '../types'

export async function getMyTickets(): Promise<Ticket[]> {
  const { data } = await api.get<{ data: Ticket[] }>('/tickets/mine')
  return data.data
}

export async function getTicket(bookingId: string): Promise<Ticket> {
  const { data } = await api.get<{ data: Ticket }>(`/tickets/${encodeURIComponent(bookingId)}`)
  return data.data
}

export async function resendTicketEmail(bookingId: string): Promise<void> {
  await api.post(`/tickets/${encodeURIComponent(bookingId)}/resend-email`)
}

// The QR is validated at the entrance; a used or invalid ticket comes back as an error
export async function validateTicket(qrCode: string): Promise<ValidationResult> {
  const { data } = await api.post<ValidationResult>('/tickets/validate', { qrCode })
  return data
}
