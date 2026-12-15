import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowDownTrayIcon, ArrowLeftIcon, EnvelopeIcon } from '@heroicons/react/24/outline'
import { Button } from '../components/atoms/Button'
import { buttonClass } from '../components/atoms/buttonClass'
import { Spinner } from '../components/atoms/Spinner'
import { Alert } from '../components/molecules/Alert'
import { PageContainer } from '../components/templates/PageContainer'
import { errorMessage } from '../conf/Api'
import { TicketCard } from '../features/tickets/components/TicketCard'
import { getTicket, resendTicketEmail } from '../features/tickets/services/tickets.service'
import type { Ticket } from '../features/tickets/types'

// US-06: one ticket with a large QR, a download of the QR and resend by email
export function TicketPage() {
  const bookingId = useParams().bookingId ?? ''
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    let ignoreResult = false

    async function loadTicket() {
      try {
        const data = await getTicket(bookingId)
        if (!ignoreResult) setTicket(data)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void loadTicket()
    return () => {
      ignoreResult = true
    }
  }, [bookingId])

  async function handleResend() {
    setSending(true)
    setError(null)
    try {
      await resendTicketEmail(bookingId)
      setSent(true)
    } catch (err) {
      setError(errorMessage(err))
    }
    setSending(false)
  }

  return (
    <PageContainer narrow>
      <Link
        to="/tickets"
        className="inline-flex items-center gap-2 self-start text-label-lg text-on-surface-muted hover:text-on-surface"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        My tickets
      </Link>
      {!ticket && !error && <Spinner label="Loading ticket…" />}
      {ticket && <TicketCard ticket={ticket} />}
      {error && <Alert kind="error">{error}</Alert>}
      {sent && <Alert kind="success">We emailed the ticket again.</Alert>}
      {ticket && (
        <div className="flex flex-wrap justify-center gap-3">
          <a className={buttonClass('primary', 'md')} href={ticket.qrImage} download={`ticket-${ticket.bookingId}.png`}>
            <ArrowDownTrayIcon className="h-5 w-5" />
            Download QR
          </a>
          <Button variant="secondary" disabled={sending} onClick={handleResend}>
            <EnvelopeIcon className="h-5 w-5" />
            {sending ? 'Sending…' : 'Resend by email'}
          </Button>
        </div>
      )}
    </PageContainer>
  )
}
