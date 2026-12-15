import { api } from '../../../conf/Api'
import type { PaymentIntent, Receipt } from '../types'

export async function createPaymentIntent(showtimeId: number, seatIds: string[]): Promise<PaymentIntent> {
  const { data } = await api.post<{ data: PaymentIntent }>('/payments/create-intent', { showtimeId, seatIds })
  return data.data
}

export async function confirmPayment(reservationId: number, paymentIntentId: string): Promise<Receipt> {
  const { data } = await api.post<{ data: Receipt }>('/payments/confirm', { reservationId, paymentIntentId })
  return data.data
}

export async function getPaymentHistory(): Promise<Receipt[]> {
  const { data } = await api.get<{ data: Receipt[] }>('/payments/history')
  return data.data
}
