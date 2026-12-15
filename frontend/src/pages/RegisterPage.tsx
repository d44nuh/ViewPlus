import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Brand } from '../components/atoms/Brand'
import { Alert } from '../components/molecules/Alert'
import { errorMessage, errorStatus } from '../conf/Api'
import { RegisterForm } from '../features/auth/components/RegisterForm'
import { register } from '../features/auth/services/auth.service'
import { useAuthStore } from '../features/auth/store/authStore'

// Sign up: customers create their own account and are signed in right away.
// Administrator accounts are only created with "npm run seed" in the backend.
export function RegisterPage() {
  const user = useAuthStore((state) => state.user)
  const saveSession = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<unknown>(null)

  if (user) return <Navigate to="/" replace />

  async function handleRegister(email: string, password: string) {
    setSending(true)
    setError(null)
    try {
      const result = await register(email, password)
      saveSession(result.token, result.user)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err)
      setSending(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* Soft red glow behind the card, like the sign in screen */}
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
            <h1 className="font-headline text-headline-md">Create account</h1>
            <p className="text-body-md text-on-surface-muted">Sign up to buy tickets and keep them on your phone.</p>
          </header>

          {error !== null && (
            <Alert kind="error">
              {errorStatus(error) === 409 ? (
                <>
                  That email already has an account.{' '}
                  <Link to="/login" className="font-semibold underline">
                    Sign in
                  </Link>
                </>
              ) : (
                errorMessage(error)
              )}
            </Alert>
          )}

          <RegisterForm sending={sending} onSubmit={handleRegister} />

          <footer className="border-t border-outline-variant pt-4 text-center text-body-md text-on-surface-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-on-surface hover:text-secondary">
              Sign in
            </Link>
          </footer>
        </section>
      </main>
    </div>
  )
}
