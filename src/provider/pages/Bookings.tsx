import { useState } from 'react'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { serviceCategories } from '@/superadmin/data/services'
import { bookings } from '@/superadmin/data/bookings'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { loadAccount, kycStatusOf } from '@/common/utils/kyc'
import { formatMoney } from '@/common/utils/format'
import { bookingStatusTone, humanize } from '@/common/utils/status'

interface ProviderRequest {
  id: string
  customer: string
  service: string
  city: string
  scheduledAt: string
  amount: number
  status: 'requested' | 'accepted' | 'declined'
}

export function Bookings() {
  const account = loadAccount()
  const verified = account ? kycStatusOf(account.email) === 'verified' : false
  const category = account?.categoryId ? serviceCategories.find((item) => item.id === account.categoryId) : undefined
  const currency = account?.country === 'India' ? 'INR' : 'NPR'

  const seed = (): ProviderRequest[] =>
    bookings
      .filter((booking) => booking.category === category?.name)
      .slice(0, 5)
      .map((booking) => ({
        id: booking.id,
        customer: booking.customer,
        service: booking.service,
        city: booking.city,
        scheduledAt: booking.scheduledAt,
        amount: booking.amount,
        status: booking.status === 'cancelled' ? 'declined' : 'requested',
      }))

  const [requests, setRequests] = useLocalStorage<ProviderRequest[]>('sewa-direct:provider-requests', seed())
  const [refreshedAt, setRefreshedAt] = useState(0)

  const updateStatus = (id: string, status: ProviderRequest['status']) => {
    setRequests((prev) => prev.map((request) => (request.id === id ? { ...request, status } : request)))
  }

  if (!account) {
    return (
      <div className="px-6 py-12 sm:px-10">
        <Card className="mx-auto max-w-lg">
          <CardBody className="text-center">
            <span className="text-4xl">📅</span>
            <h2 className="mt-3 text-lg font-semibold text-ink">No provider account found</h2>
            <p className="mt-1 text-sm text-muted">Register as a service provider to receive booking requests.</p>
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="px-6 py-10 sm:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">My bookings</h1>
          <p className="mt-1 text-sm text-muted">
            {verified ? 'Accept or decline incoming service requests from customers.' : 'Booking requests unlock after KYC verification.'}
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={() => { setRequests(seed()); setRefreshedAt((prev) => prev + 1) }}>
          Refresh requests
        </Button>
      </div>

      <Card className="mt-5">
        <CardBody>
          <div className="divide-y divide-line">
            {!verified ? (
              <div className="py-10 text-center">
                <span className="text-4xl">🔒</span>
                <p className="mt-3 text-sm font-semibold text-ink">Booking requests are locked</p>
                <p className="mx-auto mt-1 max-w-md text-sm text-muted">
                  Complete your KYC verification to surface your profile to customers and start receiving requests in {category?.name ?? 'your category'}.
                </p>
              </div>
            ) : requests.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted">
                No requests at the moment{category ? ` in ${category.name}` : ''}. New requests appear here automatically.
              </p>
            ) : (
              requests.map((request) => (
                <div key={request.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="text-sm font-medium text-ink">{request.service}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {request.customer} · {request.city} · {request.scheduledAt} · {formatMoney(request.amount, currency)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={request.status === 'declined' ? 'danger' : bookingStatusTone[request.status]}>{humanize(request.status)}</Badge>
                    {request.status === 'requested' ? (
                      <>
                        <Button size="sm" onClick={() => updateStatus(request.id, 'accepted')}>Accept</Button>
                        <Button size="sm" variant="danger" onClick={() => updateStatus(request.id, 'declined')}>Decline</Button>
                      </>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardBody>
      </Card>

      <p className="mt-3 text-xs text-muted" key={refreshedAt}>Last refreshed {new Date().toLocaleTimeString()}</p>
    </div>
  )
}