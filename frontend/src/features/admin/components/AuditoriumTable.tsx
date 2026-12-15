import { PencilSquareIcon, Squares2X2Icon, TrashIcon } from '@heroicons/react/24/outline'
import { Button } from '../../../components/atoms/Button'
import { ButtonLink } from '../../../components/atoms/ButtonLink'
import { Td, Th } from '../../../components/atoms/Table'
import type { Auditorium } from '../types'

type AuditoriumTableProps = {
  auditoriums: Auditorium[]
  onEdit: (auditorium: Auditorium) => void
  onDelete: (auditorium: Auditorium) => void
}

export function AuditoriumTable({ auditoriums, onEdit, onDelete }: AuditoriumTableProps) {
  return (
    <div className="overflow-x-auto rounded-md border border-outline-variant bg-surface">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <Th>Auditorium</Th>
            <Th>Capacity</Th>
            <Th right>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {auditoriums.map((auditorium) => (
            <tr key={auditorium.id} className="hover:bg-surface-container/50">
              <Td className="text-label-lg">{auditorium.name}</Td>
              <Td className="tabular-nums text-on-surface-container">{auditorium.capacity} seats</Td>
              <Td>
                <div className="flex items-center justify-end gap-1">
                  <ButtonLink to={`/admin/auditoriums/${auditorium.id}/seats`} variant="ghost" size="sm">
                    <Squares2X2Icon className="h-5 w-5" />
                    Seats
                  </ButtonLink>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Edit ${auditorium.name}`}
                    onClick={() => onEdit(auditorium)}
                  >
                    <PencilSquareIcon className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Delete ${auditorium.name}`}
                    onClick={() => onDelete(auditorium)}
                  >
                    <TrashIcon className="h-5 w-5" />
                  </Button>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
