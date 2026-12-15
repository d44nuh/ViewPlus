import { NavLink, useNavigate } from 'react-router-dom'
import { ArrowRightStartOnRectangleIcon, UserIcon } from '@heroicons/react/24/outline'
import { NAV_ITEMS } from '../../conf/navigation'
import { useAuthStore } from '../../features/auth/store/authStore'
import { Brand } from '../atoms/Brand'
import { Button } from '../atoms/Button'
import { ButtonLink } from '../atoms/ButtonLink'

function linkClass({ isActive }: { isActive: boolean }) {
  return `whitespace-nowrap border-b-2 py-5 text-label-lg ${
    isActive ? 'border-primary text-on-background' : 'border-transparent text-on-surface-muted hover:text-on-background'
  }`
}

export function Header() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  // Links for everyone, for signed-in users and for administrators
  const links = NAV_ITEMS.filter(
    (item) =>
      item.access === 'public' ||
      (item.access === 'auth' && user) ||
      (item.access === 'admin' && user?.role === 'ADMINISTRATOR'),
  )

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-8">
          <Brand />
          <nav aria-label="Main" className="flex items-center gap-6 overflow-x-auto">
            {links.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        {user ? (
          <div className="flex items-center gap-2">
            <span className="hidden max-w-48 truncate rounded-full border border-outline-variant bg-surface px-3 py-1.5 text-label-md sm:inline">
              {user.email}
            </span>
            <Button variant="ghost" size="sm" aria-label="Sign out" title="Sign out" onClick={handleLogout}>
              <ArrowRightStartOnRectangleIcon className="h-5 w-5" />
            </Button>
          </div>
        ) : (
          <ButtonLink to="/login" size="sm">
            <UserIcon className="h-4 w-4" />
            Sign in
          </ButtonLink>
        )}
      </div>
    </header>
  )
}
