import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../conf/navigation'
import { Brand } from '../atoms/Brand'

function linkClass({ isActive }: { isActive: boolean }) {
  return `whitespace-nowrap border-b-2 py-5 text-label-lg ${
    isActive ? 'border-primary text-on-background' : 'border-transparent text-on-surface-muted hover:text-on-background'
  }`
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 sm:px-6">
        <Brand />
        <nav aria-label="Main" className="flex items-center gap-6 overflow-x-auto">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
