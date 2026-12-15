import { useState } from 'react'
import type { FormEvent } from 'react'
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { Button } from '../../../components/atoms/Button'
import { Alert } from '../../../components/molecules/Alert'
import { errorMessage } from '../../../conf/Api'
import { formatMoney } from '../../../utils/format'
import { confirmPayment } from '../services/payments.service'
import type { PaymentIntent, Receipt } from '../types'

// US-05: Stripe card form. useStripe and useElements come from the Stripe library;
// they only work inside <Elements>, which the checkout page puts around this form.
export function PaymentForm({ intent, onPaid }: { intent: PaymentIntent; onPaid: (receipt: Receipt) => void }) {
  const stripe = useStripe()
  const elements = useElements()
  const [error, setError] = useState<string | null>(null)
  const [paying, setPaying] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!stripe || !elements) return
    setPaying(true)
    setError(null)
    // 1) Stripe charges the card (it only leaves the page when the bank asks for 3D Secure)
    const result = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
      confirmParams: { return_url: `${window.location.origin}/checkout/result?reservation=${intent.reservationId}` },
    })
    if (result.error) {
      setError(result.error.message ?? 'Stripe declined the payment.')
      setPaying(false)
      return
    }
    // 2) The backend checks the charge with Stripe and records the sale
    try {
      onPaid(await confirmPayment(intent.reservationId, result.paymentIntent.id))
    } catch (err) {
      setError(errorMessage(err))
    }
    setPaying(false)
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
      {error && <Alert kind="error">{error}</Alert>}
      <PaymentElement />
      <Button type="submit" size="lg" className="w-full font-mono" disabled={!stripe || paying}>
        {paying ? 'Processing payment…' : `Pay ${formatMoney(intent.amount)} MXN`}
      </Button>
      <p className="text-center text-body-sm text-on-surface-muted">
        In test mode use the card 4242 4242 4242 4242, any future date and any CVC.
      </p>
    </form>
  )
}
