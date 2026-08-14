import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { serviceCategories } from '@/superadmin/data/services'
import { geoStates, geoDistricts, geoCities } from '@/superadmin/data/geo'
import {
  loadAccount,
  saveKycSubmission,
  latestSubmissionOf,
  rejectionReasonOf,
  decisionOf,
} from '@/common/utils/kyc'
import type { AccountRole, KycSubmission } from '@/common/utils/kyc'
import { humanize } from '@/common/utils/status'
import type { PlanTier } from '@/common/types'

const DOC_TYPES: Record<string, string[]> = {
  Nepal: ['Citizenship Card', 'Passport'],
  India: ['Aadhaar Card', 'PAN Card', 'Passport'],
}

const ROLE_COPY = {
  customer: {
    eyebrow: 'Customer verification',
    title: 'Complete your KYC to unlock your services',
    subtitle: 'Verify your identity to activate full {plan} plan benefits.',
    perkBadge: 'Unlocks after KYC',
    reviewLines: [
      'Your documents were submitted for review.',
      'Our country team is verifying identity documents — most reviews complete within 48 hours.',
      'You can browse services while verified status unlocks full plan benefits, cashback and priority dispatch.',
    ],
    verifiedTitle: 'You are verified, {name}!',
    verifiedBody:
      'Your documents checked out. The full {plan} plan is now unlocked — cashback, priority dispatch and exclusive provider offers are all active on your account.',
    rejectedBody:
      'Fix the issue above and resubmit your documents. Your {plan} plan stays frozen until verification passes — previous submission: {doc}.',
    backTo: '/user',
    backLabel: 'Back to dashboard',
  },
  provider: {
    eyebrow: 'Service provider verification',
    title: 'Complete your KYC to unlock your services',
    subtitle: 'Verify your identity and service profile to start receiving booking requests.',
    perkBadge: 'Unlocks after KYC',
    reviewLines: [
      'Your provider documents were submitted for review.',
      'Our country team is verifying your identity and service profile — most reviews complete within 48 hours.',
      'Once verified, your profile becomes visible to customers and you can accept bookings.',
    ],
    verifiedTitle: 'Welcome aboard, {name}!',
    verifiedBody:
      'You are now a verified service provider. Your profile is visible to customers, booking requests arrive in your dashboard and your {plan} plan benefits are active.',
    rejectedBody:
      'Fix the issue above and resubmit your documents. Your provider profile stays hidden until verification passes — previous submission: {doc}.',
    backTo: '/provider',
    backLabel: 'Back to provider dashboard',
  },
} as const

export function KycOnboarding({ role }: { role: AccountRole }) {
  const account = loadAccount()
  const copy = ROLE_COPY[role]
  const [refresh, setRefresh] = useState(0)
  const [resubmitting, setResubmitting] = useState(false)
  const [submission, setSubmission] = useState<KycSubmission | null | undefined>(undefined)

  useEffect(() => {
    setSubmission(account ? latestSubmissionOf(account.email) : null)
    setResubmitting(false)
  }, [account, refresh])

  if (!account) {
    return (
      <div className="px-6 py-12 sm:px-10">
        <Card className="mx-auto max-w-lg">
          <CardBody className="text-center">
            <span className="text-4xl">🗂️</span>
            <h2 className="mt-3 text-lg font-semibold text-ink">No account found</h2>
            <p className="mt-1 text-sm text-muted">Create an account to complete KYC and unlock your services.</p>
            <Link to="/register" className="mt-5 inline-block">
              <Button>Create account</Button>
            </Link>
          </CardBody>
        </Card>
      </div>
    )
  }

  if (submission) {
    const decision = decisionOf(submission.id)

    if (decision === 'verified' || submission.status === 'verified') {
      return <VerifiedPanel account={account} copy={copy} />
    }

    const rejected = decision === 'rejected' || submission.status === 'rejected'
    if (rejected && !resubmitting) {
      return <RejectedPanel submission={submission} account={account} copy={copy} onResubmit={() => setResubmitting(true)} />
    }

    if (!rejected && !resubmitting) {
      return (
        <StatusPanel
          icon="🕐"
          title={role === 'provider' ? 'Provider review in progress' : 'KYC under review'}
          tone="warning"
          lines={copy.reviewLines}
          account={account}
        />
      )
    }
  }

  return (
    <div className="px-6 py-10 sm:px-10">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold text-ink">KYC & Documents</h1>
          {resubmitting ? <Badge tone="danger">Resubmitting</Badge> : <Badge tone="danger">Required</Badge>}
        </div>
        <p className="mt-1 text-sm text-muted">{copy.subtitle.replace('{plan}', account.plan)}</p>
      </div>

      <PlanNote plan={account.plan} badge={copy.perkBadge} />

      <KycForm account={account} role={role} onSubmitted={() => setRefresh((prev) => prev + 1)} />
    </div>
  )
}

function PlanNote({ plan, badge }: { plan: PlanTier; badge: string }) {
  const perks: Record<string, string[]> = {
    Free: ['Browse all services', 'Instant booking'],
    Bronze: ['Priority booking', '2 free annual services checkups', 'Email support'],
    Silver: ['Everything in Bronze', '5% cashback on bookings', 'Dedicated support line'],
    Golden: ['Everything in Silver', '10% cashback', 'Same-day priority dispatch', 'Exclusive provider offers'],
    Platinum: ['Everything in Golden', '15% cashback', 'Free home assistance visits', 'Annual maintenance plan'],
    Diamond: ['Everything in Platinum', '20% cashback', '24/7 concierge', 'Enterprise account manager'],
  }

  return (
    <Card className="mb-6 bg-gradient-to-br from-primary-50 to-primary-100">
      <CardBody>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ink">{plan} plan benefits</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              {(perks[plan] ?? perks.Free).map((perk) => (
                <li key={perk} className="flex items-center gap-1">
                  <span className="text-primary-600">✓</span> {perk}
                </li>
              ))}
            </ul>
          </div>
          <Badge tone="warning">{badge}</Badge>
        </div>
      </CardBody>
    </Card>
  )
}

const KYC_STEPS = [
  { label: 'Personal details' },
  { label: 'Temporary address' },
  { label: 'Permanent address' },
  { label: 'Identity document' },
  { label: 'Review & submit' },
]

interface AddressState {
  state: string
  district: string
  city: string
  street: string
  ward: string
  landmark: string
}

const emptyAddress: AddressState = { state: '', district: '', city: '', street: '', ward: '', landmark: '' }

function KycForm({
  account,
  role,
  onSubmitted,
}: {
  account: { name: string; email: string; phone?: string; country: string; plan: PlanTier; city?: string }
  role: AccountRole
  onSubmitted: () => void
}) {
  const country = account.country === 'India' ? 'India' : 'Nepal'
  const countryId = country === 'India' ? 'in' : 'np'
  const [step, setStep] = useState(0)
  const [name, setName] = useState(account.name)
  const [dob, setDob] = useState('')
  const [gender, setGender] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [experienceYears, setExperienceYears] = useState('')
  const [city, setCity] = useState(account.city ?? '')
  const [temp, setTemp] = useState<AddressState>(emptyAddress)
  const [perm, setPerm] = useState<AddressState>(emptyAddress)
  const [permSameAsTemp, setPermSameAsTemp] = useState(false)
  const [docType, setDocType] = useState(DOC_TYPES[country][0])
  const [docNumber, setDocNumber] = useState('')
  const [issueDate, setIssueDate] = useState('')
  const [expiry, setExpiry] = useState('')
  const [note, setNote] = useState('')
  const [front, setFront] = useState<{ name: string; size: number; preview: string } | null>(null)
  const [back, setBack] = useState<{ name: string; size: number; preview: string } | null>(null)
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const states = geoStates.filter((state) => state.countryId === countryId)
  const districts = geoDistricts.filter((district) => district.stateId === temp.state)
  const cities = geoCities.filter((cityItem) => cityItem.districtId === temp.district)

  const setTempField = <K extends keyof AddressState>(key: K, value: AddressState[K]) =>
    setTemp((prev) => ({ ...prev, [key]: value }))
  const setPermField = <K extends keyof AddressState>(key: K, value: AddressState[K]) =>
    setPerm((prev) => ({ ...prev, [key]: value }))

  const addressValid = (address: AddressState) =>
    address.state !== '' && address.district !== '' && address.city !== '' && address.street.trim() !== ''

  const stepValid = (index: number): boolean => {
    switch (index) {
      case 0:
        return name.trim() !== '' && dob !== '' && gender !== '' && (role === 'customer' || categoryId !== '')
      case 1:
        return addressValid(temp)
      case 2:
        return permSameAsTemp || addressValid(perm)
      case 3:
        return docNumber.trim() !== '' && issueDate !== '' && front !== null && back !== null
      case 4:
        return consent
      default:
        return true
    }
  }

  const next = () => {
    setError('')
    if (!stepValid(step)) {
      setError(
        step === 0
          ? 'Complete your date of birth, gender and required profile fields to continue.'
          : step === 1 || step === 2
            ? 'Fill in state, district, city and street for the address.'
            : step === 3
              ? 'Enter the document number, issue date and attach both sides of the document.'
              : 'Please accept the declaration to submit.',
      )
      return
    }
    setStep((prev) => Math.min(prev + 1, KYC_STEPS.length - 1))
  }

  const goBack = () => {
    setError('')
    setStep((prev) => Math.max(prev - 1, 0))
  }

  const pickFile =
    (which: 'front' | 'back') => (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (!file) return
      const meta = { name: file.name, size: file.size, preview: URL.createObjectURL(file) }
      if (which === 'front') setFront(meta)
      else setBack(meta)
    }

  const handleSubmit = () => {
    setError('')
    if (!stepValid(4)) {
      setError('Please accept the declaration before submitting.')
      return
    }
    setSubmitting(true)
    window.setTimeout(() => {
      const finalPerm = permSameAsTemp ? { ...temp, sameAsTemp: true } : perm
      const submission: KycSubmission = {
        id: `kyc-${Date.now()}`,
        email: account.email,
        name: name.trim(),
        country: country as 'Nepal' | 'India',
        plan: account.plan,
        role,
        categoryId: role === 'provider' ? categoryId : undefined,
        experienceYears: role === 'provider' ? experienceYears : undefined,
        city: city.trim() || undefined,
        dob,
        gender,
        temporaryAddress: temp,
        permanentAddress: finalPerm,
        docType,
        docNumber: docNumber.trim(),
        issueDate,
        expiry,
        frontFile: front?.name ?? '',
        frontSize: front?.size ?? 0,
        backFile: back?.name ?? '',
        backSize: back?.size ?? 0,
        note: note.trim(),
        submittedAt: new Date().toISOString().slice(0, 10),
        status: 'pending',
      }
      saveKycSubmission(submission)
      setSubmitting(false)
      onSubmitted()
    }, 800)
  }

  return (
    <Card>
      <CardBody>
        <div className="mb-6">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-ink">Identity verification</h2>
            <Badge tone="info">Step {step + 1} of {KYC_STEPS.length}</Badge>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {KYC_STEPS.map((item, index) => {
              const done = index < step || (index === step && step === KYC_STEPS.length - 1)
              const active = index === step
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => index < step && setStep(index)}
                  className={
                    'flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ' +
                    (active
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : done
                        ? 'border-primary-300 bg-primary-50 text-primary-700'
                        : 'border-line bg-surface text-muted')
                  }
                >
                  <span>{done && !active ? '✓' : index + 1}</span>
                  {item.label}
                </button>
              )
            })}
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-primary-600 transition-all"
              style={{ width: `${((step + 1) / KYC_STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        {error ? <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}

        {step === 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Full name (as on document)" value={name} onChange={(event) => setName(event.target.value)} />
            <Input label="Country" value={country} disabled />
            <Input label="Email" value={account.email} disabled />
            <Input label="Phone (from registration)" value={account.phone ?? ''} disabled />
            <Input label="Date of birth" type="date" value={dob} onChange={(event) => setDob(event.target.value)} />
            <Select
              label="Gender"
              value={gender}
              onChange={(event) => setGender(event.target.value)}
              options={[
                { value: '', label: 'Select gender' },
                { value: 'Male', label: 'Male' },
                { value: 'Female', label: 'Female' },
                { value: 'Other', label: 'Other' },
              ]}
            />
            {role === 'provider' ? (
              <>
                <Select
                  label="Primary service category"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  options={serviceCategories.map((category) => ({ value: category.id, label: category.name }))}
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
              </>
            ) : null}
          </div>
        ) : null}

        {step === 1 || step === 2 ? (
          <div className="space-y-4">
            {step === 2 ? (
              <label className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-primary-600"
                  checked={permSameAsTemp}
                  onChange={(event) => setPermSameAsTemp(event.target.checked)}
                />
                Permanent address is same as temporary address
              </label>
            ) : null}
            {permSameAsTemp && step === 2 ? (
              <div className="rounded-xl border border-primary-200 bg-primary-50 p-4 text-sm">
                <p className="font-medium text-ink">Permanent address = temporary address</p>
                <p className="mt-1 text-xs text-muted">
                  {temp.street}, {temp.ward}, {temp.city} — {temp.district}, {geoStates.find((state) => state.id === temp.state)?.name}, {country}
                  {temp.landmark ? ` · Landmark: ${temp.landmark}` : ''}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="State / Province"
                  value={step === 1 ? temp.state : perm.state}
                  onChange={(event) =>
                    step === 1
                      ? setTemp({ ...emptyAddress, state: event.target.value })
                      : setPerm({ ...emptyAddress, state: event.target.value })
                  }
                  options={states.map((state) => ({ value: state.id, label: state.name }))}
                />
                <Select
                  label="District"
                  value={step === 1 ? temp.district : perm.district}
                  onChange={(event) =>
                    step === 1 ? setTempField('district', event.target.value) : setPermField('district', event.target.value)
                  }
                  options={districts.map((district) => ({ value: district.id, label: district.name }))}
                />
                <Select
                  label="City / Municipality"
                  value={step === 1 ? temp.city : perm.city}
                  onChange={(event) =>
                    step === 1 ? setTempField('city', event.target.value) : setPermField('city', event.target.value)
                  }
                  options={cities.map((cityItem) => ({ value: cityItem.id, label: cityItem.name }))}
                />
                <Input
                  label={country === 'India' ? 'PIN / ZIP code' : 'Ward No.'}
                  value={step === 1 ? temp.ward : perm.ward}
                  onChange={(event) =>
                    step === 1 ? setTempField('ward', event.target.value) : setPermField('ward', event.target.value)
                  }
                  placeholder={country === 'India' ? 'e.g. 110001' : 'e.g. 16'}
                />
                <Input
                  label="Street / Tole"
                  value={step === 1 ? temp.street : perm.street}
                  onChange={(event) =>
                    step === 1 ? setTempField('street', event.target.value) : setPermField('street', event.target.value)
                  }
                  placeholder={country === 'India' ? 'e.g. MG Road, Block C' : 'e.g. Thamel Marg'}
                />
                <Input
                  label="Landmark (optional)"
                  value={step === 1 ? temp.landmark : perm.landmark}
                  onChange={(event) =>
                    step === 1 ? setTempField('landmark', event.target.value) : setPermField('landmark', event.target.value)
                  }
                  placeholder="e.g. Near City Mall"
                />
              </div>
            )}
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Document type"
                value={docType}
                onChange={(event) => setDocType(event.target.value)}
                options={DOC_TYPES[country].map((type) => ({ value: type, label: type }))}
              />
              <Input
                label="Document number"
                value={docNumber}
                onChange={(event) => setDocNumber(event.target.value)}
                placeholder={country === 'Nepal' ? 'e.g. 12-345-678' : 'e.g. XXXX XXXX 1234'}
              />
              <Input label="Issue date" type="date" value={issueDate} onChange={(event) => setIssueDate(event.target.value)} />
              <Input label="Expiry (optional)" type="date" value={expiry} onChange={(event) => setExpiry(event.target.value)} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <UploadBox label={`Front side — ${docType}`} hint="Clear scan or photo, corners visible" file={front} onPick={pickFile('front')} />
              <UploadBox label="Back side" hint="Reverse of the document" file={back} onPick={pickFile('back')} />
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SummaryBlock title="Personal details">
                <SummaryRow label="Full name" value={name} />
                <SummaryRow label="Email / phone" value={`${account.email} · ${account.phone ?? '—'}`} />
                <SummaryRow label="DOB / gender" value={`${dob} · ${gender}`} />
                <SummaryRow label="Country" value={country} />
                {role === 'provider' ? (
                  <>
                    <SummaryRow label="Primary category" value={serviceCategories.find((item) => item.id === categoryId)?.name ?? '—'} />
                    <SummaryRow label="Experience" value={experienceYears ? `${experienceYears} years` : '—'} />
                    <SummaryRow label="Service area" value={city || '—'} />
                  </>
                ) : null}
              </SummaryBlock>
              <SummaryBlock title="Addresses">
                <SummaryRow label="Temporary" value={addressLine(temp, country)} />
                <SummaryRow label="Permanent" value={permSameAsTemp ? 'Same as temporary' : addressLine(perm, country)} />
              </SummaryBlock>
              <SummaryBlock title="Identity document">
                <SummaryRow label="Document" value={`${docType} · ${docNumber}`} />
                <SummaryRow label="Issue / expiry" value={`${issueDate} · ${expiry || '—'}`} />
                <SummaryRow label="Uploads" value={`${front?.name ?? '—'} + ${back?.name ?? '—'}`} />
              </SummaryBlock>
            </div>

            <label className="mb-1.5 block text-sm font-medium text-ink">Note for reviewer (optional)</label>
            <textarea
              value={note}
              rows={3}
              onChange={(event) => setNote(event.target.value)}
              placeholder="e.g. Name order on the card matches my profile…"
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />

            <label className="flex items-start gap-2 text-sm text-ink">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-primary-600"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
              />
              <span>
                I confirm that the personal details and addresses above are true, and the uploaded documents belong to
                me. I understand that false information may lead to rejection or account suspension.
              </span>
            </label>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-xs text-muted">
            Step {step + 1} of {KYC_STEPS.length} — submitting creates a review in the Super Admin KYC queue.
          </p>
          <div className="flex items-center gap-2">
            {step > 0 ? (
              <Button variant="secondary" onClick={goBack}>Back</Button>
            ) : null}
            {step < KYC_STEPS.length - 1 ? (
              <Button onClick={next}>Continue</Button>
            ) : (
              <Button onClick={handleSubmit} loading={submitting}>
                Submit for review
              </Button>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

function addressLine(address: AddressState, country: string): string {
  if (!address.street) return '—'
  const stateName = geoStates.find((state) => state.id === address.state)?.name ?? ''
  return `${address.street}, ${address.ward}, ${geoCities.find((city) => city.id === address.city)?.name ?? ''} — ${geoDistricts.find((district) => district.id === address.district)?.name ?? ''}, ${stateName}, ${country}`
}

function SummaryBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{title}</p>
      <div className="space-y-1.5">{children}</div>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-2 text-sm">
      <span className="shrink-0 text-xs text-muted">{label}</span>
      <span className="text-right font-medium text-ink">{value}</span>
    </div>
  )
}

function UploadBox({
  label,
  hint,
  file,
  onPick,
}: {
  label: string
  hint: string
  file: { name: string; size: number; preview: string } | null
  onPick: (event: React.ChangeEvent<HTMLInputElement>) => void
}) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink">{label}</p>
      <label className="block cursor-pointer overflow-hidden rounded-xl border border-dashed border-line bg-surface transition-colors hover:border-primary-400">
        {file ? (
          <div className="relative">
            <img src={file.preview} alt={label} className="h-40 w-full object-cover" />
            <span className="absolute right-2 bottom-2 rounded bg-black/60 px-2 py-0.5 text-[11px] text-white">
              {file.name} · {(file.size / 1024).toFixed(0)} KB
            </span>
          </div>
        ) : (
          <div className="flex h-40 flex-col items-center justify-center text-center">
            <span className="text-3xl">📎</span>
            <p className="mt-2 text-sm font-medium text-ink">Upload {label.toLowerCase()}</p>
            <p className="mt-0.5 px-4 text-xs text-muted">{hint}</p>
          </div>
        )}
        <input type="file" accept="image/*" className="hidden" onChange={onPick} />
      </label>
    </div>
  )
}

function StatusPanel({
  icon,
  title,
  tone,
  lines,
  account,
}: {
  icon: string
  title: string
  tone: 'warning' | 'success'
  lines: readonly string[]
  account: { name: string; plan: string }
}) {
  return (
    <div className="px-6 py-12 sm:px-10">
      <Card className="mx-auto max-w-xl">
        <CardBody className="text-center">
          <span className="text-5xl">{icon}</span>
          <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2>
          <Badge tone={tone} className="mt-2">{humanize(tone === 'warning' ? 'pending' : 'verified')}</Badge>
          <div className="mt-4 space-y-2 text-left">
            {lines.map((line) => (
              <p key={line} className="text-sm leading-relaxed text-muted">• {line}</p>
            ))}
          </div>
          <div className="mt-6 border-t border-line pt-4 text-xs text-muted">
            Signed in as <span className="font-medium text-ink">{account.name}</span> · {account.plan} plan
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

function VerifiedPanel({
  account,
  copy,
}: {
  account: { name: string; plan: string }
  copy: (typeof ROLE_COPY)[AccountRole]
}) {
  return (
    <div className="px-6 py-12 sm:px-10">
      <Card className="mx-auto max-w-xl">
        <CardBody className="text-center">
          <span className="text-5xl">✅</span>
          <h2 className="mt-4 text-lg font-semibold text-ink">{copy.verifiedTitle.replace('{name}', account.name.split(' ')[0])}</h2>
          <Badge tone="success" className="mt-2">KYC verified</Badge>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {copy.verifiedBody.replace('{plan}', account.plan)}
          </p>
          <Link to={copy.backTo} className="mt-6 inline-block">
            <Button>{copy.backLabel}</Button>
          </Link>
        </CardBody>
      </Card>
    </div>
  )
}

function RejectedPanel({
  submission,
  account,
  copy,
  onResubmit,
}: {
  submission: KycSubmission
  account: { name: string; plan: string }
  copy: (typeof ROLE_COPY)[AccountRole]
  onResubmit: () => void
}) {
  const reason = rejectionReasonOf(submission.id)
  return (
    <div className="px-6 py-12 sm:px-10">
      <Card className="mx-auto max-w-xl">
        <CardBody className="text-center">
          <span className="text-5xl">⚠️</span>
          <h2 className="mt-4 text-lg font-semibold text-ink">KYC was rejected</h2>
          <Badge tone="danger" className="mt-2">Rejected</Badge>
          {reason ? (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-left text-sm text-red-700">
              <span className="font-semibold">Reviewer note: </span>
              {reason}
            </p>
          ) : null}
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {copy.rejectedBody.replace('{plan}', account.plan).replace('{doc}', submission.frontFile || submission.docType)}
          </p>
          <Button className="mt-6" onClick={onResubmit}>Resubmit documents</Button>
        </CardBody>
      </Card>
    </div>
  )
}
