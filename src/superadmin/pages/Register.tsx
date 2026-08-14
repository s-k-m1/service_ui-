import { useState } from 'react'
import { href } from '@/superadmin/config/paths'
import { Link } from 'react-router-dom'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { addRegistration } from '@/superadmin/data/registrations'
import type { RegistrationDraft } from '@/superadmin/data/registrations'
import { citiesOf, districtsOf, statesOf } from '@/superadmin/data/geo'
import { managedTiers } from '@/superadmin/data/packages'
import { plans } from '@/superadmin/data/finance'
import type { RegistrationRole } from '@/common/types/registration'

const roleOptions: { value: RegistrationRole; label: string; note: string }[] = [
  { value: 'Provider', label: 'Service Provider', note: 'Offer services on the marketplace' },
  { value: 'Business', label: 'Business / Organization', note: 'Company or enterprise account' },
  { value: 'Admin', label: 'Package Admin', note: 'Manage a package subscription for others' },
]

export function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<RegistrationRole>('Provider')
  const [countryCode, setCountryCode] = useState<'np' | 'in'>('in')
  const [stateId, setStateId] = useState('')
  const [districtId, setDistrictId] = useState('')
  const [cityId, setCityId] = useState('')
  const [tier, setTier] = useState('Golden')
  const [submitted, setSubmitted] = useState<RegistrationDraft | null>(null)

  const states = statesOf(countryCode)
  const districts = stateId ? districtsOf(stateId) : []
  const cities = districtId ? citiesOf(districtId) : []

  const countryName = countryCode === 'in' ? 'India' : 'Nepal'
  const stateName = states.find((s) => s.id === stateId)?.name ?? ''
  const cityName = cities.find((c) => c.id === cityId)?.name ?? ''
  const plan = plans.find((p) => p.name === tier)

  const canSubmit = name.trim() && email.includes('@') && phone.trim() && stateId && cityId

  const handleSubmit = () => {
    if (!canSubmit) return
    const draft: RegistrationDraft = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      role,
      countryCode,
      country: countryName,
      state: stateName,
      city: cityName,
      package: tier,
    }
    addRegistration(draft)
    setSubmitted(draft)
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4">
        <div className="w-full max-w-lg rounded-2xl border border-line bg-white p-8 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-xl">✓</span>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-ink">Registration received</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            <span className="font-medium text-ink">{submitted.name}</span> registered as a{' '}
            <span className="font-medium text-ink">{submitted.role}</span> with the{' '}
            <span className="font-medium text-ink">{submitted.package}</span> package
            {submitted.city ? ` in ${submitted.city}, ${submitted.state}, ${submitted.country}` : ''}.
          </p>
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3">
            <Badge tone="info">Auto-routed</Badge>
            <p className="text-xs text-primary-900">
              Request was automatically routed to the <span className="font-semibold">{submitted.country}</span>{' '}
              dashboard (scope: {submitted.countryCode === 'in' ? '🇮🇳 India' : '🇳🇵 Nepal'}) and is now{' '}
              <span className="font-semibold">pending Super Admin approval</span>.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to={href(submitted.countryCode === 'in' ? '/countries/in' : '/countries/np')}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-primary-600 px-4 text-sm font-medium text-white transition-colors hover:bg-primary-700"
            >
              View {submitted.country} dashboard
            </Link>
            <Link
              to={href('/superadmin')}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink transition-colors hover:bg-surface"
            >
              Super Admin approval queue
            </Link>
            <button
              onClick={() => setSubmitted(null)}
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg px-4 text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              Register another
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-2.5 px-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-base font-bold text-white">
            S
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">Sewa Direct Registration</p>
            <p className="truncate text-[11px] text-muted">Join the Local Service Marketplace</p>
          </div>
          <Link
            to={href('/')}
            className="ml-auto text-xs font-medium text-muted transition-colors hover:text-ink"
          >
            Back to admin →
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-3xl grid-cols-1 gap-6 px-4 py-10 lg:grid-cols-[1fr_280px]">
        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h1 className="text-lg font-semibold tracking-tight text-ink">Create your account</h1>
          <p className="mt-1 text-sm text-muted">
            Pick your country and city — your request is auto-routed to that country&apos;s dashboard for Super Admin approval.
          </p>

          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Full name" placeholder="e.g. Rohit Malhotra" value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <Input label="Phone" placeholder="+91 / +977…" value={phone} onChange={(e) => setPhone(e.target.value)} />

            <div>
              <p className="mb-2 text-sm font-medium text-ink">I want to register as</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {roleOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer flex-col rounded-xl border p-3 transition-colors ${
                      role === option.value ? 'border-primary-500 bg-primary-50' : 'border-line hover:border-primary-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      className="sr-only"
                      checked={role === option.value}
                      onChange={() => setRole(option.value)}
                    />
                    <span className="text-sm font-semibold text-ink">{option.label}</span>
                    <span className="mt-0.5 text-[11px] leading-snug text-muted">{option.note}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Country"
                value={countryCode}
                onChange={(e) => {
                  setCountryCode(e.target.value as 'np' | 'in')
                  setStateId('')
                  setDistrictId('')
                  setCityId('')
                }}
                options={[
                  { value: 'in', label: '🇮🇳 India' },
                  { value: 'np', label: '🇳🇵 Nepal' },
                ]}
              />
              <Select
                label="State / Province"
                value={stateId}
                onChange={(e) => {
                  setStateId(e.target.value)
                  setDistrictId('')
                  setCityId('')
                }}
                options={[
                  { value: '', label: 'Select state…', },
                  ...states.map((state) => ({ value: state.id, label: state.name })),
                ]}
              />
              <Select
                label="District"
                value={districtId}
                onChange={(e) => {
                  setDistrictId(e.target.value)
                  setCityId('')
                }}
                options={[
                  { value: '', label: 'Select district…', },
                  ...districts.map((district) => ({ value: district.id, label: district.name })),
                ]}
              />
              <Select
                label="City / Municipality"
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
                options={[
                  { value: '', label: 'Select city…', },
                  ...cities.map((city) => ({ value: city.id, label: city.name })),
                ]}
              />
            </div>

            <Select
              label={role === 'Admin' ? 'Package to buy' : 'Requested package'}
              value={tier}
              onChange={(e) => setTier(e.target.value)}
              options={managedTiers.map((t) => {
                const p = plans.find((plan) => plan.name === t)!
                return { value: t, label: `${t} — ${p.priceMonthly === 0 ? 'Free' : `$${p.priceMonthly}/mo`}` }
              })}
            />

            {role === 'Admin' && plan ? (
              <div className="rounded-xl border border-primary-200 bg-primary-50 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{plan.name} package</span>
                  <span className="font-semibold text-ink">
                    {plan.priceMonthly === 0 ? 'Free' : `$${plan.priceMonthly}/mo`}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-muted">
                  <span>Commission</span>
                  <span className="font-medium text-ink">{plan.commissionRate}% per sale</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-muted">
                  <span>Visibility boost</span>
                  <span className="font-medium text-ink">{plan.visibility}%</span>
                </div>
                <p className="mt-2 border-t border-primary-200 pt-2 text-xs text-primary-900">
                  Buying this package requires <span className="font-semibold">Super Admin approval</span>. Provisioned
                  as a 30-day trial after approval.
                </p>
              </div>
            ) : null}

            <div className="rounded-xl border border-line bg-surface p-3 text-xs text-muted">
              By submitting you agree that your request will be reviewed by the Sewa Direct Super Admin and the{' '}
              <span className="font-medium text-ink">{countryName}</span> dashboard. Approved{' '}
              {role === 'Admin' ? 'package admins' : role === 'Business' ? 'business accounts' : 'provider accounts'}{' '}
              are provisioned with a 30-day trial of the <span className="font-medium text-ink">{tier}</span> package.
            </div>

            <Button className="w-full" disabled={!canSubmit} onClick={handleSubmit}>
              {role === 'Admin' ? 'Buy package & submit for approval' : 'Submit registration request'}
            </Button>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Auto-routing preview</p>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted">Country</span>
                <span className="font-medium text-ink">
                  {countryCode === 'in' ? '🇮🇳 India' : '🇳🇵 Nepal'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">State</span>
                <span className="font-medium text-ink">{stateName || '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">City</span>
                <span className="font-medium text-ink">{cityName || '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Role</span>
                <span className="font-medium text-ink">{role}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Package</span>
                <span className="font-medium text-ink">{tier}</span>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-primary-50 px-3 py-2.5 text-xs leading-relaxed text-primary-900">
              Routes to the <span className="font-semibold">{countryName} dashboard</span> queue → approval by{' '}
              <span className="font-semibold">Mr. SKM</span>.
            </div>
            {plan?.features ? (
              <ul className="mt-3 space-y-1">
                {plan.features.slice(0, 4).map((feature) => (
                  <li key={feature} className="flex items-center gap-1.5 text-xs text-muted">
                    <span className="text-emerald-500">✓</span> {feature}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </aside>
      </main>
    </div>
  )
}
