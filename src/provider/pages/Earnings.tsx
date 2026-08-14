import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { serviceCategories } from '@/superadmin/data/services'
import { bookings } from '@/superadmin/data/bookings'
import { transactions } from '@/superadmin/data/finance'
import { loadAccount, kycStatusOf } from '@/common/utils/kyc'
import { formatMoney } from '@/common/utils/format'

export function Earnings() {
  const account = loadAccount()
  const verified = account ? kycStatusOf(account.email) === 'verified' : false
  const category = account?.categoryId ? serviceCategories.find((item) => item.id === account.categoryId) : undefined
  const currency = account?.country === 'India' ? 'INR' : 'NPR'

  const completed = bookings.filter(
    (booking) => booking.category === category?.name && ['paid', 'completed', 'reviewed', 'confirmed', 'started'].includes(booking.status),
  )
  const gross = completed.reduce((sum, booking) => sum + booking.amount, 0)
  const fee = Math.round(gross * 0.1)
  const net = gross - fee

  const history = transactions
    .filter((transaction) => transaction.type === 'booking_payment' || transaction.type === 'payout')
    .slice(0, 6)

  return (
    <div className="px-6 py-10 sm:px-10">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Earnings</h1>
      <p className="mt-1 text-sm text-muted">Track your income, platform fees and payout history.</p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
          <CardBody>
            <p className="text-xs text-emerald-100">Available balance</p>
            <p className="mt-1 text-3xl font-semibold">{verified ? formatMoney(net, currency) : '—'}</p>
            <p className="mt-1 text-[11px] text-emerald-100">{verified ? 'Net of platform fees · pays out weekly' : 'Unlocks after KYC verification'}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-muted">Total earnings</p>
            <p className="mt-1 text-2xl font-semibold text-ink">{formatMoney(gross, currency)}</p>
            <p className="mt-1 text-[11px] text-muted">{completed.length} completed {completed.length === 1 ? 'job' : 'jobs'}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-muted">Platform fee (10%)</p>
            <p className="mt-1 text-2xl font-semibold text-ink">{formatMoney(fee, currency)}</p>
            <p className="mt-1 text-[11px] text-muted">Keep commissions low with higher plans</p>
          </CardBody>
        </Card>
      </div>

      {!verified ? (
        <Card className="mt-5 border-amber-200 bg-amber-50">
          <CardBody>
            <p className="text-sm font-semibold text-amber-800">🔒 Earnings history is locked</p>
            <p className="mt-1 text-xs text-amber-700">
              Complete your KYC to have your balance tracked and payouts processed to your bank account.
            </p>
          </CardBody>
        </Card>
      ) : null}

      <Card className="mt-5">
        <CardBody>
          <h2 className="text-base font-semibold text-ink">Recent activity</h2>
          <div className="mt-3 divide-y divide-line">
            {history.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">{transaction.description}</p>
                  <p className="text-xs text-muted">{transaction.date}</p>
                </div>
                <Badge tone={transaction.status === 'success' ? 'success' : transaction.status === 'pending' ? 'warning' : 'danger'}>
                  {transaction.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  )
}