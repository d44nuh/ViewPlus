import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Spinner } from '../components/atoms/Spinner'
import { Alert } from '../components/molecules/Alert'
import { PageHeader } from '../components/molecules/PageHeader'
import { PageContainer } from '../components/templates/PageContainer'
import { errorMessage } from '../conf/Api'
import { ReceiptPanel } from '../features/payments/components/ReceiptPanel'
import { confirmPayment } from '../features/payments/services/payments.service'
import type { Receipt } from '../features/payments/types'

// US-05: return from Stripe when the bank asked for verification (3D Secure)
export function PaymentResultPage() {
  const [params] = useSearchParams()
  const reservationId = Number(params.get('reservation'))
  const paymentIntentId = params.get('payment_intent')
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!reservationId || !paymentIntentId) return
    const intentId = paymentIntentId
    let ignoreResult = false

    async function confirm() {
      try {
        // Confirming twice is safe: the backend returns the same receipt
        const data = await confirmPayment(reservationId, intentId)
        if (!ignoreResult) setReceipt(data)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void confirm()
    return () => {
      ignoreResult = true
    }
  }, [reservationId, paymentIntentId])

  return (
    <PageContainer>
      {!receipt && <PageHeader title="Payment result" />}
      {error && <Alert kind="error">{error}</Alert>}
      {!receipt && !error && <Spinner label="Confirming the payment…" />}
      {receipt && <ReceiptPanel receipt={receipt} />}
    </PageContainer>
  )
}
