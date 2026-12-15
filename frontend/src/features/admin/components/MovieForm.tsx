import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../../components/atoms/Button'
import { Input, Select, TextArea } from '../../../components/atoms/Input'
import { FormField } from '../../../components/molecules/FormField'
import { MOVIE_STATUSES } from '../movieStatus'
import type { MovieInput, MovieStatus } from '../types'

type MovieFormProps = {
  initial: MovieInput
  saving: boolean
  submitText: string
  onSubmit: (movie: MovieInput) => void
  onCancel: () => void
}

export function MovieForm({ initial, saving, submitText, onSubmit, onCancel }: MovieFormProps) {
  const [movie, setMovie] = useState(initial)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onSubmit({ ...movie, releaseDate: movie.releaseDate || null, posterUrl: movie.posterUrl || null })
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <FormField id="title" label="Title">
        <Input
          id="title"
          required
          value={movie.title}
          onChange={(e) => setMovie({ ...movie, title: e.target.value })}
        />
      </FormField>
      <FormField id="synopsis" label="Synopsis">
        <TextArea
          id="synopsis"
          className="min-h-28"
          required
          value={movie.synopsis}
          onChange={(e) => setMovie({ ...movie, synopsis: e.target.value })}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField id="genre" label="Genre">
          <Input
            id="genre"
            required
            value={movie.genre}
            onChange={(e) => setMovie({ ...movie, genre: e.target.value })}
          />
        </FormField>
        <FormField id="rating" label="Rating">
          <Input
            id="rating"
            required
            placeholder="B, B15, C…"
            value={movie.rating}
            onChange={(e) => setMovie({ ...movie, rating: e.target.value })}
          />
        </FormField>
        <FormField id="duration" label="Duration (min)">
          <Input
            id="duration"
            type="number"
            min={1}
            required
            value={movie.durationMinutes}
            onChange={(e) => setMovie({ ...movie, durationMinutes: Number(e.target.value) })}
          />
        </FormField>
        <FormField id="status" label="Status">
          <Select
            id="status"
            value={movie.status}
            onChange={(e) => setMovie({ ...movie, status: e.target.value as MovieStatus })}
          >
            {MOVIE_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <FormField id="release" label="Release date">
        <Input
          id="release"
          type="date"
          value={movie.releaseDate ?? ''}
          onChange={(e) => setMovie({ ...movie, releaseDate: e.target.value })}
        />
      </FormField>
      <FormField id="poster" label="Poster URL">
        <Input
          id="poster"
          type="url"
          placeholder="https://…"
          value={movie.posterUrl ?? ''}
          onChange={(e) => setMovie({ ...movie, posterUrl: e.target.value })}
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
