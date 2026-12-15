import { useEffect, useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import { Button } from '../../components/atoms/Button'
import { Spinner } from '../../components/atoms/Spinner'
import { Alert } from '../../components/molecules/Alert'
import { PageHeader } from '../../components/molecules/PageHeader'
import { SidePanel } from '../../components/organisms/SidePanel'
import { AdminLayout } from '../../components/templates/AdminLayout'
import { errorMessage } from '../../conf/Api'
import { ShowtimeForm } from '../../features/admin/components/ShowtimeForm'
import { ShowtimeTable } from '../../features/admin/components/ShowtimeTable'
import { getAuditoriums } from '../../features/admin/services/auditoriums.service'
import { getMovies } from '../../features/admin/services/movies.service'
import {
  createShowtime,
  deleteShowtime,
  getShowtimes,
  updateShowtime,
} from '../../features/admin/services/showtimes.service'
import type { Auditorium, Movie, Showtime, ShowtimeInput } from '../../features/admin/types'
import { formatDay, formatTime } from '../../utils/format'

// US-07: showtime scheduling. The backend calculates the end time
// (duration + 15 min of cleaning) and rejects overlaps in the same auditorium.
export function ShowtimesPage() {
  const [showtimes, setShowtimes] = useState<Showtime[] | null>(null)
  const [movies, setMovies] = useState<Movie[]>([])
  const [auditoriums, setAuditoriums] = useState<Auditorium[]>([])
  const [reload, setReload] = useState(0)
  const [editing, setEditing] = useState<Showtime | null>(null)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  useEffect(() => {
    let ignoreResult = false

    async function loadData() {
      try {
        // The three lists are requested at the same time
        const [showtimeList, movieList, auditoriumList] = await Promise.all([
          getShowtimes(),
          getMovies(),
          getAuditoriums(),
        ])
        if (ignoreResult) return
        setShowtimes(showtimeList.sort((a, b) => a.startTime.localeCompare(b.startTime)))
        setMovies(movieList)
        setAuditoriums(auditoriumList)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void loadData()
    return () => {
      ignoreResult = true
    }
  }, [reload])

  function openForm(showtime: Showtime | null) {
    setEditing(showtime)
    setFormError(null)
    setDone(null)
    setOpen(true)
  }

  async function handleSave(showtime: ShowtimeInput) {
    setSaving(true)
    setFormError(null)
    try {
      if (editing) {
        await updateShowtime(editing.id, showtime)
        setDone('The showtime changes were saved.')
      } else {
        await createShowtime(showtime)
        const title = movies.find((movie) => movie.id === showtime.movieId)?.title
        setDone(`Scheduled "${title}" on ${formatDay(showtime.startTime)} at ${formatTime(showtime.startTime)}.`)
      }
      setOpen(false)
      setReload(reload + 1)
    } catch (err) {
      setFormError(errorMessage(err))
    }
    setSaving(false)
  }

  async function handleDelete(showtime: Showtime) {
    if (!window.confirm('Delete this showtime? This cannot be undone.')) return
    setError(null)
    setDone(null)
    try {
      await deleteShowtime(showtime.id)
      setDone('The showtime was deleted.')
      setReload(reload + 1)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <AdminLayout>
      <PageHeader
        title="Showtimes"
        subtitle="The end time is the movie duration plus 15 minutes of cleaning."
        actions={
          <Button size="lg" onClick={() => openForm(null)} disabled={!showtimes}>
            <PlusIcon className="h-5 w-5" />
            Schedule showtime
          </Button>
        }
      />
      {error && <Alert kind="error">{error}</Alert>}
      {done && <Alert kind="success">{done}</Alert>}

      {!showtimes && !error && <Spinner label="Loading showtimes…" />}
      {showtimes && showtimes.length === 0 && (
        <div className="rounded-md border border-outline-variant bg-surface px-6 py-12 text-center text-body-lg text-on-surface-muted">
          There are no showtimes yet. Schedule the first one with “Schedule showtime”.
        </div>
      )}
      {showtimes && showtimes.length > 0 && (
        <ShowtimeTable
          showtimes={showtimes}
          movies={movies}
          auditoriums={auditoriums}
          onEdit={openForm}
          onDelete={handleDelete}
        />
      )}

      {open && (
        <SidePanel title={editing ? 'Edit showtime' : 'New showtime'} onClose={() => setOpen(false)}>
          <div className="flex flex-col gap-4">
            {formError && <Alert kind="error">{formError}</Alert>}
            <ShowtimeForm
              showtime={editing}
              movies={movies}
              auditoriums={auditoriums}
              saving={saving}
              onSubmit={handleSave}
              onCancel={() => setOpen(false)}
            />
          </div>
        </SidePanel>
      )}
    </AdminLayout>
  )
}
