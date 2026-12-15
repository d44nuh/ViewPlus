import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Elements } from '@stripe/react-stripe-js'
import { ShieldCheckIcon } from '@heroicons/react/24/outline'
import { ButtonLink } from '../components/atoms/ButtonLink'
import { Spinner } from '../components/atoms/Spinner'
import { Alert } from '../components/molecules/Alert'
import { PageHeader } from '../components/molecules/PageHeader'
import { PageContainer } from '../components/templates/PageContainer'
import { errorMessage } from '../conf/Api'
import { OrderSummary } from '../features/payments/components/OrderSummary'
import { PaymentForm } from '../features/payments/components/PaymentForm'
import { ReceiptPanel } from '../features/payments/components/ReceiptPanel'
import { createPaymentIntent } from '../features/payments/services/payments.service'
import { APPEARANCE, PUBLISHABLE_KEY, stripePromise } from '../features/payments/stripe'
import type { PaymentIntent, Receipt } from '../features/payments/types'
import { LockCountdown } from '../features/seat-locks/components/LockCountdown'
import { getSeatMap } from '../features/seats/services/seats.service'
import type { SeatMap } from '../features/seats/types'

// US-05: checkout. It comes from the seat map with ?showtime=12&seats=C6,C7
export function CheckoutPage() {
  const [params] = useSearchParams()
  const showtimeId = Number(params.get('showtime'))
  const seatsText = params.get('seats') ?? ''
  const seats = seatsText ? seatsText.split(',') : []
  const [showtime, setShowtime] = useState<SeatMap['showtime'] | null>(null)
  const [intent, setIntent] = useState<PaymentIntent | null>(null)
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())

  // Movie, auditorium and time for the order summary
  useEffect(() => {
    if (!showtimeId) return
    let ignoreResult = false

    async function loadShowtime() {
      try {
        const map = await getSeatMap(showtimeId)
        if (!ignoreResult) setShowtime(map.showtime)
      } catch {
        // The summary still shows the seats; the payment box shows the errors
      }
    }

    void loadShowtime()
    return () => {
      ignoreResult = true
    }
  }, [showtimeId])

  // Payment intent. If React runs this twice (strict mode in development),
  // the backend cancels the first intent and only the last one is used.
  useEffect(() => {
    if (!showtimeId || !seatsText) return
    let ignoreResult = false

    async function prepare() {
      try {
        const created = await createPaymentIntent(showtimeId, seatsText.split(','))
        if (!ignoreResult) setIntent(created)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void prepare()
    return () => {
      ignoreResult = true
    }
  }, [showtimeId, seatsText])

  // US-04: the 10 minute hold keeps running while paying
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  if (!showtimeId || seats.length === 0) {
    return (
      <PageContainer>
        <Alert kind="error">There are no seats selected to pay for.</Alert>
        <ButtonLink to="/" variant="secondary" className="self-start">
          Back to movies
        </ButtonLink>
      </PageContainer>
    )
  }

  if (receipt) {
    return (
      <PageContainer>
        <ReceiptPanel receipt={receipt} />
      </PageContainer>
    )
  }

  const secondsLeft = intent ? Math.max(0, Math.ceil((new Date(intent.expiresAt).getTime() - now) / 1000)) : null

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      {secondsLeft !== null && <LockCountdown seconds={secondsLeft} />}

      <PageHeader
        title="Checkout"
        subtitle="Step 2 of 2: Review your order and pay securely"
        back={`/showtimes/${showtimeId}/seats`}
      />

      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[2fr_3fr]">
        <OrderSummary showtime={showtime} seats={seats} total={intent ? intent.amount : null} />

        <section className="flex flex-col gap-5 rounded-md border border-outline-variant bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md">Payment method</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container px-3 py-1 text-label-sm text-on-surface-muted">
              <ShieldCheckIcon className="h-4 w-4 text-success" />
              Encrypted payment with Stripe
            </span>
          </div>
          {error && <Alert kind="error">{error}</Alert>}
          {!error && !intent && <Spinner label="Preparing the payment…" />}
          {intent && !PUBLISHABLE_KEY && (
            <Alert kind="warning">
              The Stripe publishable key is missing. Add VITE_STRIPE_PUBLISHABLE_KEY to the frontend .env file.
            </Alert>
          )}
          {intent && PUBLISHABLE_KEY && (
            <Elements stripe={stripePromise} options={{ clientSecret: intent.clientSecret, appearance: APPEARANCE }}>
              <PaymentForm intent={intent} onPaid={setReceipt} />
            </Elements>
          )}
        </section>
      </div>
    </div>
  )
}
