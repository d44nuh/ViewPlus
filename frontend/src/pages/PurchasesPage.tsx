import { useEffect, useState } from 'react'
import { ReceiptPercentIcon } from '@heroicons/react/24/outline'
import { ButtonLink } from '../components/atoms/ButtonLink'
import { Spinner } from '../components/atoms/Spinner'
import { Alert } from '../components/molecules/Alert'
import { PageHeader } from '../components/molecules/PageHeader'
import { PageContainer } from '../components/templates/PageContainer'
import { errorMessage } from '../conf/Api'
import { PurchaseTable } from '../features/payments/components/PurchaseTable'
import { getPaymentHistory } from '../features/payments/services/payments.service'
import type { Receipt } from '../features/payments/types'

// US-05: payment history of the customer
export function PurchasesPage() {
  const [receipts, setReceipts] = useState<Receipt[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignoreResult = false

    async function loadHistory() {
      try {
        const data = await getPaymentHistory()
        if (!ignoreResult) setReceipts(data)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void loadHistory()
    return () => {
      ignoreResult = true
    }
  }, [])

  return (
    <PageContainer>
      <PageHeader title="My purchases" subtitle="Your payments and their status." />
      {error && <Alert kind="error">{error}</Alert>}
      {!receipts && !error && <Spinner label="Loading your purchases…" />}
      {receipts && receipts.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-md border border-outline-variant bg-surface px-6 py-12 text-center">
          <ReceiptPercentIcon className="h-10 w-10 text-on-surface-muted" />
          <p className="text-body-lg">You have no purchases yet.</p>
          <ButtonLink to="/">See movies</ButtonLink>
        </div>
      )}
      {receipts && receipts.length > 0 && <PurchaseTable receipts={receipts} />}
    </PageContainer>
  )
}
