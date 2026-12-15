import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { LockClosedIcon } from '@heroicons/react/24/outline'
import { Brand } from '../components/atoms/Brand'
import { Alert } from '../components/molecules/Alert'
import { errorMessage, errorStatus } from '../conf/Api'
import { LoginForm } from '../features/auth/components/LoginForm'
import { login } from '../features/auth/services/auth.service'
import { useAuthStore } from '../features/auth/store/authStore'

// US-01: sign in. The lockout after 5 attempts is decided by the backend (423).
export function LoginPage() {
  const user = useAuthStore((state) => state.user)
  const saveSession = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<unknown>(null)

  // Only paths of this site are accepted as the place to return to
  const next = params.get('next')
  const target = next && next.startsWith('/') && !next.startsWith('//') ? next : '/'

  if (user) return <Navigate to={target} replace />

  async function handleLogin(email: string, password: string) {
    setSending(true)
    setError(null)
    try {
      const result = await login(email, password)
      saveSession(result.token, result.user)
      navigate(target, { replace: true })
    } catch (err) {
      setError(err)
      setSending(false)
    }
  }

  const locked = errorStatus(error) === 423

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* Soft red glow behind the card, like a projector light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(229,9,20,0.18),transparent_60%)]"
      />
      <main className="relative z-10 flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Brand size="lg" />
          <p className="text-body-md text-on-surface-muted">Your direct ticket to the big screen</p>
        </div>

        <section className="flex flex-col gap-6 rounded-md border border-outline-variant bg-surface p-6 shadow-2xl sm:p-8">
          <header className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md">Sign in</h1>
            <p className="text-body-md text-on-surface-muted">Sign in to buy tickets and check your showtimes.</p>
          </header>

          {locked ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-md border border-error bg-error-container p-4 text-on-error-container"
            >
              <LockClosedIcon className="h-6 w-6 shrink-0 text-error" />
              <div className="flex flex-col gap-1">
                <span className="text-label-lg">Account temporarily locked after too many failed attempts</span>
                <span className="text-body-sm opacity-90">For your security, wait 15 minutes before trying again.</span>
              </div>
            </div>
          ) : (
            error !== null && <Alert kind="error">{errorMessage(error)}</Alert>
          )}

          <LoginForm sending={sending} hasError={error !== null} onSubmit={handleLogin} />

          <footer className="flex flex-col gap-2 border-t border-outline-variant pt-4 text-center text-body-md text-on-surface-muted">
            <p>
              New to ViewPlus?{' '}
              <Link to="/register" className="font-semibold text-on-surface hover:text-secondary">
                Create account
              </Link>
            </p>
            <p>
              Just browsing?{' '}
              <Link to="/" className="font-semibold text-on-surface hover:text-secondary">
                See movies
              </Link>
            </p>
          </footer>
        </section>
      </main>
    </div>
  )
}
