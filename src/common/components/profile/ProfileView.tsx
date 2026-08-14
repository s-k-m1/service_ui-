import { Link } from 'react-router-dom'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Avatar } from '@/common/components/ui/Avatar'
import { loadAccount, kycStatusOf } from '@/common/utils/kyc'
import { serviceLimitOf, memberLimitOf } from '@/common/utils/plans'
import { humanize } from '@/common/utils/status'
import { cn } from '@/common/utils/cn'

export function KycStatusBanner({
  kycUrl,
  workspace,
  className,
}: {
  kycUrl: string
  workspace: 'customer' | 'provider'
  className?: string
}) {
  const account = loadAccount()
  if (!account) return null
  const status = kycStatusOf(account.email)

  if (status === 'verified') {
    return (
      <div className={cn('flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green-200 bg-green-50 px-4 py-3', className)}>
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-lg">✅</span>
          <div>
            <p className="text-sm font-semibold text-green-800">You're verified</p>
            <p className="text-xs text-green-700">
              {workspace === 'provider'
                ? 'Your profile is visible to customers — booking requests are now open.'
                : 'Your full plan benefits, cashback and priority dispatch are active.'}
            </p>
          </div>
        </div>
        <Badge tone="success">KYC verified</Badge>
      </div>
    )
  }

  const pending = status === 'pending'
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3',
        pending ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-full text-lg',
            pending ? 'bg-amber-100' : 'bg-red-100',
          )}
        >
          {pending ? '🕐' : '🔒'}
        </span>
        <div>
          <p className={cn('text-sm font-semibold', pending ? 'text-amber-800' : 'text-red-800')}>
            Complete your KYC to unlock your {workspace === 'provider' ? 'services' : 'service benefits'}
          </p>
          <p className={cn('text-xs', pending ? 'text-amber-700' : 'text-red-700')}>
            {pending
              ? 'Your documents are under review — most verifications finish within 48 hours.'
              : workspace === 'provider'
                ? 'Verify your identity and service profile to start receiving booking requests.'
                : 'Verify your identity to activate full plan benefits, cashback and priority dispatch.'}
          </p>
        </div>
      </div>
      <Link to={kycUrl}>
        <Button size="sm" variant={pending ? 'secondary' : 'danger'}>
          {pending ? 'Track review' : 'Complete KYC now'}
        </Button>
      </Link>
    </div>
  )
}

export function ProfileView({
  workspace,
  kycUrl,
}: {
  workspace: 'customer' | 'provider'
  kycUrl: string
}) {
  const account = loadAccount()
  if (!account) {
    return (
      <div className="px-6 py-12 sm:px-10">
        <Card className="mx-auto max-w-lg">
          <CardBody className="text-center">
            <span className="text-4xl">👤</span>
            <h2 className="mt-3 text-lg font-semibold text-ink">No account found</h2>
            <p className="mt-1 text-sm text-muted">Create an account to set up your profile.</p>
            <Link to="/register" className="mt-5 inline-block">
              <Button>Create account</Button>
            </Link>
          </CardBody>
        </Card>
      </div>
    )
  }

  const status = kycStatusOf(account.email)
  const statusMeta =
    status === 'verified'
      ? { label: 'KYC verified', tone: 'success' as const }
      : status === 'pending'
        ? { label: 'KYC pending', tone: 'warning' as const }
        : status === 'rejected'
          ? { label: 'KYC rejected', tone: 'danger' as const }
          : { label: 'KYC not started', tone: 'info' as const }

  return (
    <div className="px-6 py-10 sm:px-10">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">My profile</h1>
      <p className="mt-1 text-sm text-muted">
        {workspace === 'provider'
          ? 'Your public service provider profile — visible to customers after KYC verification.'
          : 'Your customer account, plan and verification status.'}
      </p>

      <div className="mt-5 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardBody>
            <div className="flex items-center gap-4">
              <Avatar name={account.name} size="xl" />
              <div>
                <p className="text-base font-semibold text-ink">{account.name}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                  <Badge tone="info">{account.plan} plan</Badge>
                  <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                </div>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">Email</dt>
                <dd className="mt-0.5 font-medium text-ink">{account.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Phone</dt>
                <dd className="mt-0.5 font-medium text-ink">{account.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Country</dt>
                <dd className="mt-0.5 font-medium text-ink">{account.country}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Member since</dt>
                <dd className="mt-0.5 font-medium text-ink">{account.createdAt}</dd>
              </div>
              {workspace === 'provider' ? (
                <>
                  <div>
                    <dt className="text-xs text-muted">Primary category</dt>
                    <dd className="mt-0.5 font-medium text-ink">{account.categoryId ? humanize(account.categoryId) : '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Experience</dt>
                    <dd className="mt-0.5 font-medium text-ink">{account.experienceYears ? `${account.experienceYears} years` : '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Service area</dt>
                    <dd className="mt-0.5 font-medium text-ink">{account.city || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Service portals</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {(() => {
                        try {
                          const enrolled = JSON.parse(localStorage.getItem('sewa-direct:provider-categories') ?? '[]') as string[]
                          return `${Math.max(enrolled.length, account.categoryId ? 1 : 0)} of ${serviceLimitOf(account.plan)}`
                        } catch {
                          return `1 of ${serviceLimitOf(account.plan)}`
                        }
                      })()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Team members</dt>
                    <dd className="mt-0.5 font-medium text-ink">{memberLimitOf(account.plan)} seats</dd>
                  </div>
                </>
              ) : null}
            </dl>
          </CardBody>
        </Card>

        <div className="space-y-4">
          <KycStatusBanner kycUrl={kycUrl} workspace={workspace} />
          <Card>
            <CardBody>
              <p className="text-sm font-semibold text-ink">{humanize(status)}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {status === 'verified'
                  ? 'Identity documents verified by the country team. Everything is unlocked.'
                  : status === 'pending'
                    ? 'Documents submitted and awaiting review in the Super Admin queue.'
                    : status === 'rejected'
                      ? 'Your previous submission was rejected — review the note and resubmit documents.'
                      : 'No documents submitted yet. KYC unlocks your full account benefits.'}
              </p>
              {status !== 'verified' ? (
                <Link to={kycUrl} className="mt-4 inline-block">
                  <Button size="sm">{status === 'pending' ? 'View review status' : 'Go to KYC & Documents'}</Button>
                </Link>
              ) : null}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}
