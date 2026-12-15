import { FilmIcon } from '@heroicons/react/24/outline'
import { ButtonLink } from '../components/atoms/ButtonLink'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-6 px-4 py-20 text-center">
      <FilmIcon className="h-14 w-14 text-on-surface-muted" />
      <h1 className="font-headline text-display-sm">This page does not exist</h1>
      <p className="text-body-lg text-on-surface-muted">Check the address or go back home.</p>
      <ButtonLink to="/">Go home</ButtonLink>
    </div>
  )
}
