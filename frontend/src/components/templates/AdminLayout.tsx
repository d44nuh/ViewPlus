import type { ReactNode } from 'react'
import { AdminMenu } from '../organisms/AdminMenu'

// US-07: administration pages, with the side menu
export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="border-b border-outline-variant bg-surface md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <AdminMenu />
      </aside>
      <div className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">{children}</div>
      </div>
    </div>
  )
}
