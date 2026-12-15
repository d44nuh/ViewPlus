import { useState } from 'react'
import type { FormEvent } from 'react'
import { QrCodeIcon } from '@heroicons/react/24/outline'
import { Button } from '../../components/atoms/Button'
import { TextArea } from '../../components/atoms/Input'
import { FormField } from '../../components/molecules/FormField'
import { PageHeader } from '../../components/molecules/PageHeader'
import { AdminLayout } from '../../components/templates/AdminLayout'
import { errorMessage, errorStatus } from '../../conf/Api'
import { ValidationResultCard } from '../../features/tickets/components/ValidationResultCard'
import { validateTicket } from '../../features/tickets/services/tickets.service'
import type { Ticket } from '../../features/tickets/types'

// The box office needs a short, clear message for each refusal of the backend
function deniedMessage(error: unknown): string {
  const status = errorStatus(error)
  if (status === 404) return 'Invalid code: this QR does not belong to any ticket.'
  if (status === 409) return 'This ticket has already been used. Do not let them in.'
  if (status === 410) return 'This ticket expired: the showtime already ended.'
  return errorMessage(error)
}

// US-06: QR check at the auditorium entrance (administrators only).
// A QR scanner "types" the code into the field, just like a keyboard.
export function ValidateTicketPage() {
  const [qrCode, setQrCode] = useState('')
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setChecking(true)
    setError(null)
    setTicket(null)
    try {
      const result = await validateTicket(qrCode.trim())
      setTicket(result.data)
      setQrCode('')
    } catch (err) {
      setError(deniedMessage(err))
    }
    setChecking(false)
  }

  return (
    <AdminLayout>
      <PageHeader
        title="Validate tickets"
        subtitle="Scan the QR at the auditorium entrance. Each ticket gets in only once."
      />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <form
          className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface p-6"
          onSubmit={handleSubmit}
        >
          <FormField id="qr" label="QR code">
            <TextArea
              id="qr"
              className="min-h-36 font-mono text-body-sm"
              required
              autoFocus
              placeholder="Scan the QR or paste its code"
              value={qrCode}
              onChange={(e) => setQrCode(e.target.value)}
            />
          </FormField>
          <Button type="submit" size="lg" disabled={checking || qrCode.trim().length === 0}>
            <QrCodeIcon className="h-5 w-5" />
            Validate entry
          </Button>
        </form>
        <ValidationResultCard ticket={ticket} error={error} />
      </div>
    </AdminLayout>
  )
}
