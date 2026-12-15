// US-03: auditorium layout (admin) and seat map of a showtime (public)

export type SeatStatus = 'AVAILABLE' | 'LOCKED' | 'SELECTED' | 'SOLD' | 'UNAVAILABLE'
export type SeatType = 'standard' | 'accessible'

export type MapSeat = {
  id: number
  label: string
  number: number
  type: SeatType
  status: SeatStatus
}

export type MapRow = {
  row: string
  seats: MapSeat[]
}

export type SeatMap = {
  showtime: {
    id: number
    movieId: number
    movieTitle: string
    auditoriumId: number
    auditoriumName: string
    startTime: string
    price: number
  }
  summary: {
    total: number
    available: number
    locked: number
    selected: number
    sold: number
    unavailable: number
  }
  rows: MapRow[]
}

export type LayoutSeat = {
  id: number
  row: string
  number: number
  label: string
  type: SeatType
  isActive: boolean
}

export type LayoutInput = {
  rows: number
  seatsPerRow: number
  accessibleSeats: string[]
  disabledSeats: string[]
}

export type LayoutResult = {
  total: number
  data: LayoutSeat[]
}
