import { useState } from 'react'
import { PageHeader } from '@/common/components/layout/AppLayout'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Select } from '@/common/components/ui/Select'
import { Toggle } from '@/common/components/ui/Toggle'
import { Modal } from '@/common/components/ui/Modal'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { themeOptions, useTheme } from '@/common/context/ThemeContext'
import { cn } from '@/common/utils/cn'

interface SettingsState {
  siteName: string
  supportEmail: string
  maintenanceMode: boolean
  gatewayNepal: string
  gatewayIndia: string
  ssoEnabled: boolean
  ssoUrl: string
  ssoEntityId: string
  ipAllowlist: string
  passwordMinLength: number
  requireComplexity: boolean
  idleTimeoutDays: number
  dataResidency: 'global' | 'np' | 'in'
  encryptAtRest: boolean
}

const defaults: SettingsState = {
  siteName: 'Sewa Direct',
  supportEmail: 'support@sewadirect.app',
  maintenanceMode: false,
  gatewayNepal: 'eSewa + Khalti',
  gatewayIndia: 'Razorpay + UPI',
  ssoEnabled: true,
  ssoUrl: 'https://id.sewadirect.app/saml/sso',
  ssoEntityId: 'sewa-direct-enterprise',
  ipAllowlist: '103.94.8.0/24, 110.44.118.0/24, 49.36.0.0/16',
  passwordMinLength: 8,
  requireComplexity: true,
  idleTimeoutDays: 7,
  dataResidency: 'global',
  encryptAtRest: true,
}

const settingsSections = [
  { key: 'general', label: 'General', description: 'Platform identity, support contact and payment gateways' },
  { key: 'appearance', label: 'Appearance', description: 'Light, dark or warm display mode' },
  { key: 'enterprise', label: 'Enterprise & Security', description: 'SSO, data residency and password policy' },
  { key: 'security', label: 'Compliance', description: '2FA, rate limits and maintenance mode' },
  { key: 'danger', label: 'Danger Zone', description: 'Destructive actions' },
] as const

export function Settings() {
  const [settings, setSettings, resetSettings] = useLocalStorage<SettingsState>('app-settings', defaults)
  const [saved, setSaved] = useState(false)
  const [activeSection, setActiveSection] = useState<(typeof settingsSections)[number]['key']>('general')
  const [open, setOpen] = useState(false)
  const { theme, setTheme } = useTheme()

  const update = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  const activeLabel = settingsSections.find((section) => section.key === activeSection)

  return (
    <div>
      <PageHeader title="Settings" description="Platform configuration (Super Admin)." />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[18rem_1fr]">
        <Card className="lg:sticky lg:top-20">
          <nav className="flex flex-col gap-1 p-3">
            {settingsSections.map((section) => {
              const active = activeSection === section.key
              return (
                <button
                  key={section.key}
                  type="button"
                  onClick={() => {
                    setActiveSection(section.key)
                    setOpen(true)
                  }}
                  className={cn(
                    'flex flex-col gap-0.5 rounded-xl px-3 py-2.5 text-left transition-colors',
                    active
                      ? 'bg-primary-600 text-white shadow-sm shadow-primary-200'
                      : 'text-muted hover:bg-surface hover:text-ink',
                  )}
                >
                  <span className="text-sm font-medium">{section.label}</span>
                  <span className={cn('text-xs', active ? 'text-primary-100' : 'text-muted')}>
                    {section.description}
                  </span>
                </button>
              )
            })}
          </nav>
        </Card>

        <Card>
          <CardBody>
            <p className="text-sm font-medium text-ink">{activeLabel?.label}</p>
            <p className="mb-4 mt-1 text-sm text-muted">
              {activeLabel?.description}. Click the button to open it as a popup dialog.
            </p>
            <Button onClick={() => setOpen(true)}>Open {activeLabel?.label.toLowerCase()} popup</Button>
          </CardBody>
        </Card>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title={`${activeLabel?.label} settings`}
        footer={
          activeSection === 'danger' ? (
            <>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button
                variant="danger"
                onClick={() => {
                  resetSettings()
                  setSaved(false)
                }}
              >
                Reset workspace
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={() => setSaved(true)}>Save changes</Button>
              {saved ? <Badge tone="success">Saved</Badge> : null}
            </>
          )
        }
      >
        <p className="mb-4 text-sm text-muted">{activeLabel?.description}</p>

        {activeSection === 'general' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Platform name"
              name="siteName"
              value={settings.siteName}
              onChange={(event) => update('siteName', event.target.value)}
            />
            <Input
              label="Support email"
              name="supportEmail"
              type="email"
              value={settings.supportEmail}
              onChange={(event) => update('supportEmail', event.target.value)}
            />
            <Input
              label="Nepal payment gateways"
              value={settings.gatewayNepal}
              onChange={(event) => update('gatewayNepal', event.target.value)}
            />
            <Input
              label="India payment gateways"
              value={settings.gatewayIndia}
              onChange={(event) => update('gatewayIndia', event.target.value)}
            />
          </div>
        ) : null}

        {activeSection === 'appearance' ? (
          <div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {themeOptions.map((option) => {
                const active = theme === option.value
                const preview: Record<string, string> = {
                  light: '#f6f7fb',
                  dark: '#0b1220',
                  warm: '#f6f0e2',
                }
                const card: Record<string, string> = {
                  light: '#ffffff',
                  dark: '#121c30',
                  warm: '#fdf9f0',
                }
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTheme(option.value)}
                    className={cn(
                      'rounded-2xl border p-4 text-left transition-colors',
                      active ? 'border-primary-500 ring-2 ring-primary-100' : 'border-line hover:border-primary-300',
                    )}
                  >
                    <div
                      className="mb-3 h-20 rounded-xl border border-line p-2"
                      style={{ backgroundColor: preview[option.value] }}
                    >
                      <div className="h-4 w-2/3 rounded-md" style={{ backgroundColor: card[option.value] }} />
                      <div className="mt-1.5 h-2 w-full rounded" style={{ backgroundColor: card[option.value] }} />
                      <div className="mt-1.5 h-2 w-4/5 rounded" style={{ backgroundColor: card[option.value] }} />
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-ink">{option.label}</p>
                      {active ? <Badge tone="success">Active</Badge> : null}
                    </div>
                    <p className="mt-1 text-xs text-muted">{option.description}</p>
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}

        {activeSection === 'enterprise' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between rounded-xl border border-line px-4 py-3">
              <div>
                <p className="text-sm font-medium text-ink">Single Sign-On (SSO / SAML)</p>
                <p className="text-xs text-muted">Enterprise identity provider integration for all admin roles</p>
              </div>
              <Toggle
                checked={settings.ssoEnabled}
                onChange={(value) => update('ssoEnabled', value)}
                label="SSO enabled"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="IdP SSO URL"
                value={settings.ssoUrl}
                onChange={(event) => update('ssoUrl', event.target.value)}
              />
              <Input
                label="IdP Entity ID"
                value={settings.ssoEntityId}
                onChange={(event) => update('ssoEntityId', event.target.value)}
              />
              <Input
                label="IP allowlist (CIDR, comma separated)"
                value={settings.ipAllowlist}
                onChange={(event) => update('ipAllowlist', event.target.value)}
              />
              <Select
                label="Data residency"
                options={[
                  { value: 'global', label: 'Global (multi-region)' },
                  { value: 'np', label: 'Nepal only' },
                  { value: 'in', label: 'India only' },
                ]}
                value={settings.dataResidency}
                onChange={(event) => update('dataResidency', event.target.value as SettingsState['dataResidency'])}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Input
                label="Password min length"
                type="number"
                value={String(settings.passwordMinLength)}
                onChange={(event) => update('passwordMinLength', Number(event.target.value))}
              />
              <Input
                label="Session idle timeout (days)"
                type="number"
                value={String(settings.idleTimeoutDays)}
                onChange={(event) => update('idleTimeoutDays', Number(event.target.value))}
              />
              <div className="flex h-10 items-center justify-between self-end rounded-xl border border-line px-4">
                <p className="text-sm font-medium text-ink">Complexity</p>
                <Toggle
                  checked={settings.requireComplexity}
                  onChange={(value) => update('requireComplexity', value)}
                  label="Password complexity"
                />
              </div>
            </div>

            <SecurityRow
              title="Encryption at rest (AES-256)"
              description="All PII and financial records encrypted in the database"
              checked={settings.encryptAtRest}
              onToggle={() => update('encryptAtRest', !settings.encryptAtRest)}
            />
          </div>
        ) : null}

        {activeSection === 'security' ? (
          <div className="space-y-4">
            <SecurityRow
              title="Two-Factor Authentication (2FA)"
              description="Enforced for all Admin, Finance and Business roles (AUTH-10)."
              checked
              onToggle={() => {}}
            />
            <SecurityRow
              title="Rate limiting"
              description="5 failed attempts per minute; 15-min lockout after 5 failures (AUTH-09)."
              checked
              onToggle={() => {}}
            />
            <SecurityRow
              title="New device login alerts"
              description="Notify users via email/push on new device logins (AUTH-12)."
              checked
              onToggle={() => {}}
            />
            <SecurityRow
              title="Maintenance mode"
              description="Temporarily hide the platform from visitors."
              checked={settings.maintenanceMode}
              onToggle={() => update('maintenanceMode', !settings.maintenanceMode)}
            />
          </div>
        ) : null}

        {activeSection === 'danger' ? (
          <div>
            <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-red-700">Reset workspace settings</p>
                <p className="text-xs text-red-500">Restore defaults for this environment</p>
              </div>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  resetSettings()
                  setSaved(false)
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

function SecurityRow({
  title,
  description,
  checked,
  onToggle,
}: {
  title: string
  description: string
  checked: boolean
  onToggle: () => void
}) {
  return (
    <label className="flex items-center justify-between rounded-xl border border-line px-4 py-3">
      <div>
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="text-xs text-muted">{description}</p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="h-5 w-5 accent-primary-600"
      />
    </label>
  )
}