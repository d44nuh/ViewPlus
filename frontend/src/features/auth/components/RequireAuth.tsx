import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Alert } from '../../../components/molecules/Alert'
import { useAuthStore } from '../store/authStore'

// Screen that needs a session; with admin, it also needs the ADMINISTRATOR role.
// The real protection is in the backend: this only avoids showing useless screens.
export function RequireAuth({ admin = false, children }: { admin?: boolean; children: ReactNode }) {
  const user = useAuthStore((state) => state.user)
  const location = useLocation()

  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  }
  if (admin && user.role !== 'ADMINISTRATOR') {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        <Alert kind="error">This section is only for administrators.</Alert>
      </div>
    )
  }
  return children
}
