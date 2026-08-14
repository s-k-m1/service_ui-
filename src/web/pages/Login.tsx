import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Badge } from '@/common/components/ui/Badge'
import { AuthShell } from '@/web/components/AuthShell'
import { SUPERADMIN_BASE } from '@/superadmin/config/paths'
import { loadAccount } from '@/common/utils/kyc'
import { cn } from '@/common/utils/cn'
import type { FormEvent } from 'react'

type SignInTarget = 'customer' | 'provider' | 'console'

const targets: { value: SignInTarget; icon: string; label: string; hint: string }[] = [
  { value: 'customer', icon: '🛍️', label: 'Customer', hint: 'Book & track services' },
  { value: 'provider', icon: '🧑‍🔧', label: 'Provider', hint: 'Serve customers' },
  { value: 'console', icon: '🗂️', label: 'Console', hint: 'Admin workspaces' },
]

export function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [target, setTarget] = useState<SignInTarget>('customer')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (!email.includes('@') || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.')
      return
    }
    setSubmitting(true)
    window.setTimeout(() => {
      localStorage.setItem('sewa-direct:session', JSON.stringify({ email, signedInAt: new Date().toISOString() }))
      if (target === 'console') {
        navigate(SUPERADMIN_BASE)
        return
      }
      if (target === 'provider') {
        navigate(loadAccount()?.role === 'provider' ? '/provider' : '/provider/kyc')
        return
      }
      navigate('/user')
    }, 700)
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your workspace — customers, providers and admins all sign in here."
      footer={
        <>
          <p>
            New to Sewa Direct?{' '}
            <Link to="/register" className="font-medium text-primary-700 hover:underline">Create an account</Link>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Demo tip: any email + 6-character password works. Pick the workspace you want to enter before signing in.
          </p>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-3 gap-2">
          {targets.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTarget(item.value)}
              className={cn(
                'rounded-xl border px-2 py-2.5 text-center transition-colors',
                target === item.value
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-line bg-white hover:border-primary-300',
              )}
            >
              <span className="block text-lg leading-none">{item.icon}</span>
              <span className={cn('mt-1 block text-xs font-semibold', target === item.value ? 'text-primary-700' : 'text-ink')}>
                {item.label}
              </span>
              <span className="mt-0.5 block text-[10px] text-muted">{item.hint}</span>
            </button>
          ))}
        </div>
        {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}
        <Input
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-ink">Password</label>
            <Link to="/forgot-password" className="text-xs font-medium text-primary-700 hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="pr-10"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded px-1.5 text-sm text-muted hover:text-ink"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" className="h-3.5 w-3.5 accent-primary-600" defaultChecked />
          Remember me on this device
        </label>
        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Enter {targets.find((item) => item.value === target)?.label} workspace
        </Button>
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="text-xs text-muted">or continue with</span>
          <span className="h-px flex-1 bg-line" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="secondary" onClick={() => setEmail('skm@sewadirect.app')}>
            🌐 Google
          </Button>
          <Button type="button" variant="secondary" onClick={() => setEmail('skm@sewadirect.app')}>
            📱 Phone
          </Button>
        </div>
        <div className="rounded-xl bg-surface p-3">
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <Badge tone="info">Console</Badge>
            Operator area? Choose Console above and you will land on the Super Admin command center.
          </p>
        </div>
      </form>
    </AuthShell>
  )
}