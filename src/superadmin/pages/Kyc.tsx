import { useMemo, useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Avatar } from '@/common/components/ui/Avatar'
import { Modal } from '@/common/components/ui/Modal'
import { kycReviews } from '@/superadmin/data/ops'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { humanize } from '@/common/utils/status'
import { useScope } from '@/common/context/ScopeContext'
import { loadKycSubmissions } from '@/common/utils/kyc'
import type { KycSubmission } from '@/common/utils/kyc'
import type { KycReview } from '@/common/types'

const statusTone = {
  pending: 'warning',
  under_review: 'info',
  verified: 'success',
  rejected: 'danger',
} as const

type CommonReview = {
  id: string
  provider: string
  country: string
  docType: string
  submitted: string
  age: number
  status: KycReview['status']
  role?: 'customer' | 'provider'
}

export function Kyc() {
  const { country } = useScope()
  const [selected, setSelected] = useState<CommonReview | null>(null)
  const [rejection, setRejection] = useState('')
  const [decisions, setDecisions] = useLocalStorage<Record<string, string>>('sewa-direct:kyc-decisions', {})
  const [, setRejections] = useLocalStorage<Record<string, string>>('sewa-direct:kyc-rejections', {})

  const seedReviews = useMemo(
    () => (country ? kycReviews.filter((review) => review.country === country) : kycReviews),
    [country],
  )

  const submissions = useMemo(() => {
    const all = loadKycSubmissions()
    const scoped = country ? all.filter((item) => item.country === country) : all
    return scoped.map((item: KycSubmission): CommonReview => ({
      id: item.id,
      provider: item.name,
      country: item.country,
      docType: item.docType,
      submitted: item.submittedAt,
      age: Math.max(0, Math.floor((Date.now() - new Date(item.submittedAt).getTime()) / 86400000)),
      status: (decisions[item.id] ?? item.status) as KycReview['status'],
      role: item.role,
    }))
  }, [country, decisions])

  const reviews = [...submissions, ...(seedReviews as CommonReview[])]

  const decide = (review: CommonReview, status: string) => {
    setDecisions((prev) => ({ ...prev, [review.id]: status }))
    if (status === 'rejected' && rejection.trim()) {
      setRejections((prev) => ({ ...prev, [review.id]: rejection.trim() }))
    }
    setSelected(null)
    setRejection('')
  }

  const exportQueue = () => {
    const header = 'Applicant,Country,Document,Status,Submitted,Queue Age (days)'
    const lines = reviews.map((review) =>
      [review.provider, review.country, review.docType, humanize(decisions[review.id] ?? review.status), review.submitted, review.age]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(','),
    )
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'kyc-queue.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const isSubmission = (review: CommonReview) => review.id.startsWith('kyc-')

  return (
    <div>
      <PageHeader
        title="KYC Administration"
        description="User and provider identity verification — registrations on the public site land here the moment they're submitted."
        actions={<Button onClick={exportQueue}>Export queue</Button>}
      />

      <div className="mb-4 rounded-xl border border-line bg-white p-3 text-xs leading-relaxed text-muted">
        {submissions.length > 0
          ? `${submissions.length} new submission(s) from the public site waiting in the queue. Approve or reject — the applicant sees the decision instantly on their dashboard.`
          : 'No new public submissions yet — users who register with a plan and submit KYC will appear here.'}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reviews.map((review) => {
          const status = decisions[review.id] ?? review.status
          return (
            <Card key={review.id}>
              <CardBody>
                <div className="flex items-center gap-3">
                  <Avatar name={review.provider} size="md" />
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{review.provider}</p>
                    <p className="text-xs text-muted">{review.country} · Submitted {review.submitted}</p>
                  </div>
                  <span className="ml-auto">
                    <Badge tone={statusTone[status as KycReview['status']] ?? 'warning'}>
                      {humanize(status)}
                    </Badge>
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">Document type</span>
                    <span className="font-medium text-ink">{review.docType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Queue age</span>
                    <span className={`font-medium ${review.age > 3 ? 'text-red-600' : 'text-ink'}`}>
                      {review.age} days
                    </span>
                  </div>
                  {isSubmission(review) ? (
                    <div className="flex justify-between">
                      <span className="text-muted">Source</span>
                      <Badge tone="info">Public site</Badge>
                    </div>
                  ) : null}
                  {review.role ? (
                    <div className="flex justify-between">
                      <span className="text-muted">Profile</span>
                      <Badge tone={review.role === 'provider' ? 'success' : 'neutral'}>
                        {review.role === 'provider' ? '🧑‍🔧 Provider' : '🛍️ Customer'}
                      </Badge>
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 flex gap-2">
                  <Button size="sm" className="flex-1" onClick={() => setSelected(review)}>
                    {status === 'pending' ? 'Review documents' : 'Re-open review'}
                  </Button>
                </div>
              </CardBody>
            </Card>
          )
        })}
      </div>

      <Modal
        open={selected !== null}
        onClose={() => {
          setSelected(null)
          setRejection('')
        }}
        title={`KYC Review — ${selected?.provider ?? ''}`}
        size="lg"
        footer={
          <>
            <Button
              variant="danger"
              disabled={rejection.trim() === ''}
              onClick={() => selected && decide(selected, 'rejected')}
            >
              Reject with note
            </Button>
            <Button variant="secondary" onClick={() => setSelected(null)}>Request more info</Button>
            <Button onClick={() => selected && decide(selected, 'verified')}>Approve & verify</Button>
          </>
        }
      >
        {selected ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-line p-4">
                <p className="text-xs text-muted">Applicant</p>
                <p className="mt-1 font-medium text-ink">{selected.provider}</p>
                <p className="text-xs text-muted">{selected.country}</p>
                {isSubmission(selected) ? <Badge tone="info" className="mt-2">Public site registration</Badge> : null}
              </div>
              <div className="rounded-xl border border-line p-4">
                <p className="text-xs text-muted">Document</p>
                <p className="mt-1 font-medium text-ink">{selected.docType}</p>
                <p className="text-xs text-muted">Submitted {selected.submitted}</p>
              </div>
            </div>

            {isSubmission(selected) ? <SubmissionDetail id={selected.id} /> : null}

            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-line bg-surface text-sm text-muted">
              Document preview pane (image upload)
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Rejection note (required to reject)</label>
              <textarea
                value={rejection}
                rows={3}
                onChange={(event) => setRejection(event.target.value)}
                placeholder="e.g. Document number does not match the name on the profile…"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>

            <p className="rounded-lg bg-surface p-3 text-xs text-muted">
              Approving marks the review <span className="font-medium text-ink">verified</span> and the applicant sees
              their plan unlock on the customer dashboard. Rejections include the note above so they can resubmit.
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

function SubmissionDetail({ id }: { id: string }) {
  const submission = useMemo(() => loadKycSubmissions().find((item) => item.id === id), [id])
  if (!submission) return null
  return (
    <div className="rounded-xl border border-line bg-surface p-4 text-sm">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Submitted profile</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Detail label="Full name" value={submission.name} />
        <Detail label="Email" value={submission.email} />
        {submission.dob ? <Detail label="Date of birth" value={submission.dob} /> : null}
        {submission.gender ? <Detail label="Gender" value={submission.gender} /> : null}
        {submission.categoryId ? <Detail label="Service category" value={humanize(submission.categoryId)} /> : null}
        {submission.experienceYears ? <Detail label="Experience" value={`${submission.experienceYears} years`} /> : null}
        {submission.city ? <Detail label="Service area / city" value={submission.city} /> : null}
      </div>
      {submission.temporaryAddress ? (
        <div className="mt-3 grid grid-cols-1 gap-3 border-t border-line pt-3 sm:grid-cols-2">
          <Detail label="Temporary address" value={addressLine(submission.temporaryAddress, submission.country)} />
          <Detail
            label="Permanent address"
            value={
              submission.permanentAddress
                ? submission.permanentAddress.sameAsTemp
                  ? 'Same as temporary'
                  : addressLine(submission.permanentAddress, submission.country)
                : '—'
            }
          />
        </div>
      ) : null}
      <div className="mt-3 grid grid-cols-1 gap-3 border-t border-line pt-3 sm:grid-cols-2">
        <Detail label="Document number" value={submission.docNumber} />
        <Detail label="Issue date" value={submission.issueDate} />
        <Detail label="Expiry" value={submission.expiry || '—'} />
        <Detail label="Planned package" value={submission.plan} />
        <Detail label="Front upload" value={`${submission.frontFile} (${(submission.frontSize / 1024).toFixed(0)} KB)`} />
        <Detail label="Back upload" value={`${submission.backFile} (${(submission.backSize / 1024).toFixed(0)} KB)`} />
      </div>
      {submission.note ? (
        <p className="mt-3 rounded-lg bg-white p-2.5 text-xs text-muted">
          <span className="font-medium text-ink">Applicant note: </span>{submission.note}
        </p>
      ) : null}
    </div>
  )
}

function addressLine(
  address: { state: string; district: string; city: string; street: string; ward: string; landmark?: string },
  country: string,
): string {
  const bits = [address.street, address.ward || null, address.city, address.district, address.state, country].filter(Boolean)
  return bits.join(', ') + (address.landmark ? ` · Landmark: ${address.landmark}` : '')
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-0.5 font-medium break-all text-ink">{value}</p>
    </div>
  )
}