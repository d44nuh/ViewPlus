import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Spinner } from '../../components/atoms/Spinner'
import { Alert } from '../../components/molecules/Alert'
import { PageHeader } from '../../components/molecules/PageHeader'
import { AdminLayout } from '../../components/templates/AdminLayout'
import { errorMessage } from '../../conf/Api'
import { getAuditoriums } from '../../features/admin/services/auditoriums.service'
import type { Auditorium } from '../../features/admin/types'
import { LayoutEditor } from '../../features/seats/components/LayoutEditor'
import { getLayout, saveLayout } from '../../features/seats/services/seats.service'
import type { LayoutInput, LayoutSeat } from '../../features/seats/types'

// US-03: seat layout of an auditorium. Seats for sale must equal the auditorium capacity.
export function SeatLayoutPage() {
  const auditoriumId = Number(useParams().id)
  const [auditorium, setAuditorium] = useState<Auditorium | null>(null)
  const [layout, setLayout] = useState<LayoutSeat[] | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  useEffect(() => {
    let ignoreResult = false

    async function loadData() {
      try {
        const [auditoriums, seats] = await Promise.all([getAuditoriums(), getLayout(auditoriumId)])
        if (ignoreResult) return
        const found = auditoriums.find((a) => a.id === auditoriumId)
        if (!found) setError('This auditorium does not exist.')
        else {
          setAuditorium(found)
          setLayout(seats)
        }
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void loadData()
    return () => {
      ignoreResult = true
    }
  }, [auditoriumId])

  async function handleSave(input: LayoutInput, seatsForSale: number) {
    setSaving(true)
    setError(null)
    setDone(null)
    try {
      const result = await saveLayout(auditoriumId, input)
      setDone(`Layout saved: ${result.total} places, ${seatsForSale} seats for sale.`)
    } catch (err) {
      setError(errorMessage(err))
    }
    setSaving(false)
  }

  return (
    <AdminLayout>
      <PageHeader
        title={`Layout of ${auditorium?.name ?? 'the auditorium'}`}
        subtitle="Click a seat to change it: seat, aisle, accessible and back to seat."
        back="/admin/auditoriums"
      />
      {error && <Alert kind="error">{error}</Alert>}
      {done && <Alert kind="success">{done}</Alert>}
      {!layout && !error && <Spinner label="Loading the auditorium…" />}
      {auditorium && layout && (
        <LayoutEditor capacity={auditorium.capacity} layout={layout} saving={saving} onSave={handleSave} />
      )}
    </AdminLayout>
  )
}
