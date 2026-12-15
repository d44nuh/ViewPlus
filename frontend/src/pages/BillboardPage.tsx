import { useEffect, useState } from 'react'
import { FilmIcon } from '@heroicons/react/24/outline'
import { Button } from '../components/atoms/Button'
import { Spinner } from '../components/atoms/Spinner'
import { Alert } from '../components/molecules/Alert'
import { Pagination } from '../components/molecules/Pagination'
import { Carousel } from '../components/organisms/Carousel'
import { errorMessage } from '../conf/Api'
import { FilterPanel } from '../features/movies/components/FilterPanel'
import { MovieCard } from '../features/movies/components/MovieCard'
import { MovieHero } from '../features/movies/components/MovieHero'
import { getBillboard } from '../features/movies/services/movies.service'
import { matchesTime } from '../features/movies/showtimes'
import type { BillboardFilters, BillboardMovie, TimeOfDay } from '../features/movies/types'
import { dayKey } from '../utils/format'

const NO_FILTERS: BillboardFilters = { search: '', genre: '', status: '', date: '' }
const PAGE_SIZE = 6

// Today and the next 6 days, as YYYY-MM-DD in local time
function nextDays(): string[] {
  const today = new Date()
  const days: string[] = []
  for (let i = 0; i < 7; i++) {
    days.push(dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)))
  }
  return days
}

// US-02: billboard with filters. Search, genre, status and date are filtered by the backend.
export function BillboardPage() {
  // Unfiltered list: feeds the carousel and the genre options
  const [allMovies, setAllMovies] = useState<BillboardMovie[]>([])
  const [movies, setMovies] = useState<BillboardMovie[] | null>(null)
  const [filters, setFilters] = useState(NO_FILTERS)
  const [search, setSearch] = useState('')
  const [time, setTime] = useState<TimeOfDay>('')
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignoreResult = false

    async function loadAllMovies() {
      try {
        const data = await getBillboard(NO_FILTERS)
        if (!ignoreResult) setAllMovies(data)
      } catch {
        // The error is shown by the filtered list below
      }
    }

    void loadAllMovies()
    return () => {
      ignoreResult = true
    }
  }, [])

  useEffect(() => {
    let ignoreResult = false

    async function loadMovies() {
      try {
        const data = await getBillboard(filters)
        if (ignoreResult) return
        setMovies(data)
        setError(null)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void loadMovies()
    return () => {
      ignoreResult = true
    }
  }, [filters])

  // Every filter change goes back to the first page
  function changeFilters(changes: Partial<BillboardFilters>) {
    setFilters({ ...filters, ...changes })
    setPage(1)
  }

  function changeTime(value: TimeOfDay) {
    setTime(value)
    setPage(1)
  }

  function clearFilters() {
    setSearch('')
    setTime('')
    setFilters(NO_FILTERS)
    setPage(1)
  }

  const days = nextDays()
  const genres = [...new Set(allMovies.map((movie) => movie.genre))].sort()
  // Up to 5 movies showing now with showtimes go to the carousel
  const showing = allMovies.filter((movie) => movie.status === 'cartelera' && movie.showtimes.length > 0)
  const featured = (showing.length > 0 ? showing : allMovies).slice(0, 5)

  // With a day or time filter, only matching showtimes are shown (and movies without any are hidden)
  const visible = (movies ?? [])
    .map((movie) => ({
      ...movie,
      showtimes: movie.showtimes.filter(
        (showtime) => matchesTime(showtime, time) && (!filters.date || dayKey(showtime.startTime) === filters.date),
      ),
    }))
    .filter((movie) => (!time && !filters.date) || movie.showtimes.length > 0)

  const filtered = Boolean(filters.search || filters.genre || filters.status || filters.date || time)
  const totalPages = Math.ceil(visible.length / PAGE_SIZE)
  const pageMovies = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="flex flex-col gap-8 pb-12">
      <h1
        className={
          featured.length > 0
            ? 'sr-only'
            : 'mx-auto w-full max-w-7xl px-4 pt-8 font-headline text-display-sm sm:px-6 md:text-display-lg'
        }
      >
        Movies
      </h1>
      <Carousel label="Featured movies">
        {featured.map((movie) => (
          <MovieHero key={movie.id} movie={movie} />
        ))}
      </Carousel>

      <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 sm:px-6">
        <FilterPanel
          filters={filters}
          search={search}
          time={time}
          days={days}
          genres={genres}
          onSearchChange={setSearch}
          onFilterChange={changeFilters}
          onTimeChange={changeTime}
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-headline text-headline-lg">
            {filters.date === days[0] ? 'Showing today' : 'Now showing'}
          </h2>
          <div className="flex items-center gap-4">
            {movies && (
              <span className="text-body-sm tabular-nums text-on-surface-muted">
                {visible.length === 1 ? '1 movie available' : `${visible.length} movies available`}
              </span>
            )}
            {filtered && (
              <Button variant="ghost" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        </div>

        {error && <Alert kind="error">{error}</Alert>}
        {!movies && !error && <Spinner label="Searching movies…" />}

        {movies && visible.length === 0 && (
          <div className="flex flex-col items-center gap-3 rounded-md border border-outline-variant bg-surface px-6 py-12 text-center">
            <FilmIcon className="h-10 w-10 text-on-surface-muted" />
            <p className="text-body-lg">
              {filtered ? 'No movie matches those filters.' : 'There are no movies showing yet.'}
            </p>
            {filtered && (
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        )}

        {pageMovies.length > 0 && (
          <ul className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pageMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </ul>
        )}
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </section>
    </div>
  )
}
