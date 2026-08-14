import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import skmAnime from '@/assets/skm-boy.jpg'
import { LogoMark } from '@/common/components/ui/Logo'

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-primary-900 lg:block">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-primary-700/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-primary-500/20 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link to="/" className="flex items-center gap-2.5">
            <LogoMark className="h-10 w-10" />
            <span className="text-xl font-semibold tracking-tight text-white">Sewa Direct</span>
          </Link>
          <div>
            <div className="mb-6 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white">🛍️ Customer workspace</span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white">🧑‍🔧 Provider workspace</span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white">🗂️ Admin console</span>
            </div>
            <h2 className="max-w-md text-3xl font-semibold leading-snug tracking-tight text-white">
              “The provider arrived in 35 minutes — verified, polite, and the price matched the app exactly.”
            </h2>
            <div className="mt-6 flex items-center gap-3">
              <img src={skmAnime} alt="Mr. SKM" className="h-12 w-12 rounded-full object-cover ring-2 ring-white/30" />
              <div>
                <p className="text-sm font-semibold text-white">Mr. SKM</p>
                <p className="text-xs text-white/60">Founder & Super Admin, Sewa Direct</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-white/50">
            Nepal 🇳🇵 · India 🇮🇳 — every market isolated, every payment protected.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-surface px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2.5">
              <LogoMark className="h-10 w-10" />
              <span className="text-xl font-semibold tracking-tight text-ink">Sewa Direct</span>
            </Link>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 border-t border-line pt-5 text-sm text-muted">{footer}</div>
        </div>
      </div>
    </div>
  )
}