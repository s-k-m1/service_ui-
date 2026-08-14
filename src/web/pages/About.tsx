import { Link } from 'react-router-dom'
import { Badge } from '@/common/components/ui/Badge'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Button } from '@/common/components/ui/Button'
import { team, milestones, heroStats } from '@/web/data'

export function About() {
  return (
    <div>
      <section className="bg-primary-900 py-20 text-center">
        <div className="mx-auto max-w-3xl px-4">
          <Badge tone="neutral" className="border-white/20 bg-white/10 text-white">Our story</Badge>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white">
            Two countries. One mission: dependable help for every home.
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-white/70">
            Sewa Direct started in 2024 with a single plumber and a spreadsheet. Today we connect 19,000+ verified
            providers with families and businesses across Nepal and India — keeping every market local, every payment
            protected and every provider accountable.
          </p>
        </div>
        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-6 border-t border-white/10 px-4 pt-8 sm:grid-cols-4">
          {heroStats.map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl font-semibold text-white">{stat.value}</p>
              <p className="mt-0.5 text-xs text-white/60">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardBody>
              <span className="text-3xl">🎯</span>
              <h3 className="mt-3 font-semibold text-ink">Our mission</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Make professional, trustworthy help accessible to every household and business in South Asia — with
                transparent pricing, verified providers and a platform that holds up its side of every promise.
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <span className="text-3xl">🔭</span>
              <h3 className="mt-3 font-semibold text-ink">Our vision</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                A region where booking a plumber is as easy as ordering food — where Nepali households and Indian
                enterprises alike know exactly who is coming to their door and what it will cost.
              </p>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-semibold tracking-tight text-ink">What we value</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: '🤝', title: 'Trust first', text: 'KYC identity checks, background verification and a two-sided review system protect everyone.' },
              { icon: '🏘️', title: 'Stay local', text: 'Nepal and India are independent markets — currencies, pricing, admins and data stay inside.' },
              { icon: '🔒', title: 'Fair money', text: 'Settlement only on completion, clear commissions, and refunds handled within 48 hours.' },
              { icon: '📈', title: 'Grow together', text: 'Package tiers, training and tools that help providers double their income on Sewa Direct.' },
            ].map((value) => (
              <div key={value.title} className="rounded-2xl border border-line bg-surface p-6">
                <span className="text-3xl">{value.icon}</span>
                <h3 className="mt-3 font-semibold text-ink">{value.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">The journey</h2>
        <div className="mt-8 space-y-6">
          {milestones.map((milestone) => (
            <div key={milestone.year} className="flex gap-4">
              <Badge tone="neutral" className="border border-line shrink-0">{milestone.year}</Badge>
              <div className="flex-1 border-b border-line pb-5">
                <h3 className="font-semibold text-ink">{milestone.title}</h3>
                <p className="mt-1 text-sm text-muted">{milestone.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">The people behind Sewa Direct</h2>
            <p className="mt-1 text-sm text-muted">A small team running a very big operation.</p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {team.map((member) => (
              <Card key={member.name} className="text-center">
                <CardBody>
                  <img
                    src={member.image}
                    alt={member.name}
                    className="mx-auto h-24 w-24 rounded-full object-cover ring-4 ring-primary-100"
                  />
                  <h3 className="mt-4 font-semibold text-ink">{member.name}</h3>
                  <Badge tone="info" className="mt-1">{member.role}</Badge>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{member.note}</p>
                </CardBody>
              </Card>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/register">
              <Button size="lg">Work with us — get started</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}