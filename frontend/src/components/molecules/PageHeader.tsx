import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

interface PageHeaderProps {
  title: ReactNode
  subtitle?: ReactNode
  back?: string
  actions?: ReactNode
}

// Page title with an optional back arrow and actions on the right
export function PageHeader({ title, subtitle, back, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-3">
        {back && (
          <Link
            to={back}
            aria-label="Go back"
            className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-outline bg-surface hover:bg-surface-container"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </Link>
        )}
        <div className="min-w-0">
          <h1 className="font-headline text-display-sm sm:text-headline-lg md:text-display-sm">{title}</h1>
          {subtitle && <p className="mt-1 text-body-md text-on-surface-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  )
}
