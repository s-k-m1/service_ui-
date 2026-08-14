import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { AuthShell } from '@/web/components/AuthShell'
import type { FormEvent } from 'react'

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (!email.includes('@')) {
      setError('Enter a valid email address.')
      return
    }
    setSubmitting(true)
    window.setTimeout(() => {
      setSent(true)
      setSubmitting(false)
    }, 700)
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we will send you a secure reset link."
      footer={
        <>
          <p>
            Remembered it?{' '}
            <Link to="/login" className="font-medium text-primary-700 hover:underline">Back to sign in</Link>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            The link expires in 30 minutes. No account?{' '}
            <Link to="/register" className="font-medium text-primary-700 hover:underline">Create one</Link>.
          </p>
        </>
      }
    >
      {sent ? (
        <div className="rounded-2xl border border-line bg-white p-8 text-center">
          <span className="text-5xl">📬</span>
          <h2 className="mt-4 text-lg font-semibold text-ink">Check your inbox</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            If an account exists for <span className="font-medium text-ink">{email}</span>, a reset link is on its way.
            It takes under a minute to arrive.
          </p>
          <Link to="/login" className="mt-6 inline-block">
            <Button variant="secondary">Back to sign in</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Button type="submit" className="w-full" size="lg" loading={submitting}>
            Send reset link
          </Button>
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            Can’t access your email? Contact 24/7 support at hello@sewadirect.com and we will verify your identity
            another way.
          </p>
        </form>
      )}
    </AuthShell>
  )
}