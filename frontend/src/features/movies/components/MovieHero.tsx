import { TicketIcon } from '@heroicons/react/24/outline'
import { ButtonLink } from '../../../components/atoms/ButtonLink'
import { formatMoney } from '../../../utils/format'
import { lowestPrice } from '../showtimes'
import type { BillboardMovie } from '../types'
import { MovieInfo } from './MovieInfo'

// Large slide of the carousel: blurred poster behind and the movie data in front
export function MovieHero({ movie }: { movie: BillboardMovie }) {
  const from = lowestPrice(movie.showtimes)
  return (
    <div className="relative h-[420px] w-full overflow-hidden border-b border-outline-variant md:h-[480px]">
      {movie.posterUrl ? (
        <img src={movie.posterUrl} alt="" className="h-full w-full scale-110 object-cover opacity-60 blur-sm" />
      ) : (
        <div className="h-full w-full bg-[radial-gradient(ellipse_at_70%_30%,#4a090d,#0f0f14_65%)]" />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/60 to-transparent"
      />

      <div className="absolute inset-0 mx-auto flex max-w-7xl items-end px-4 pb-10 sm:px-6 md:pb-12">
        <div className="flex max-w-xl flex-col gap-4">
          <MovieInfo movie={movie} />
          <h2 className="font-headline text-display-sm md:text-display-lg">{movie.title}</h2>
          <p className="line-clamp-3 text-body-md text-on-surface-container md:text-body-lg">{movie.synopsis}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <ButtonLink to={`/movies/${movie.id}`} size="lg">
              <TicketIcon className="h-5 w-5" />
              Buy tickets
            </ButtonLink>
            {from !== null && (
              <span className="text-body-sm text-on-surface-muted">
                Showtimes from{' '}
                <strong className="font-mono tabular-nums text-on-surface">{formatMoney(from)} MXN</strong>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
