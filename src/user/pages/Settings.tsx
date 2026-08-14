import { useState } from 'react'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { Avatar } from '@/common/components/ui/Avatar'
import { themeOptions, useTheme } from '@/common/context/ThemeContext'
import { useLocalStorage } from '@/common/hooks/useLocalStorage'
import { playNotificationChime } from '@/common/components/layout/NotificationCenter'
import { cn } from '@/common/utils/cn'

interface UserProfile {
  name: string
  email: string
  phone: string
  city: string
}

export function Settings() {
  const { theme, setTheme } = useTheme()
  const [soundEnabled, setSoundEnabled] = useLocalStorage('user-sound', true)
  const [profile, setProfile] = useLocalStorage<UserProfile>('user-profile', {
    name: 'Priya Sharma',
    email: 'priya.sharma@gmail.com',
    phone: '+91 98765 43210',
    city: 'New Delhi',
  })
  const [saved, setSaved] = useState(false)

  const update = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setProfile((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  return (
    <div className="px-6 py-8 sm:px-10">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">My settings</h1>
      <p className="mt-1 text-sm text-muted">Your profile, display mode and notification preferences.</p>

      <div className="mt-5 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardBody className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar name={profile.name} size="lg" />
              <div>
                <p className="text-sm font-semibold text-ink">{profile.name}</p>
                <p className="text-xs text-muted">{profile.email}</p>
              </div>
              <Badge tone="success">Active</Badge>
            </div>
            <Input label="Full name" value={profile.name} onChange={(event) => update('name', event.target.value)} />
            <Input label="Email" type="email" value={profile.email} onChange={(event) => update('email', event.target.value)} />
            <Input label="Phone" value={profile.phone} onChange={(event) => update('phone', event.target.value)} />
            <Input label="City" value={profile.city} onChange={(event) => update('city', event.target.value)} />
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardBody>
              <p className="mb-1 text-sm font-semibold text-ink">Appearance</p>
              <p className="mb-4 text-xs text-muted">Choose how the site looks for you.</p>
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
                      <div className="mb-2 h-12 rounded-xl border border-line p-2" style={{ backgroundColor: preview[option.value] }}>
                        <div className="h-3 w-2/3 rounded-md" style={{ backgroundColor: card[option.value] }} />
                      </div>
                      <p className="text-sm font-medium text-ink">{option.label}</p>
                    </button>
                  )
                })}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-ink">Notification sound</p>
                <p className="text-xs text-muted">Play a chime when a booking update or reminder arrives.</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => playNotificationChime()}>Test sound</Button>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(event) => setSoundEnabled(event.target.checked)}
                  className="h-5 w-5 accent-primary-600"
                />
              </div>
            </CardBody>
          </Card>

          <div className="flex items-center gap-3">
            <Button onClick={() => setSaved(true)}>Save changes</Button>
            {saved ? <Badge tone="success">Saved</Badge> : null}
          </div>
        </div>
      </div>
    </div>
  )
}