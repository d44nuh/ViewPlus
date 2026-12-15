import { useEffect, useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import { Button } from '../../components/atoms/Button'
import { Spinner } from '../../components/atoms/Spinner'
import { Alert } from '../../components/molecules/Alert'
import { PageHeader } from '../../components/molecules/PageHeader'
import { SidePanel } from '../../components/organisms/SidePanel'
import { AdminLayout } from '../../components/templates/AdminLayout'
import { errorMessage } from '../../conf/Api'
import { AuditoriumForm } from '../../features/admin/components/AuditoriumForm'
import { AuditoriumTable } from '../../features/admin/components/AuditoriumTable'
import {
  createAuditorium,
  deleteAuditorium,
  getAuditoriums,
  updateAuditorium,
} from '../../features/admin/services/auditoriums.service'
import type { Auditorium, AuditoriumInput } from '../../features/admin/types'

// US-07: create, edit and delete auditoriums
export function AuditoriumsPage() {
  const [auditoriums, setAuditoriums] = useState<Auditorium[] | null>(null)
  const [reload, setReload] = useState(0)
  const [editing, setEditing] = useState<Auditorium | null>(null)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)

  useEffect(() => {
    let ignoreResult = false

    async function loadAuditoriums() {
      try {
        const data = await getAuditoriums()
        if (!ignoreResult) setAuditoriums(data)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void loadAuditoriums()
    return () => {
      ignoreResult = true
    }
  }, [reload])

  function openForm(auditorium: Auditorium | null) {
    setEditing(auditorium)
    setFormError(null)
    setDone(null)
    setOpen(true)
  }

  async function handleSave(auditorium: AuditoriumInput) {
    setSaving(true)
    setFormError(null)
    setWarning(null)
    try {
      if (editing) {
        const matches = await updateAuditorium(editing.id, auditorium)
        // The backend warns when the capacity no longer matches the seats
        if (!matches) {
          setWarning(`The capacity of "${auditorium.name}" no longer matches its layout. Generate its seats again.`)
        }
        setDone(`Saved the changes to "${auditorium.name}".`)
      } else {
        await createAuditorium(auditorium)
        setDone(`Added "${auditorium.name}".`)
      }
      setOpen(false)
      setReload(reload + 1)
    } catch (err) {
      setFormError(errorMessage(err))
    }
    setSaving(false)
  }

  async function handleDelete(auditorium: Auditorium) {
    if (!window.confirm(`Delete "${auditorium.name}"? This cannot be undone.`)) return
    setError(null)
    setDone(null)
    try {
      await deleteAuditorium(auditorium.id)
      setDone(`Deleted "${auditorium.name}".`)
      setReload(reload + 1)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <AdminLayout>
      <PageHeader
        title="Auditoriums"
        subtitle="Name and capacity of each auditorium."
        actions={
          <Button size="lg" onClick={() => openForm(null)}>
            <PlusIcon className="h-5 w-5" />
            Add auditorium
          </Button>
        }
      />
      {error && <Alert kind="error">{error}</Alert>}
      {done && <Alert kind="success">{done}</Alert>}
      {warning && <Alert kind="warning">{warning}</Alert>}

      {!auditoriums && !error && <Spinner label="Loading auditoriums…" />}
      {auditoriums && auditoriums.length === 0 && (
        <div className="rounded-md border border-outline-variant bg-surface px-6 py-12 text-center text-body-lg text-on-surface-muted">
          There are no auditoriums yet. Add the first one with “Add auditorium”.
        </div>
      )}
      {auditoriums && auditoriums.length > 0 && (
        <AuditoriumTable auditoriums={auditoriums} onEdit={openForm} onDelete={handleDelete} />
      )}

      {open && (
        <SidePanel title={editing ? 'Edit auditorium' : 'New auditorium'} onClose={() => setOpen(false)}>
          <div className="flex flex-col gap-4">
            {formError && <Alert kind="error">{formError}</Alert>}
            <AuditoriumForm
              initial={editing ? { name: editing.name, capacity: editing.capacity } : { name: '', capacity: 100 }}
              saving={saving}
              submitText={editing ? 'Save changes' : 'Add auditorium'}
              onSubmit={handleSave}
              onCancel={() => setOpen(false)}
            />
          </div>
        </SidePanel>
      )}
    </AdminLayout>
  )
}
