import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useScope } from '@/common/context/ScopeContext'
import { navigation } from '@/superadmin/config/navigation'
import { consoleHref, SUPERADMIN_BASE } from '@/superadmin/config/paths'
import { bookings } from '@/superadmin/data/bookings'
import { admins, customers, providers } from '@/superadmin/data/people'
import { auditLog, organizations, tickets } from '@/superadmin/data/ops'
import { supportMessages } from '@/superadmin/data/support'
import { countries } from '@/superadmin/data/geo'
import { services, serviceCategories } from '@/superadmin/data/services'
import { plans, transactions } from '@/superadmin/data/finance'
import { packageMembers } from '@/superadmin/data/packages'
import { seedNotifications } from '@/superadmin/data/notifications'
import { SearchIcon } from '@/common/components/icons'
import { cn } from '@/common/utils/cn'

interface SearchItem {
  title: string
  subtitle?: string
  to: string
}

interface SearchGroup {
  label: string
  icon: ReactNode
  items: SearchItem[]
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>
  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'))
  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <span key={index} className="font-semibold text-primary-600">{part}</span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  )
}

function matches(text: string, query: string): boolean {
  return query !== '' && text.toLowerCase().includes(query)
}

export function GlobalSearch() {
  const { country, isGlobal } = useScope()
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const inAdmin = location.pathname.startsWith('/admin')
  const base = (path: string) => consoleHref(path, inAdmin)

  const q = query.trim().toLowerCase()

  const groups = useMemo<SearchGroup[]>(() => {
    if (!q) return []

    const scoped = (itemCountry?: string) => !country || itemCountry === country || !itemCountry

    const pages: SearchGroup = {
      label: 'Pages',
      icon: <span className="text-primary-600">⚡</span>,
      items: navigation
        .flatMap((section) => (section.title === 'Super Admin' && !isGlobal ? [] : section.items))
        .filter((item) => matches(item.label, q))
        .map((item) => ({ title: item.label, to: base(item.to.replace(SUPERADMIN_BASE, '')) })),
    }

    const bookingGroup: SearchGroup = {
      label: 'Bookings',
      icon: <span className="text-amber-600">📅</span>,
      items: bookings
        .filter((booking) => scoped(booking.country) && matches(`${booking.id} ${booking.customer} ${booking.provider} ${booking.service} ${booking.city}`, q))
        .slice(0, 5)
        .map((booking) => ({
          title: `${booking.id} — ${booking.customer} → ${booking.service}`,
          subtitle: `${booking.provider || 'awaiting provider'} · ${booking.city} · ${booking.status}`,
          to: base('/bookings'),
        })),
    }

    const customerGroup: SearchGroup = {
      label: 'Customers',
      icon: <span className="text-emerald-600">👤</span>,
      items: customers
        .filter((customer) => scoped(customer.country) && matches(`${customer.name} ${customer.email} ${customer.city} ${customer.segment}`, q))
        .slice(0, 5)
        .map((customer) => ({
          title: customer.name,
          subtitle: `${customer.email} · ${customer.city} · ${customer.segment}`,
          to: base('/customers'),
        })),
    }

    const providerGroup: SearchGroup = {
      label: 'Providers',
      icon: <span className="text-sky-600">🧰</span>,
      items: providers
        .filter((provider) => scoped(provider.country) && matches(`${provider.name} ${provider.email} ${provider.city} ${provider.category}`, q))
        .slice(0, 5)
        .map((provider) => ({
          title: provider.name,
          subtitle: `${provider.email} · ${provider.category} · ${provider.city}`,
          to: base('/providers'),
        })),
    }

    const transactionGroup: SearchGroup = {
      label: 'Transactions',
      icon: <span className="text-rose-600">₿</span>,
      items: transactions
        .filter((txn) => scoped(txn.country) && matches(`${txn.ref} ${txn.description} ${txn.account}`, q))
        .slice(0, 5)
        .map((txn) => ({
          title: `${txn.ref} — ${txn.description}`,
          subtitle: `${txn.account} · ${txn.date} · ${txn.status}`,
          to: base('/finance'),
        })),
    }

    const ticketGroup: SearchGroup = {
      label: 'Support tickets',
      icon: <span className="text-violet-600">🎫</span>,
      items: tickets
        .filter((ticket) => matches(`${ticket.id} ${ticket.subject} ${ticket.requester} ${ticket.category}`, q))
        .slice(0, 5)
        .map((ticket) => ({
          title: `${ticket.id} — ${ticket.subject}`,
          subtitle: `${ticket.requester} · ${ticket.status} · ${ticket.priority}`,
          to: base('/tickets'),
        })),
    }

    const adminGroup: SearchGroup = {
      label: 'Admins',
      icon: <span className="text-indigo-600">🛡️</span>,
      items: admins
        .filter((admin) => matches(`${admin.name} ${admin.email} ${admin.role}`, q))
        .slice(0, 5)
        .map((admin) => ({
          title: admin.name,
          subtitle: `${admin.email} · ${admin.role}`,
          to: base('/admins'),
        })),
    }

    const serviceGroup: SearchGroup = {
      label: 'Services',
      icon: <span className="text-fuchsia-600">🛠️</span>,
      items: services
        .filter((service) => {
          const categoryName = serviceCategories.find((cat) => cat.id === service.categoryId)?.name ?? service.categoryId
          return matches(`${service.name} ${service.description} ${categoryName}`, q)
        })
        .slice(0, 5)
        .map((service) => {
          const categoryName = serviceCategories.find((cat) => cat.id === service.categoryId)?.name ?? service.categoryId
          return {
            title: service.name,
            subtitle: `${categoryName} · ${service.jobs} jobs · ${service.rating}★`,
            to: base(`/services/${service.slug}`),
          }
        }),
    }

    const countryGroup: SearchGroup = {
      label: 'Countries',
      icon: <span className="text-teal-600">🌍</span>,
      items: countries
        .filter((item) => matches(`${item.name} ${item.id}`, q))
        .slice(0, 5)
        .map((item) => ({
          title: item.name,
          subtitle: `${item.states} states · ${item.cities} cities · ${item.providers} providers`,
          to: base(`/countries/${item.id}`),
        })),
    }

    const planGroup: SearchGroup = {
      label: 'Packages & tiers',
      icon: <span className="text-orange-600">💎</span>,
      items: plans
        .filter((plan) => matches(plan.name, q))
        .slice(0, 5)
        .map((plan) => ({
          title: `${plan.name} plan`,
          subtitle: `${plan.priceMonthly}/mo · ${plan.commissionRate}% commission · ${plan.visibility}% visibility`,
          to: base(`/packages/${plan.id}`),
        })),
    }

    const memberGroup: SearchGroup = {
      label: 'Package members',
      icon: <span className="text-orange-600">📦</span>,
      items: packageMembers
        .filter((member) => matches(`${member.name} ${member.place} ${member.package} ${member.type}`, q))
        .slice(0, 5)
        .map((member) => ({
          title: member.name,
          subtitle: `${member.type} · ${member.place} · ${member.package} · ${member.status}`,
          to: base('/packages'),
        })),
    }

    const auditGroup: SearchGroup = {
      label: 'Audit log',
      icon: <span className="text-gray-500">📜</span>,
      items: auditLog
        .filter((entry) => matches(`${entry.actor} ${entry.action} ${entry.resource} ${entry.scope}`, q))
        .slice(0, 5)
        .map((entry) => ({
          title: entry.action,
          subtitle: `${entry.actor} · ${entry.resource} · ${entry.timestamp}`,
          to: base('/audit'),
        })),
    }

    const orgGroup: SearchGroup = {
      label: 'B2B organizations',
      icon: <span className="text-cyan-600">🏢</span>,
      items: organizations
        .filter((org) => scoped(org.country) && matches(`${org.name} ${org.type} ${org.plan}`, q))
        .slice(0, 5)
        .map((org) => ({
          title: org.name,
          subtitle: `${org.type} · ${org.country} · ${org.plan} plan`,
          to: base('/b2b'),
        })),
    }

    const supportGroup: SearchGroup = {
      label: 'Support messages',
      icon: <span className="text-lime-600">💬</span>,
      items: supportMessages
        .filter((message) => matches(`${message.from} ${message.subject} ${message.body}`, q))
        .slice(0, 5)
        .map((message) => ({
          title: message.subject,
          subtitle: `${message.from} · ${message.channel} · ${message.status}`,
          to: base('/help'),
        })),
    }

    const notificationGroup: SearchGroup = {
      label: 'Notifications',
      icon: <span className="text-red-500">🔔</span>,
      items: seedNotifications
        .filter((item) => matches(`${item.title} ${item.body}`, q))
        .slice(0, 5)
        .map((item) => ({
          title: item.title,
          subtitle: item.body,
          to: base('/notifications'),
        })),
    }

    return [
      pages,
      bookingGroup,
      customerGroup,
      providerGroup,
      transactionGroup,
      serviceGroup,
      ...(isGlobal ? [countryGroup, planGroup, memberGroup, adminGroup] : []),
      ticketGroup,
      orgGroup,
      supportGroup,
      notificationGroup,
      auditGroup,
    ]
      .map((group) => ({ ...group, items: group.items.slice(0, 5) }))
      .filter((group) => group.items.length > 0)
  }, [q, country, isGlobal])

  const flat = useMemo(
    () => groups.flatMap((group) => group.items.map((item) => ({ group, item }))),
    [groups],
  )

  useEffect(() => {
    setSelected(0)
  }, [q])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const goTo = (to: string) => {
    setOpen(false)
    navigate(to)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
      return
    }
    if (!open || flat.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setSelected((prev) => (prev + 1) % flat.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setSelected((prev) => (prev - 1 + flat.length) % flat.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const result = flat[selected]
      if (result) goTo(result.item.to)
    }
  }

  return (
    <div className="relative min-w-0 flex-1 sm:flex-none" ref={rootRef}>
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={country ? `Search ${country}…` : 'Search everything…'}
        className="h-9 w-full min-w-0 rounded-lg border border-line bg-surface pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-primary-500 focus:bg-white sm:w-72"
      />

      {open ? (
        <div className="absolute left-0 top-full z-40 mt-2 w-[min(92vw,36rem)] overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
          {!q ? (
            <div className="p-4">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
                Search everything in the dashboard
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  ['Overview', '/'],
                  ['Bookings', '/bookings'],
                  ['Customers', '/customers'],
                  ['Providers', '/providers'],
                  ['Finance', '/finance'],
                  ['Reports', '/reports'],
                  ['Trust & Safety', '/trust'],
                  ['Notifications', '/notifications'],
                  ['Help & Support', '/help'],
                  ['Settings', '/settings'],
                ].map(([label, to]) => (
                  <button
                    key={to}
                    type="button"
                    onClick={() => goTo(base(to))}
                    className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-primary-300 hover:text-primary-600"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted">
                Try “Priya”, “bk-1042”, “AC Repair”, “Golden”, “TXN-88421”, “Kathmandu”, “commission”…
              </p>
            </div>
          ) : flat.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">
              No results for “{query}”. Search covers bookings, people, finance, services, packages, tickets, audit and more.
            </p>
          ) : (
            <div className="max-h-[65vh] overflow-y-auto py-2">
              {groups.map((group, groupIndex) => {
                const startIndex = groups.slice(0, groupIndex).reduce((sum, g) => sum + g.items.length, 0)
                return (
                  <div key={group.label}>
                    <p className="flex items-center gap-1.5 px-4 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
                      <span>{group.icon}</span>
                      {group.label}
                    </p>
                    {group.items.map((item, itemIndex) => {
                      const flatIndex = startIndex + itemIndex
                      const isSelected = flatIndex === selected
                      return (
                        <Link
                          key={`${group.label}-${item.title}`}
                          to={item.to}
                          onClick={() => setOpen(false)}
                          onMouseEnter={() => setSelected(flatIndex)}
                          className={cn(
                            'block border-l-2 px-4 py-2 transition-colors',
                            isSelected ? 'border-primary-500 bg-surface/70' : 'border-transparent',
                          )}
                        >
                          <p className="truncate text-sm font-medium text-ink">
                            <Highlight text={item.title} query={q} />
                          </p>
                          {item.subtitle ? (
                            <p className="truncate text-xs text-muted">
                              <Highlight text={item.subtitle} query={q} />
                            </p>
                          ) : null}
                        </Link>
                      )
                    })}
                  </div>
                )
              })}
              <p className="mt-2 border-t border-line px-4 py-2 text-[11px] text-muted">
                ↑↓ navigate · Enter open · Esc close
              </p>
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}