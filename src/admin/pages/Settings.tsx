import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Avatar } from '@/common/components/ui/Avatar'
import { themeOptions, useTheme } from '@/common/context/ThemeContext'
import { useScope } from '@/common/context/ScopeContext'
import { cn } from '@/common/utils/cn'

export function Settings() {
  const { theme, setTheme } = useTheme()
  const { profile, label, currency } = useScope()

  return (
    <div>
      <PageHeader title="Settings" description="Your workspace preferences." />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardBody className="space-y-4">
            <p className="text-sm font-semibold text-ink">Profile</p>
            <div className="flex items-center gap-3 rounded-xl border border-line px-4 py-3">
              <Avatar name={profile.name} src={profile.image} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{profile.name}</p>
                <p className="truncate text-xs text-muted">{profile.role} · {profile.email}</p>
              </div>
              <Badge tone={profile.status === 'active' ? 'success' : 'neutral'}>{profile.status}</Badge>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-surface px-4 py-3">
                <p className="text-xs text-muted">Workspace</p>
                <p className="text-sm font-medium text-ink">{label}</p>
              </div>
              <div className="rounded-xl bg-surface px-4 py-3">
                <p className="text-xs text-muted">Currency</p>
                <p className="text-sm font-medium text-ink">{currency.name} ({currency.code})</p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <p className="mb-1 text-sm font-semibold text-ink">Appearance</p>
            <p className="mb-4 text-xs text-muted">
              Pick a display mode. Light suits daytime use, Dark reduces glare, Warm uses eye-comfortable sepia tones.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {themeOptions.map((option) => {
                const active = theme === option.value
                const preview: Record<string, string> = { light: '#f6f7fb', dark: '#0b1220', warm: '#f6f0e2' }
                const card: Record<string, string> = { light: '#ffffff', dark: '#121c30', warm: '#fdf9f0' }
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTheme(option.value)}
                    className={cn(
                      'rounded-2xl border p-3 text-left transition-colors',
                      active ? 'border-primary-500 ring-2 ring-primary-100' : 'border-line hover:border-primary-300',
                    )}
                  >
                    <div className="mb-2 h-14 rounded-xl border border-line p-2" style={{ backgroundColor: preview[option.value] }}>
                      <div className="h-3 w-2/3 rounded-md" style={{ backgroundColor: card[option.value] }} />
                      <div className="mt-1 h-1.5 w-full rounded" style={{ backgroundColor: card[option.value] }} />
                    </div>
                    <p className="text-sm font-medium text-ink">{option.label}</p>
                    <p className="mt-0.5 text-xs text-muted">{option.description}</p>
                  </button>
                )
              })}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}