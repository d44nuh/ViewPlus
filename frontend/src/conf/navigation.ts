import { ClockIcon, FilmIcon, QrCodeIcon, Squares2X2Icon } from '@heroicons/react/24/outline'

// Links of the top bar; each story adds its own
export const NAV_ITEMS: { to: string; label: string; access: 'public' | 'auth' | 'admin' }[] = [
  { to: '/', label: 'Movies', access: 'public' },
  { to: '/tickets', label: 'My tickets', access: 'auth' },
  { to: '/purchases', label: 'My purchases', access: 'auth' },
  { to: '/admin', label: 'Administration', access: 'admin' },
]

// Side menu of the administration (US-07 onwards)
export const ADMIN_ITEMS = [
  { to: '/admin/movies', label: 'Movies', Icon: FilmIcon },
  { to: '/admin/auditoriums', label: 'Auditoriums', Icon: Squares2X2Icon },
  { to: '/admin/showtimes', label: 'Showtimes', Icon: ClockIcon },
  { to: '/admin/validate', label: 'Validate tickets', Icon: QrCodeIcon },
]

