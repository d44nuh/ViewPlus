import type { Tone } from '../../components/atoms/Badge'
import type { MovieStatus } from './types'

// Text and color of each movie status
export const MOVIE_STATUSES: { value: MovieStatus; label: string; tone: Tone }[] = [
  { value: 'cartelera', label: 'Now showing', tone: 'success' },
  { value: 'proximamente', label: 'Coming soon', tone: 'warning' },
  { value: 'finalizada', label: 'Ended', tone: 'neutral' },
]

// Adults-only ratings in red, B15 in amber, the rest neutral (as in the design)
export function ratingTone(rating: string): Tone {
  const value = rating.toUpperCase()
  if (value.startsWith('C') || value.startsWith('D')) return 'error'
  if (value === 'B15') return 'warning'
  return 'neutral'
}
