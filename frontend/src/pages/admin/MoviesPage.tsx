import { useEffect, useState } from 'react'
import { MagnifyingGlassIcon, PlusIcon } from '@heroicons/react/24/outline'
import { Button } from '../../components/atoms/Button'
import { Input } from '../../components/atoms/Input'
import { Spinner } from '../../components/atoms/Spinner'
import { Alert } from '../../components/molecules/Alert'
import { PageHeader } from '../../components/molecules/PageHeader'
import { SidePanel } from '../../components/organisms/SidePanel'
import { AdminLayout } from '../../components/templates/AdminLayout'
import { errorMessage } from '../../conf/Api'
import { MovieForm } from '../../features/admin/components/MovieForm'
import { MovieTable } from '../../features/admin/components/MovieTable'
import { createMovie, deleteMovie, getMovies, updateMovie } from '../../features/admin/services/movies.service'
import type { Movie, MovieInput } from '../../features/admin/types'

const EMPTY: MovieInput = {
  title: '',
  synopsis: '',
  durationMinutes: 120,
  genre: '',
  rating: 'B',
  status: 'cartelera',
  releaseDate: null,
  posterUrl: null,
}

// US-07: movie catalog (create, edit and delete)
export function MoviesPage() {
  const [movies, setMovies] = useState<Movie[] | null>(null)
  const [reload, setReload] = useState(0)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Movie | null>(null)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  useEffect(() => {
    let ignoreResult = false

    async function loadMovies() {
      try {
        const data = await getMovies()
        if (!ignoreResult) setMovies(data)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void loadMovies()
    return () => {
      ignoreResult = true
    }
  }, [reload])

  function openForm(movie: Movie | null) {
    setEditing(movie)
    setFormError(null)
    setDone(null)
    setOpen(true)
  }

  async function handleSave(movie: MovieInput) {
    setSaving(true)
    setFormError(null)
    try {
      if (editing) {
        await updateMovie(editing.id, movie)
        setDone(`Saved the changes to "${movie.title}".`)
      } else {
        await createMovie(movie)
        setDone(`Added "${movie.title}".`)
      }
      setOpen(false)
      setReload(reload + 1)
    } catch (err) {
      setFormError(errorMessage(err))
    }
    setSaving(false)
  }

  async function handleDelete(movie: Movie) {
    if (!window.confirm(`Delete "${movie.title}"? This cannot be undone.`)) return
    setError(null)
    setDone(null)
    try {
      await deleteMovie(movie.id)
      setDone(`Deleted "${movie.title}".`)
      setReload(reload + 1)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const text = query.trim().toLowerCase()
  const list = (movies ?? []).filter(
    (movie) => !text || movie.title.toLowerCase().includes(text) || movie.genre.toLowerCase().includes(text),
  )

  // The form receives the movie without its id
  const initial: MovieInput = editing
    ? {
        title: editing.title,
        synopsis: editing.synopsis,
        durationMinutes: editing.durationMinutes,
        genre: editing.genre,
        rating: editing.rating,
        status: editing.status,
        releaseDate: editing.releaseDate,
        posterUrl: editing.posterUrl,
      }
    : EMPTY

  return (
    <AdminLayout>
      <PageHeader
        title="Movie catalog"
        subtitle="Manage releases, ratings and what is showing."
        actions={
          <Button size="lg" onClick={() => openForm(null)}>
            <PlusIcon className="h-5 w-5" />
            Add movie
          </Button>
        }
      />
      {error && <Alert kind="error">{error}</Alert>}
      {done && <Alert kind="success">{done}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-muted" />
          <Input
            type="search"
            aria-label="Search movie"
            placeholder="Search movie by title or genre…"
            className="pl-10"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        {movies && (
          <span className="text-body-sm text-on-surface-muted">
            Showing {list.length} {list.length === 1 ? 'movie' : 'movies'}
          </span>
        )}
      </div>

      {!movies && !error && <Spinner label="Loading movies…" />}
      {movies && movies.length === 0 && (
        <div className="rounded-md border border-outline-variant bg-surface px-6 py-12 text-center text-body-lg text-on-surface-muted">
          There are no movies yet. Add the first one with “Add movie”.
        </div>
      )}
      {list.length > 0 && <MovieTable movies={list} onEdit={openForm} onDelete={handleDelete} />}

      {open && (
        <SidePanel title={editing ? 'Edit movie' : 'New movie'} onClose={() => setOpen(false)}>
          <div className="flex flex-col gap-4">
            {formError && <Alert kind="error">{formError}</Alert>}
            <MovieForm
              initial={initial}
              saving={saving}
              submitText={editing ? 'Save changes' : 'Add movie'}
              onSubmit={handleSave}
              onCancel={() => setOpen(false)}
            />
          </div>
        </SidePanel>
      )}
    </AdminLayout>
  )
}
