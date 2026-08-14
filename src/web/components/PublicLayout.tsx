import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Button } from '@/common/components/ui/Button'
import { Logo } from '@/common/components/ui/Logo'
import { cn } from '@/common/utils/cn'
import { navLinks } from '@/web/data'

export function PublicLayout() {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-full bg-surface">
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
        <div className="flex h-16 items-center justify-between gap-4 pl-[30px] pr-4">
          <Link to="/">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive ? 'bg-primary-100 text-primary-800' : 'text-muted hover:bg-surface hover:text-ink',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Link to="/login">
              <Button variant="ghost">Sign in</Button>
            </Link>
            <Link to="/register">
              <Button>Get started</Button>
            </Link>
          </div>
          <button
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-lg md:hidden"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? '✕' : '☰'}
          </button>
        </div>
      </header>

      {open ? (
        <>
          <div
            className="fixed inset-0 z-40 animate-[sd-fade-in_0.2s_ease-out] bg-ink/50 md:hidden"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <aside
            id="mobile-menu"
            className="fixed inset-y-0 right-0 z-50 flex w-1/3 min-w-[170px] max-w-[100vw] flex-col overflow-hidden border-l border-line bg-white shadow-xl animate-[sd-slide-in-right_0.3s_ease-out] md:hidden"
          >
          <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-line px-4 sm:px-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-violet-700">
              <svg viewBox="0 0 24 24" className="h-[62%] w-[62%]" fill="none" aria-hidden>
                <path
                  d="M17.1 6c-1.9-1.3-4.6-1.5-6.2-.1-1.5 1.3-1.3 3.1.7 4.1 2.6 1.2 3.9 2.6 3.9 4.3 0 1.8-1.2 3.1-3.1 3.1-1.4 0-2.6-.5-3.6-1.4"
                  stroke="white"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">Sewa Direct</p>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <nav className="flex-1 space-y-0.5 overflow-y-auto overscroll-contain px-3 py-4">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive ? 'bg-primary-600 text-white shadow-sm shadow-primary-200' : 'text-muted hover:bg-surface hover:text-ink',
                  )
                }
              >
                <span className="min-w-0 flex-1 truncate">{link.label}</span>
                <span className="shrink-0 text-muted/60">›</span>
              </NavLink>
            ))}
          </nav>

          <div className="shrink-0 space-y-2 border-t border-line p-4">
            <Link to="/login" className="block" onClick={() => setOpen(false)}>
              <Button variant="secondary" className="w-full">Sign in</Button>
            </Link>
            <Link to="/register" className="block" onClick={() => setOpen(false)}>
              <Button className="w-full">Get started</Button>
            </Link>
          </div>
          </aside>
        </>
      ) : null}

      <main>
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}

function Footer() {
  return (
    <footer className="mt-20 bg-ink text-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-16 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-12">
        <div className="col-span-2 lg:col-span-4">
          <Link to="/" className="inline-block">
            <Logo light />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
            Sewa Direct connects homes and businesses with verified service providers across Nepal and India. Two
            countries, one trusted platform.
          </p>

          <div className="mt-5 flex items-center gap-2">
            {[
              {
                label: 'Facebook',
                href: 'https://facebook.com',
                icon: <path d="M13.6 9.2h1.8V6.6h-2c-2 0-3.4 1.4-3.4 3.4v1.3H7.6v2.7h2.4v6h2.7v-6h2.1l.3-2.7h-2.4v-1.1c0-.7.4-1 0.9-1z" />,
              },
              {
                label: 'Instagram',
                href: 'https://instagram.com',
                icon: (
                  <>
                    <rect x="4.5" y="4.5" width="15" height="15" rx="4.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <circle cx="16.6" cy="7.4" r="1.1" fill="currentColor" />
                  </>
                ),
              },
              {
                label: 'X',
                href: 'https://x.com',
                icon: <path d="M4 4h3.2l4.9 6.4L17.6 4H20l-6.4 7.5L20.4 20h-3.2l-5.3-7-6.3 7H3l6.8-8z" />,
              },
              {
                label: 'LinkedIn',
                href: 'https://linkedin.com',
                icon: <path d="M6.94 8.5v11H3.8v-11h3.14zM5.37 3.9a1.82 1.82 0 1 1 0 3.64 1.82 1.82 0 0 1 0-3.64zM20.2 13.4v6.1h-3.13v-5.6c0-1.4-.5-2.35-1.75-2.35-.96 0-1.53.65-1.78 1.27-.09.22-.11.53-.11.84v5.84H10.3s.04-9.47 0-10.45h3.13v1.48c.41-.64 1.16-1.56 2.83-1.56 2.07 0 3.94 1.35 3.94 4.43z" />,
              },
            ].map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  {social.icon}
                </svg>
              </a>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold text-white">Service tips, new partners & offers</p>
            <p className="mt-1 text-xs text-white/50">One short email a month. No spam, ever.</p>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(event) => event.preventDefault()}
            >
              <input
                type="email"
                required
                placeholder="you@example.com"
                className="h-10 min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-3 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus:border-primary-400"
              />
              <button
                type="submit"
                className="h-10 shrink-0 rounded-lg bg-primary-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-500"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-white/40">Explore</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-white/70 transition-colors hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-white/40">Account & Support</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/login" className="text-white/70 transition-colors hover:text-white">Sign in</Link></li>
            <li><Link to="/register" className="text-white/70 transition-colors hover:text-white">Create account</Link></li>
            <li><Link to="/forgot-password" className="text-white/70 transition-colors hover:text-white">Forgot password</Link></li>
            <li><Link to="/contact" className="text-white/70 transition-colors hover:text-white">Contact us</Link></li>
            <li>
              <a href="mailto:hello@sewadirect.com" className="text-white/70 transition-colors hover:text-white">
                hello@sewadirect.com
              </a>
            </li>
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-3">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-white/40">Platform</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/superadmin06xnp" className="text-white/70 transition-colors hover:text-white">
                Super Admin Console
              </Link>
            </li>
            <li>
              <Link to="/admin" className="text-white/70 transition-colors hover:text-white">
                Country Admin
              </Link>
            </li>
            <li>
              <Link to="/user" className="text-white/70 transition-colors hover:text-white">
                User App
              </Link>
            </li>
            <li>
              <Link to="/provider" className="text-white/70 transition-colors hover:text-white">
                Provider Workspace
              </Link>
            </li>
          </ul>
          <div className="mt-5 flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-white/60">
            <span>Operating in</span>
            <span className="font-medium text-white/80">Nepal 🇳🇵</span>
            <span className="text-white/30">·</span>
            <span className="font-medium text-white/80">India 🇮🇳</span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 text-xs text-white/40 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p>© 2026 Sewa Direct Technologies Pvt. Ltd. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="#" className="transition-colors hover:text-white">Terms</a>
            <a href="#" className="transition-colors hover:text-white">Privacy</a>
            <a href="#" className="transition-colors hover:text-white">Refunds</a>
            <span className="hidden text-white/30 sm:inline">·</span>
            <span>Made with care in Kathmandu & New Delhi</span>
          </div>
        </div>
      </div>
    </footer>
  )
}