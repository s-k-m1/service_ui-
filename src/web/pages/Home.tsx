import { Link } from 'react-router-dom'
import { Button } from '@/common/components/ui/Button'
import { Badge } from '@/common/components/ui/Badge'
import { Card, CardBody } from '@/common/components/ui/Card'
import { PlanComparison, PlanPicker } from '@/common/components/plans/PlanPicker'
import { serviceCategories, servicesOf } from '@/superadmin/data/services'
import { formatCurrency } from '@/common/utils/format'
import { heroStats, howItWorks, features, testimonials } from '@/web/data'

export function Home() {
  const featured = serviceCategories.flatMap((cat) => servicesOf(cat.id)).slice(0, 6)

  return (
    <div>
      <Hero />
      <Categories />
      <HowItWorks />
      <FeaturedJobs featured={featured} />
      <Pricing />
      <Features />
      <Testimonials />
      <CtaBanner />
    </div>
  )
}

function Pricing() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Simple, honest pricing</h2>
        <p className="mt-1 text-sm text-muted">
          Free to start with one service portal — scale to 20 portals and 30 team members as you grow.
        </p>
      </div>
      <div className="mt-10">
        <PlanPicker value="Golden" onChange={() => undefined} />
      </div>
      <details className="mt-8 group">
        <summary className="cursor-pointer text-center text-sm font-medium text-primary-700 hover:underline">
          Compare all plans and limits →
        </summary>
        <div className="mt-4">
          <PlanComparison />
        </div>
      </details>
      <p className="mt-6 text-center">
        <Link to="/register">
          <Button size="lg">Choose your plan — create account</Button>
        </Link>
      </p>
    </section>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-primary-900">
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-primary-700/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-primary-500/20 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-24">
        <Badge tone="neutral" className="bg-white/10 text-white border-white/20">
          🇳🇵 Nepal · 🇮🇳 India — two markets, one platform
        </Badge>
        <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Any service, at your door — verified, priced and on time.
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/70">
          From a plumber in Kathmandu to a salon home-visit in New Delhi — Sewa Direct matches you with
          KYC-verified providers and protects every payment until the job is done.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link to="/services">
            <Button size="lg" variant="light">Explore services</Button>
          </Link>
          <Link to="/register">
            <Button size="lg" variant="lightOutline">
              Get started free
            </Button>
          </Link>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-4">
          {heroStats.map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl font-semibold text-white">{stat.value}</p>
              <p className="mt-0.5 text-xs text-white/60">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Categories() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Browse by category</h2>
          <p className="mt-1 text-sm text-muted">Every category runs its own dedicated dashboard in the console.</p>
        </div>
        <Link to="/services" className="shrink-0 text-sm font-medium text-primary-700 hover:underline">View all →</Link>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {serviceCategories.map((cat) => (
          <Link
            key={cat.id}
            to="/services"
            className="group rounded-2xl border border-line bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md"
          >
            <span className="text-3xl">{cat.icon}</span>
            <p className="mt-3 font-medium text-ink">{cat.name}</p>
            <p className="mt-0.5 text-xs text-muted">
              {cat.services} services · {cat.providers.toLocaleString()} providers
            </p>
          </Link>
        ))}
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-ink">How Sewa Direct works</h2>
          <p className="mt-1 text-sm text-muted">From request to review in three simple steps.</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {howItWorks.map((step, index) => (
            <Card key={step.title}>
              <CardBody>
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-100 text-xl">
                    {step.icon}
                  </span>
                  <Badge tone="neutral">Step {index + 1}</Badge>
                </div>
                <h3 className="mt-4 font-semibold text-ink">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.text}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeaturedJobs({ featured }: { featured: ReturnType<typeof servicesOf> }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Popular services</h2>
          <p className="mt-1 text-sm text-muted">Top-rated jobs our providers complete every day.</p>
        </div>
        <Link to="/services" className="shrink-0 text-sm font-medium text-primary-700 hover:underline">All services →</Link>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((service) => {
          const cat = serviceCategories.find((c) => c.id === service.categoryId)
          return (
            <Card key={service.id} className="transition-all hover:-translate-y-0.5 hover:shadow-md">
              <CardBody>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl text-xl"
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
                <p className="mt-1 line-clamp-2 text-sm text-muted">{service.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm font-semibold text-ink">
                    From {formatCurrency(service.basePrice)}
                    <span className="ml-1 text-xs font-normal text-muted">{service.perCountry.np.currency}</span>
                  </p>
                  <Link to="/register">
                    <Button size="sm" variant="secondary">Book</Button>
                  </Link>
                </div>
              </CardBody>
            </Card>
          )
        })}
      </div>
    </section>
  )
}

function Features() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Why people trust Sewa Direct</h2>
          <p className="mt-1 text-sm text-muted">Safety and quality are engineered into the platform.</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="rounded-2xl border border-line bg-surface p-6">
              <span className="text-3xl">{feature.icon}</span>
              <h3 className="mt-3 font-semibold text-ink">{feature.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{feature.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Loved in two countries</h2>
        <p className="mt-1 text-sm text-muted">Real words from real customers.</p>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {testimonials.map((item) => (
          <Card key={item.name}>
            <CardBody>
              <p className="text-amber-500">{'★'.repeat(item.stars)}{'☆'.repeat(5 - item.stars)}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink">“{item.text}”</p>
              <div className="mt-4 border-t border-line pt-3">
                <p className="text-sm font-semibold text-ink">{item.name}</p>
                <p className="text-xs text-muted">{item.role}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </section>
  )
}

function CtaBanner() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-4">
      <div className="overflow-hidden rounded-3xl bg-primary-900 px-8 py-14 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-white">Ready to get things done?</h2>
        <p className="mx-auto mt-3 max-w-lg text-white/70">
          Create a free account and book your first verified provider in under two minutes.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/register">
            <Button size="lg" variant="light">Create account</Button>
          </Link>
          <Link to="/login">
            <Button size="lg" variant="lightOutline">
              Sign in
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}