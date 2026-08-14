import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/common/components/ui/Button'
import { Badge } from '@/common/components/ui/Badge'
import { Card, CardBody } from '@/common/components/ui/Card'
import { serviceCategories, servicesOf } from '@/superadmin/data/services'
import { formatCurrency } from '@/common/utils/format'
import { cn } from '@/common/utils/cn'

export function Services() {
  const [categoryId, setCategoryId] = useState('all')

  const services = useMemo(
    () =>
      serviceCategories.flatMap((cat) => servicesOf(cat.id)).filter(
        (service) => categoryId === 'all' || service.categoryId === categoryId,
      ),
    [categoryId],
  )

  return (
    <div>
      <section className="bg-primary-900 py-16 text-center">
        <div className="mx-auto max-w-3xl px-4">
          <Badge tone="neutral" className="border-white/20 bg-white/10 text-white">The full catalogue</Badge>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white">Every service your home needs</h1>
          <p className="mt-4 text-lg text-white/70">
            Fixed prices in NPR for Nepal, INR for India — no surprises, no haggling. {services.length} services live right now.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryId('all')}
            className={cn(
              'rounded-full border px-4 py-2 text-sm font-medium transition-colors',
              categoryId === 'all'
                ? 'border-primary-600 bg-primary-600 text-white'
                : 'border-line bg-white text-muted hover:text-ink',
            )}
          >
            All categories
          </button>
          {serviceCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryId(cat.id)}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                categoryId === cat.id
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-line bg-white text-muted hover:text-ink',
              )}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const cat = serviceCategories.find((c) => c.id === service.categoryId)
            return (
              <Card key={service.id} className="flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-md">
                <CardBody className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-xl"
                      style={{ backgroundColor: `${service.color}1a` }}
                    >
                      {cat?.icon ?? '🛠️'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-amber-500">★ {service.rating.toFixed(1)}</span>
                      <span className="text-xs text-muted">({service.jobs.toLocaleString()} jobs)</span>
                    </div>
                  </div>
                  <h3 className="mt-3 font-semibold text-ink">{service.name}</h3>
                  <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">{service.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {formatCurrency(service.basePrice)}
                        <span className="ml-1 text-xs font-normal text-muted">{service.perCountry.np.currency}</span>
                      </p>
                      <p className="text-xs text-muted">per job, both countries</p>
                    </div>
                    <Link to="/register">
                      <Button size="sm">Book now</Button>
                    </Link>
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </div>

        <div className="mt-12 rounded-2xl border border-line bg-white p-8 text-center">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Need something custom?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Quotes, recurring contracts and enterprise plans are handled by our country teams within 24 hours.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/contact">
              <Button>Request a quote</Button>
            </Link>
            <Link to="/register">
              <Button variant="secondary">Create account</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}