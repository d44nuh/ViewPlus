import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import { Spinner } from '../components/atoms/Spinner'
import { Alert } from '../components/molecules/Alert'
import { Poster } from '../components/molecules/Poster'
import { PageContainer } from '../components/templates/PageContainer'
import { errorMessage } from '../conf/Api'
import { MovieInfo } from '../features/movies/components/MovieInfo'
import { ShowtimeList } from '../features/movies/components/ShowtimeList'
import { getMovie } from '../features/movies/services/movies.service'
import { lowestPrice } from '../features/movies/showtimes'
import type { BillboardMovie } from '../features/movies/types'
import { formatMoney } from '../utils/format'

// US-02: movie detail with its upcoming showtimes
export function MovieDetailPage() {
  const movieId = Number(useParams().id)
  const [movie, setMovie] = useState<BillboardMovie | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignoreResult = false

    async function loadMovie() {
      try {
        const data = await getMovie(movieId)
        if (!ignoreResult) setMovie(data)
      } catch (err) {
        if (!ignoreResult) setError(errorMessage(err))
      }
    }

    void loadMovie()
    return () => {
      ignoreResult = true
    }
  }, [movieId])

  const from = movie ? lowestPrice(movie.showtimes) : null

  return (
    <PageContainer>
      <Link
        to="/"
        className="inline-flex items-center gap-2 self-start text-label-lg text-on-surface-muted hover:text-on-surface"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Movies
      </Link>
      {error && <Alert kind="error">{error}</Alert>}
      {!movie && !error && <Spinner label="Loading movie…" />}
      {movie && (
        <div className="grid gap-8 md:grid-cols-[280px_1fr]">
          <div className="self-start overflow-hidden rounded-md border border-outline-variant shadow-lg">
            <Poster title={movie.title} url={movie.posterUrl} />
          </div>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <MovieInfo movie={movie} />
              <h1 className="font-headline text-display-sm md:text-display-lg">{movie.title}</h1>
              <p className="max-w-2xl text-body-lg text-on-surface-container">{movie.synopsis}</p>
            </div>
            <section className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-headline text-headline-md">Showtimes</h2>
                {from !== null && (
                  <span className="text-body-sm text-on-surface-muted">
                    From <strong className="font-mono tabular-nums text-on-surface">{formatMoney(from)} MXN</strong> per
                    seat
                  </span>
                )}
              </div>
              <ShowtimeList showtimes={movie.showtimes} />
            </section>
          </div>
        </div>
      )}
    </PageContainer>
  )
}
