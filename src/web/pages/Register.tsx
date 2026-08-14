import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { AuthShell } from '@/web/components/AuthShell'
import { serviceCategories } from '@/superadmin/data/services'
import type { AccountRole } from '@/common/utils/kyc'
import type { FormEvent } from 'react'

const roles: {
  value: AccountRole
  icon: string
  title: string
  tagline: string
  points: string[]
}[] = [
  {
    value: 'customer',
    icon: '🛍️',
    title: 'I need services',
    tagline: 'Get things done at home',
    points: ['Browse & book trusted services', 'Track bookings in one place', 'Unlock plan perks after KYC'],
  },
  {
    value: 'provider',
    icon: '🧑‍🔧',
    title: 'I provide services',
    tagline: 'Earn from your skills',
    points: ['Receive booking requests', 'Manage your earnings', 'Get verified to go live'],
  },
]

export function Register() {
  const navigate = useNavigate()
  const [role, setRole] = useState<AccountRole | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState('Nepal')
  const [categoryId, setCategoryId] = useState('')
  const [experienceYears, setExperienceYears] = useState('')
  const [city, setCity] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const valid = name.trim() !== '' && email.includes('@') && password.length >= 6 && password === confirm && accepted

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (!role) {
      setError('Choose how you want to use Sewa Direct — customer or service provider.')
      return
    }
    if (!name.trim() || !email.includes('@')) {
      setError('Please enter your name and a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    if (!accepted) {
      setError('Please accept the terms to continue.')
      return
    }
    if (role === 'provider' && !categoryId) {
      setError('Pick your primary service category to continue.')
      return
    }
    setSubmitting(true)
    window.setTimeout(() => {
      localStorage.setItem(
        'sewa-direct:account',
        JSON.stringify({
          name: name.trim(),
          email,
          phone,
          country,
          plan: 'Free',
          role,
          categoryId: role === 'provider' ? categoryId : undefined,
          experienceYears: role === 'provider' ? experienceYears.trim() || undefined : undefined,
          city: city.trim() || undefined,
          createdAt: new Date().toISOString(),
        }),
      )
      navigate(role === 'provider' ? '/provider/kyc' : '/user/kyc')
    }, 700)
  }

  return (
    <AuthShell
      title={role ? (role === 'provider' ? 'Create your provider account' : 'Create your customer account') : 'Join Sewa Direct'}
      subtitle={
        role
          ? role === 'provider'
            ? 'Set up your service profile — you will verify your identity right after.'
            : 'Free to join. You will verify your identity right after to unlock your plan.'
          : 'Two profiles, one platform — choose the one that fits you.'
      }
      footer={
        <>
          <p>
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary-700 hover:underline">Sign in</Link>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            By creating an account you agree to our Terms of Service and Privacy Policy.
          </p>
        </>
      }
    >
      {!role ? (
        <div className="space-y-3">
          {roles.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setRole(item.value)}
              className="group w-full rounded-2xl border border-line bg-white p-5 text-left transition-all hover:border-primary-400 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-2xl">{item.icon}</span>
                  <div>
                    <p className="text-base font-semibold text-ink group-hover:text-primary-700">{item.title}</p>
                    <p className="text-xs text-muted">{item.tagline}</p>
                  </div>
                </div>
                <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-primary-700 group-hover:bg-primary-600 group-hover:text-white">
                  Choose →
                </span>
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                {item.points.map((point) => (
                  <li key={point} className="flex items-center gap-1">
                    <span className="text-primary-600">✓</span> {point}
                  </li>
                ))}
              </ul>
            </button>
          ))}
          <p className="pt-1 text-center text-xs text-muted">
            Registered as the other role?{' '}
            <Link to="/login" className="font-medium text-primary-700 hover:underline">Sign in instead</Link>
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <button
            type="button"
            onClick={() => setRole(null)}
            className="flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
          >
            ← {role === 'provider' ? 'I provide services' : 'I need services'}
          </button>
          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              autoComplete="name"
              placeholder="e.g. Anup Thapa"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <Input
            label="Phone"
            type="tel"
            autoComplete="tel"
            placeholder="e.g. 98XXXXXXXX"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Country"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              options={[
                { value: 'Nepal', label: '🇳🇵 Nepal' },
                { value: 'India', label: '🇮🇳 India' },
              ]}
            />
          </div>
          <div>
            <p className="text-xs leading-relaxed text-muted">
              💡 No subscription needed to register — you start on the <span className="font-medium text-ink">Free tier</span>{' '}
              {role === 'provider'
                ? '(1 service portal, 1 team member).'
                : '(book & browse any service).'}{' '}
              Choose a subscription plan anytime after creating your account, from your dashboard.
            </p>
          </div>
          {role === 'provider' ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
              <p className="text-xs font-semibold text-emerald-800">Service profile</p>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Primary service category"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  options={serviceCategories.map((category) => ({ value: category.id, label: `${category.icon} ${category.name}` }))}
                />
                <Input
                  label="Years of experience"
                  value={experienceYears}
                  onChange={(event) => setExperienceYears(event.target.value)}
                  placeholder="e.g. 5"
                />
                <Input
                  label="City / service area"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="e.g. Kathmandu"
                />
              </div>
            </div>
          ) : null}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="6+ characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <Input
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </div>
          <label className="flex items-start gap-2 text-sm text-muted">
            <input
              type="checkbox"
              className="mt-0.5 h-3.5 w-3.5 accent-primary-600"
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
            />
            <span>
              I agree to the <span className="font-medium text-primary-700">Terms of Service</span> and{' '}
              <span className="font-medium text-primary-700">Privacy Policy</span>.
            </span>
          </label>
          <Button type="submit" className="w-full" size="lg" loading={submitting} disabled={!valid}>
            {role === 'provider' ? 'Create provider account' : 'Create customer account'}
          </Button>
          <p className="rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
            Free tier · {country} market ·{' '}
            {role === 'provider' ? 'KYC unlocks your provider profile and booking requests.' : 'KYC unlocks your plan benefits.'}
          </p>
        </form>
      )}
    </AuthShell>
  )
}