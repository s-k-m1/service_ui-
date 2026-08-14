import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from '@/common/components/ui/Modal'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { cn } from '@/common/utils/cn'
import { galleryCategories, galleryItems, galleryImage } from '@/web/data'

export function Gallery() {
  const [filter, setFilter] = useState<string>('all')
  const [active, setActive] = useState<(typeof galleryItems)[number] | null>(null)

  const items = galleryItems.filter((item) => filter === 'all' || item.category === filter)

  return (
    <div>
      <section className="bg-primary-900 py-16 text-center">
        <div className="mx-auto max-w-3xl px-4">
          <Badge tone="neutral" className="border-white/20 bg-white/10 text-white">Work in the field</Badge>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white">Real jobs, real providers</h1>
          <p className="mt-4 text-lg text-white/70">
            A glimpse of the work our verified providers complete every day across Nepal and India.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={cn(
              'rounded-full border px-4 py-2 text-sm font-medium transition-colors',
              filter === 'all'
                ? 'border-primary-600 bg-primary-600 text-white'
                : 'border-line bg-white text-muted hover:text-ink',
            )}
          >
            All
          </button>
          {galleryCategories.map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                filter === category
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-line bg-white text-muted hover:text-ink',
              )}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => setActive(item)}
              className="group overflow-hidden rounded-2xl border border-line bg-white text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="overflow-hidden">
                <img
                  src={galleryImage(item.seed)}
                  alt={item.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between gap-2 p-4">
                <div>
                  <p className="font-medium text-ink">{item.title}</p>
                  <p className="mt-0.5 text-xs text-muted">Click to view</p>
                </div>
                <Badge tone="info">{item.category}</Badge>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-muted">Want your work featured here?</p>
          <div className="mt-4">
            <Link to="/register">
              <Button>Join as a provider</Button>
            </Link>
          </div>
        </div>
      </section>

      <Modal open={active !== null} onClose={() => setActive(null)} title={active?.title ?? ''} size="lg">
        {active ? (
          <div>
            <img src={galleryImage(active.seed)} alt={active.title} className="w-full rounded-xl" />
            <div className="mt-4 flex items-center justify-between gap-3">
              <Badge tone="info">{active.category}</Badge>
              <p className="text-xs text-muted">Photographed by a Sewa Direct field team · {active.title}</p>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}