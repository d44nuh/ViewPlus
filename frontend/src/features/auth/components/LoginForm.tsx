import { useState } from 'react'
import type { FormEvent } from 'react'
import { EnvelopeIcon, EyeIcon, EyeSlashIcon, LockClosedIcon } from '@heroicons/react/24/outline'
import { Button } from '../../../components/atoms/Button'
import { Input } from '../../../components/atoms/Input'
import { FormField } from '../../../components/molecules/FormField'

type LoginFormProps = {
  sending: boolean
  hasError: boolean
  onSubmit: (email: string, password: string) => void
}

// US-01: presentation of the sign in form; the page decides what to do with the data
export function LoginForm({ sending, hasError, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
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
            className={`pl-10 ${hasError ? 'border-error' : ''}`}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
      </FormField>

      <FormField id="password" label="Password">
        <div className="relative flex items-center">
          <LockClosedIcon className="pointer-events-none absolute left-3.5 h-5 w-5 text-on-surface-muted" />
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            className={`pl-10 pr-12 ${hasError ? 'border-error' : ''}`}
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
      </FormField>

      <Button type="submit" size="lg" className="mt-2 w-full" disabled={sending || !email || !password}>
        {sending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  )
}
