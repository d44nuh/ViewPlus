import { useState } from 'react'
import type { FormEvent } from 'react'
import { EnvelopeIcon, EyeIcon, EyeSlashIcon, LockClosedIcon } from '@heroicons/react/24/outline'
import { Button } from '../../../components/atoms/Button'
import { Input } from '../../../components/atoms/Input'
import { FormField } from '../../../components/molecules/FormField'

type RegisterFormProps = {
  sending: boolean
  onSubmit: (email: string, password: string) => void
}

// Same password rules as the backend: 8 to 72 characters, with a letter and a number
function passwordProblem(password: string): string | null {
  if (password.length < 8) return 'Use at least 8 characters.'
  if (password.length > 72) return 'Use 72 characters or fewer.'
  if (!/[A-Za-z]/.test(password)) return 'Add at least one letter.'
  if (!/\d/.test(password)) return 'Add at least one number.'
  return null
}

// Sign up form; the page decides what to do with the data
export function RegisterForm({ sending, onSubmit }: RegisterFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [tried, setTried] = useState(false)

  const problem = passwordProblem(password)
  const mismatch = confirm !== password

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setTried(true)
    if (problem || mismatch) return
    onSubmit(email, password)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <FormField id="email" label="Email">
        <div className="relative flex items-center">
          <EnvelopeIcon className="pointer-events-none absolute left-3.5 h-5 w-5 text-on-surface-muted" />
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@email.com"
            required
            className="pl-10"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
      </FormField>

      <FormField
        id="password"
        label="Password"
        hint={tried && problem ? undefined : '8 or more characters, with at least one letter and one number.'}
      >
        <div className="relative flex items-center">
          <LockClosedIcon className="pointer-events-none absolute left-3.5 h-5 w-5 text-on-surface-muted" />
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Create a password"
            required
            className="pl-10 pr-12"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button
            type="button"
            className="absolute right-2 rounded-sm p-2 text-on-surface-muted hover:text-on-surface"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
          </button>
        </div>
        {tried && problem && (
          <p role="alert" className="mt-1 text-body-sm text-error">
            {problem}
          </p>
        )}
      </FormField>

      <FormField
        id="confirm"
        label="Confirm password"
        hint={tried && mismatch ? 'The passwords do not match.' : undefined}
      >
        <div className="relative flex items-center">
          <LockClosedIcon className="pointer-events-none absolute left-3.5 h-5 w-5 text-on-surface-muted" />
          <Input
            id="confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repeat your password"
            required
            className="pl-10"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
        </div>
        {tried && mismatch && (
          <p role="alert" className="mt-1 text-body-sm text-error">
            The passwords do not match.
          </p>
        )}
      </FormField>

      <Button type="submit" size="lg" className="mt-2 w-full" disabled={sending || !email || !password || !confirm}>
        {sending ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  )
}
