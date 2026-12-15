// US-07: catalog of the theater, managed by the administrator

export type MovieStatus = 'cartelera' | 'proximamente' | 'finalizada'

export type Movie = {
  id: number
  title: string
  synopsis: string
  durationMinutes: number
  genre: string
  rating: string
  status: MovieStatus
  releaseDate: string | null
  posterUrl: string | null
}

export type MovieInput = Omit<Movie, 'id'>

export type Auditorium = {
  id: number
  name: string
  capacity: number
}

export type AuditoriumInput = Omit<Auditorium, 'id'>

export type Showtime = {
  id: number
  movieId: number
  auditoriumId: number
  startTime: string
  endTime: string
  price: number
}

export type ShowtimeInput = {
  movieId: number
  auditoriumId: number
  startTime: string
  price: number
}
