import { useState } from 'react'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Select } from '@/common/components/ui/Select'
import { Modal } from '@/common/components/ui/Modal'
import { billOf, billNumber } from '@/common/utils/billing'
import type { CustomerCoupon } from '@/common/utils/billing'
import { formatMoney } from '@/common/utils/format'
import type { Booking } from '@/common/types'

export function InvoiceModal({
  booking,
  country,
  customer,
  coupons,
  onApplyCoupon,
  onClose,
}: {
  booking: Booking
  country: 'Nepal' | 'India'
  customer: string
  coupons: CustomerCoupon[]
  onApplyCoupon: (code: string | null) => void
  onClose: () => void
}) {
  const [appliedCode, setAppliedCode] = useState('')
  const applied = coupons.find((coupon) => coupon.code === appliedCode)
  const bill = billOf(booking, country, applied)
  const taxLabel = country === 'India' ? 'GST (18%)' : 'VAT (13%)'
  const cancelled = booking.status === 'cancelled'

  const apply = (code: string) => {
    setAppliedCode(code)
    onApplyCoupon(code || null)
  }

  return (
    <Modal open onClose={onClose} title={`Bill · ${billNumber(booking)}`} size="lg">
      <div className="rounded-2xl border border-line bg-white">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-base font-bold text-white">S</span>
            <div>
              <p className="text-sm font-semibold text-ink">Sewa Direct Private Limited</p>
              <p className="text-[11px] text-muted">Bookings, billing & wallet · support@sewadirect.app</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-base font-semibold text-ink">{billNumber(booking)}</p>
            <p className="text-[11px] text-muted">Issued {booking.createdAt}</p>
            <Badge tone={cancelled ? 'danger' : booking.status === 'paid' || booking.status === 'completed' ? 'success' : 'warning'} className="mt-1">
              {cancelled ? 'Cancelled — no charge' : booking.status === 'paid' ? 'Paid' : 'Pending'}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-b border-line p-5 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold text-muted">BILL TO</p>
            <p className="mt-1 text-sm font-semibold text-ink">{customer}</p>
            <p className="text-xs text-muted">{country} · Sewa Direct customer</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-muted">BILL FROM</p>
            <p className="mt-1 text-sm font-semibold text-ink">Sewa Direct Marketplace</p>
            <p className="text-xs text-muted">
              {country === 'India' ? 'Mumbai, Maharashtra' : 'Kathmandu, Bagmati'} · GST/VAT registered
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-left text-[11px] text-muted">
              <th className="p-3 font-semibold">Service</th>
              <th className="p-3 font-semibold">Provider</th>
              <th className="p-3 text-right font-semibold">Scheduled</th>
              <th className="p-3 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line">
              <td className="p-3">
                <p className="font-medium text-ink">{booking.service}</p>
                <p className="text-[11px] text-muted">{booking.id} · {booking.category}</p>
              </td>
              <td className="p-3 text-muted">{booking.provider || 'Awaiting quote'}</td>
              <td className="p-3 text-right text-muted">{booking.scheduledAt}</td>
              <td className="p-3 text-right font-medium text-ink">{formatMoney(booking.amount, bill.currency)}</td>
            </tr>
          </tbody>
        </table>
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2">
          <div>
            {cancelled ? (
              <p className="text-xs text-muted">This booking was cancelled — no payment is due.</p>
            ) : coupons.length > 0 ? (
              <div>
                <p className="text-xs font-semibold text-muted">APPLY COUPON</p>
                <Select
                  className="mt-1.5"
                  value={appliedCode}
                  onChange={(event) => apply(event.target.value)}
                  options={[
                    { value: '', label: 'No coupon' },
                    ...coupons.map((coupon) => ({ value: coupon.code, label: `${coupon.code} — ${coupon.title}` })),
                  ]}
                />
              </div>
            ) : (
              <p className="text-xs text-muted">Keep completing services to earn discount coupons.</p>
            )}
          </div>

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatMoney(bill.subtotal, bill.currency)}</span>
            </div>
            {bill.discount > 0 ? (
              <div className="flex justify-between text-green-700">
                <span>Coupon discount {applied?.code}</span>
                <span>−{formatMoney(bill.discount, bill.currency)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-muted">
              <span>{taxLabel}</span>
              <span>{formatMoney(bill.tax, bill.currency)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-ink">
              <span>Total due</span>
              <span>{formatMoney(bill.total, bill.currency)}</span>
            </div>
          </div>
        </div>

        {!cancelled && (booking.status === 'paid' || booking.status === 'completed') ? (
          <div className="border-t border-line bg-emerald-50/60 p-4 text-xs text-emerald-800">
            <span className="font-semibold">✓ Paid in full</span> — thank you for booking with Sewa Direct. This bill also
            counts toward your rewards milestones.
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-4">
          <p className="text-[11px] text-muted">
            Payment: {booking.status === 'paid' || booking.status === 'completed' ? 'Paid by card / wallet' : 'Due on completion'} · Terms: payments protected until job completion.
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => window.print()}>🖨️ Print bill</Button>
            <Button size="sm" onClick={onClose}>Close</Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}