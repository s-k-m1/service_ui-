import { useState } from 'react'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { faqs, supportChannels } from '@/superadmin/data/support'
import { cn } from '@/common/utils/cn'

export function Help() {
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0].q)

  return (
    <div className="px-6 py-8 sm:px-10">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Help & Support</h1>
      <p className="mt-1 text-sm text-muted">We usually reply within a few hours.</p>

      <section className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {supportChannels.map((channel) => (
          <Card key={channel.id}>
            <CardBody className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">{channel.label}</p>
              <p className="text-sm font-semibold text-ink">{channel.value}</p>
              <p className="text-xs text-muted">{channel.description}</p>
            </CardBody>
          </Card>
        ))}
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardBody>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-ink">Frequently asked questions</p>
              <Badge tone="info">{faqs.length} questions</Badge>
            </div>
            <div className="space-y-2">
              {faqs.map((faq) => {
                const expanded = openFaq === faq.q
                return (
                  <div key={faq.q} className="overflow-hidden rounded-xl border border-line">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(expanded ? null : faq.q)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                    >
                      <span className="text-sm font-medium text-ink">{faq.q}</span>
                      <span className={cn('shrink-0 text-muted transition-transform', expanded && 'rotate-180')}>▾</span>
                    </button>
                    {expanded ? <p className="border-t border-line px-4 py-3 text-sm leading-relaxed text-muted">{faq.a}</p> : null}
                  </div>
                )
              })}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <p className="mb-3 text-sm font-semibold text-ink">Still stuck?</p>
            <p className="text-sm leading-relaxed text-muted">
              Send us a message from the app or write to support@sewadirect.app with your booking reference.
              Our team is available Monday to Saturday, 9:00 – 19:00 IST/NPT.
            </p>
            <button className="mt-4 rounded-xl bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700">
              Start live chat
            </button>
          </CardBody>
        </Card>
      </section>
    </div>
  )
}