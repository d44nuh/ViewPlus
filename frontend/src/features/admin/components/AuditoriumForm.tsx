import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../../components/atoms/Button'
import { Input } from '../../../components/atoms/Input'
import { FormField } from '../../../components/molecules/FormField'
import type { AuditoriumInput } from '../types'

type AuditoriumFormProps = {
  initial: AuditoriumInput
  saving: boolean
  submitText: string
  onSubmit: (auditorium: AuditoriumInput) => void
  onCancel: () => void
}

export function AuditoriumForm({ initial, saving, submitText, onSubmit, onCancel }: AuditoriumFormProps) {
  const [auditorium, setAuditorium] = useState(initial)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onSubmit(auditorium)
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <FormField id="name" label="Name">
        <Input
          id="name"
          required
          value={auditorium.name}
          onChange={(e) => setAuditorium({ ...auditorium, name: e.target.value })}
        />
      </FormField>
      <FormField id="capacity" label="Capacity">
        <Input
          id="capacity"
          type="number"
          min={1}
          required
          value={auditorium.capacity}
          onChange={(e) => setAuditorium({ ...auditorium, capacity: Number(e.target.value) })}
        />
      </FormField>
      <div className="mt-2 flex gap-3">
        <Button type="submit" className="flex-1" disabled={saving}>
          {submitText}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
