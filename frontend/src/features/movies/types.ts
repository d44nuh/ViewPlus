import type { Movie, MovieStatus } from '../admin/types'

// US-02: public billboard

export type BillboardShowtime = {
  id: number
  auditoriumId: number
  startTime: string
  price: number
}

export type BillboardMovie = Movie & {
  showtimes: BillboardShowtime[]
}

// Filters the backend applies (empty text = no filter)
export type BillboardFilters = {
  search: string
  genre: string
  status: MovieStatus | ''
  date: string
}

// Time of day is filtered in the browser with the real showtime hours
export type TimeOfDay = '' | 'matinee' | 'afternoon' | 'evening'
