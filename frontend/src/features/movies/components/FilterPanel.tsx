import type { FormEvent } from 'react'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { Chip } from '../../../components/atoms/Chip'
import { Input, Select } from '../../../components/atoms/Input'
import { formatShortDay } from '../../../utils/format'
import { MOVIE_STATUSES } from '../../admin/movieStatus'
import { TIME_OPTIONS } from '../showtimes'
import type { BillboardFilters, TimeOfDay } from '../types'

type FilterPanelProps = {
  filters: BillboardFilters
  search: string
  time: TimeOfDay
  days: string[]
  genres: string[]
  onSearchChange: (text: string) => void
  onFilterChange: (changes: Partial<BillboardFilters>) => void
  onTimeChange: (time: TimeOfDay) => void
}

// "2026-12-14" → "Sun, Dec 14" (read as a local date)
function dayLabel(day: string, index: number): string {
  const [year, month, date] = day.split('-').map(Number)
  const text = formatShortDay(new Date(year!, month! - 1, date!))
  return index === 0 ? `Today • ${text}` : text
}

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  ...MOVIE_STATUSES.filter((status) => status.value !== 'finalizada'),
]

// US-02: billboard filters (date, title, status, genre and time)
export function FilterPanel(props: FilterPanelProps) {
  const { filters, search, time, days, genres, onSearchChange, onFilterChange, onTimeChange } = props

  function handleSearch(event: FormEvent) {
    event.preventDefault()
    onFilterChange({ search })
  }

  return (
    <div className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-2">
        <span className="text-label-md text-on-surface-muted">Showtime date</span>
        <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Select date">
          <Chip active={!filters.date} onClick={() => onFilterChange({ date: '' })}>
            All
          </Chip>
          {days.map((day, index) => (
            <Chip key={day} active={filters.date === day} onClick={() => onFilterChange({ date: day })}>
              {dayLabel(day, index)}
            </Chip>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 items-end gap-4 border-t border-outline-variant pt-4 sm:grid-cols-2 lg:grid-cols-4">
        <form role="search" onSubmit={handleSearch}>
          <label htmlFor="search" className="mb-1.5 block text-label-md text-on-surface-muted">
            Title
          </label>
          <div className="relative flex items-center">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 h-5 w-5 text-on-surface-muted" />
            <Input
              id="search"
              type="search"
              placeholder="Search by title"
              className="h-10 pl-10 text-body-md"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              onBlur={() => search !== filters.search && onFilterChange({ search })}
            />
          </div>
        </form>

        <div>
          <span className="mb-1.5 block text-label-md text-on-surface-muted">Status</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Status">
            {STATUS_OPTIONS.map((status) => (
              <button
                key={status.label}
                type="button"
                aria-pressed={filters.status === status.value}
                onClick={() => onFilterChange({ status: status.value as BillboardFilters['status'] })}
                className={`h-10 rounded-sm px-3 text-label-md transition-colors ${
                  filters.status === status.value
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline bg-surface-container text-on-surface-container hover:bg-surface-container-high'
                }`}
              >
                {status.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="genre" className="mb-1.5 block text-label-md text-on-surface-muted">
            Genre
          </label>
          <Select
            id="genre"
            className="h-10 text-body-md"
            value={filters.genre}
            onChange={(e) => onFilterChange({ genre: e.target.value })}
          >
            <option value="">All genres</option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="time" className="mb-1.5 block text-label-md text-on-surface-muted">
            Time
          </label>
          <Select
            id="time"
            className="h-10 text-body-md"
            value={time}
            onChange={(e) => onTimeChange(e.target.value as TimeOfDay)}
          >
            {TIME_OPTIONS.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </div>
  )
}
