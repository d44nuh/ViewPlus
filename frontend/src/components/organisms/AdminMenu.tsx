import { NavLink } from 'react-router-dom'
import { ADMIN_ITEMS } from '../../conf/navigation'

// US-07: side menu of the administration (tabs on phones)
export function AdminMenu() {
  return (
    <nav aria-label="Administration" className="flex gap-1 overflow-x-auto p-3 md:sticky md:top-16 md:flex-col md:p-4">
      {ADMIN_ITEMS.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `inline-flex shrink-0 items-center gap-3 rounded-sm px-4 py-2.5 text-label-lg ${
              isActive
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-muted hover:bg-surface-container hover:text-on-surface'
            }`
          }
        >
          <Icon className="h-5 w-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
