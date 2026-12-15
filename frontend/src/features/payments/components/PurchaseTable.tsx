import type { Tone } from '../../../components/atoms/Badge'
import { Badge } from '../../../components/atoms/Badge'
import { Td, Th } from '../../../components/atoms/Table'
import { formatMoney, formatShortDay, formatTime } from '../../../utils/format'
import type { Receipt } from '../types'

const STATUS: Record<Receipt['status'], { label: string; tone: Tone }> = {
  SUCCEEDED: { label: 'Paid', tone: 'success' },
  PENDING: { label: 'Pending', tone: 'warning' },
  FAILED: { label: 'Declined', tone: 'error' },
  REFUNDED: { label: 'Refunded', tone: 'neutral' },
}

export function PurchaseTable({ receipts }: { receipts: Receipt[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-outline-variant bg-surface">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <Th>Order</Th>
            <Th>Date</Th>
            <Th>Seats</Th>
            <Th right>Total</Th>
            <Th>Status</Th>
          </tr>
        </thead>
        <tbody>
          {receipts.map((receipt) => (
            <tr key={receipt.paymentId} className="hover:bg-surface-container/50">
              <Td className="font-mono text-mono-md">{receipt.receiptReference}</Td>
              <Td className="whitespace-nowrap text-on-surface-container">
                {receipt.paidAt ? `${formatShortDay(receipt.paidAt)}, ${formatTime(receipt.paidAt)}` : 'Not charged'}
              </Td>
              <Td className="font-mono">{receipt.seatIds.join(', ')}</Td>
              <Td className="whitespace-nowrap text-right font-mono tabular-nums">{formatMoney(receipt.amount)}</Td>
              <Td>
                <Badge tone={STATUS[receipt.status].tone}>{STATUS[receipt.status].label}</Badge>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
