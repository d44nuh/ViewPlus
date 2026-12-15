import { useEffect, useState } from 'react'
import { TicketIcon } from '@heroicons/react/24/outline'
import { ButtonLink } from '../components/atoms/ButtonLink'
import { Spinner } from '../components/atoms/Spinner'
import { Alert } from '../components/molecules/Alert'
import { PageHeader } from '../components/molecules/PageHeader'
import { PageContainer } from '../components/templates/PageContainer'
import { errorMessage } from '../conf/Api'
import { TicketCard } from '../features/tickets/components/TicketCard'
import { getMyTickets } from '../features/tickets/services/tickets.service'
import type { Ticket } from '../features/tickets/types'

// US-06: tickets of the customer with their QR code
export function MyTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignoreResult = false

    async function loadTickets() {
      try {
        const data = await getMyTickets()
        if (!ignoreResult) setTickets(data)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void loadTickets()
    return () => {
      ignoreResult = true
    }
  }, [])

  return (
    <PageContainer narrow>
      <PageHeader
        title="My tickets"
        subtitle="Show the QR code at the auditorium entrance. Each ticket can be used only once."
      />
      {error && <Alert kind="error">{error}</Alert>}
      {!tickets && !error && <Spinner label="Loading your tickets…" />}
      {tickets && tickets.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-md border border-outline-variant bg-surface px-6 py-12 text-center">
          <TicketIcon className="h-10 w-10 text-on-surface-muted" />
          <p className="text-body-lg">You have no tickets yet.</p>
          <ButtonLink to="/">Choose a movie</ButtonLink>
        </div>
      )}
      {tickets && tickets.length > 0 && (
        <div className="flex flex-col gap-6">
          {tickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} link />
          ))}
        </div>
      )}
    </PageContainer>
  )
}
