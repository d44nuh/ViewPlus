import { CheckCircleIcon } from '@heroicons/react/24/outline'
import { ButtonLink } from '../../../components/atoms/ButtonLink'
import { SeatTags } from '../../../components/molecules/SeatTags'
import { formatMoney } from '../../../utils/format'
import type { Receipt } from '../types'

// US-05: purchase confirmation
export function ReceiptPanel({ receipt }: { receipt: Receipt }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 text-center">
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-success/40 bg-success-container text-success">
        <CheckCircleIcon className="h-9 w-9" />
      </span>
      <div className="flex flex-col gap-2">
        <h1 className="font-headline text-display-sm">Purchase complete!</h1>
        <p className="text-body-lg text-on-surface-muted">Your seats are yours.</p>
      </div>
      <div className="w-full rounded-md border border-outline-variant bg-surface p-6 text-left">
        <dl className="flex flex-col gap-3 text-body-md">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-on-surface-muted">Order number</dt>
            <dd className="font-mono text-mono-md">{receipt.receiptReference}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-on-surface-muted">Seats</dt>
            <dd>
              <SeatTags seats={receipt.seatIds} />
            </dd>
          </div>
          {receipt.cardLast4 && (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-on-surface-muted">Card</dt>
              <dd className="capitalize">
                {receipt.paymentMethodBrand} •••• {receipt.cardLast4}
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-4 border-t border-outline-variant pt-3">
            <dt className="font-headline text-headline-sm">Total paid</dt>
            <dd className="font-mono text-mono-lg tabular-nums text-secondary">{formatMoney(receipt.amount)} MXN</dd>
          </div>
        </dl>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink to="/purchases" variant="secondary">
          View my purchases
        </ButtonLink>
      </div>
    </div>
  )
}
