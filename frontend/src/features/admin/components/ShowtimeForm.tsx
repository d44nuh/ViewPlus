import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../../components/atoms/Button'
import { Input, Select } from '../../../components/atoms/Input'
import { FormField } from '../../../components/molecules/FormField'
import { toDateTimeLocal } from '../../../utils/format'
import type { Auditorium, Movie, Showtime, ShowtimeInput } from '../types'

type ShowtimeFormProps = {
  showtime: Showtime | null
  movies: Movie[]
  auditoriums: Auditorium[]
  saving: boolean
  onSubmit: (showtime: ShowtimeInput) => void
  onCancel: () => void
}

export function ShowtimeForm({ showtime, movies, auditoriums, saving, onSubmit, onCancel }: ShowtimeFormProps) {
  // The fields keep text; they are turned into numbers when the form is sent
  const [movieId, setMovieId] = useState(showtime ? String(showtime.movieId) : '')
  const [auditoriumId, setAuditoriumId] = useState(showtime ? String(showtime.auditoriumId) : '')
  const [startTime, setStartTime] = useState(showtime ? toDateTimeLocal(showtime.startTime) : '')
  const [price, setPrice] = useState(showtime ? String(showtime.price) : '85')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    // datetime-local has no time zone: new Date() reads it as local time
    // and toISOString() sends it in UTC, which is what the backend stores
    onSubmit({
      movieId: Number(movieId),
      auditoriumId: Number(auditoriumId),
      startTime: new Date(startTime).toISOString(),
      price: Number(price),
    })
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <FormField id="movie" label="Movie">
        <Select id="movie" required value={movieId} onChange={(e) => setMovieId(e.target.value)}>
          <option value="">Choose a movie</option>
          {movies.map((movie) => (
            <option key={movie.id} value={movie.id}>
              {movie.title} ({movie.durationMinutes} min)
            </option>
          ))}
        </Select>
      </FormField>
      <FormField id="auditorium" label="Auditorium">
        <Select id="auditorium" required value={auditoriumId} onChange={(e) => setAuditoriumId(e.target.value)}>
          <option value="">Choose an auditorium</option>
          {auditoriums.map((auditorium) => (
            <option key={auditorium.id} value={auditorium.id}>
              {auditorium.name}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField id="start" label="Start">
        <Input
          id="start"
          type="datetime-local"
          required
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />
      </FormField>
      <FormField id="price" label="Price per seat (MXN)">
        <Input
          id="price"
          type="number"
          min={1}
          step="0.01"
          required
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </FormField>
      <div className="mt-2 flex gap-3">
        <Button type="submit" className="flex-1" disabled={saving}>
          {showtime ? 'Save changes' : 'Schedule showtime'}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
