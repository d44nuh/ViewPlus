import { dayKey } from '../../utils/format'
import type { BillboardShowtime, TimeOfDay } from './types'

export const TIME_OPTIONS: { value: TimeOfDay; label: string }[] = [
  { value: '', label: 'All day' },
  { value: 'matinee', label: 'Matinee (before 15:00)' },
  { value: 'afternoon', label: 'Afternoon (15:00 to 19:00)' },
  { value: 'evening', label: 'Evening (from 19:00)' },
]

export function matchesTime(showtime: BillboardShowtime, time: TimeOfDay): boolean {
  const hour = new Date(showtime.startTime).getHours()
  if (time === 'matinee') return hour < 15
  if (time === 'afternoon') return hour >= 15 && hour < 19
  if (time === 'evening') return hour >= 19
  return true
}

// Groups showtimes by day
export function groupByDay(showtimes: BillboardShowtime[]): { day: string; showtimes: BillboardShowtime[] }[] {
  const sorted = [...showtimes].sort((a, b) => a.startTime.localeCompare(b.startTime))
  const groups: { day: string; showtimes: BillboardShowtime[] }[] = []
  for (const showtime of sorted) {
    const day = dayKey(showtime.startTime)
    const last = groups[groups.length - 1]
    if (last && last.day === day) last.showtimes.push(showtime)
    else groups.push({ day, showtimes: [showtime] })
  }
  return groups
}

// Lowest price of the showtimes, or null when there are none
export function lowestPrice(showtimes: BillboardShowtime[]): number | null {
  return showtimes.length > 0 ? Math.min(...showtimes.map((showtime) => showtime.price)) : null
}
