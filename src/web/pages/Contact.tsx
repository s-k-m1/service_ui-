import { useState } from 'react'
import { Card, CardBody } from '@/common/components/ui/Card'
import { Badge } from '@/common/components/ui/Badge'
import { Button } from '@/common/components/ui/Button'
import { Input } from '@/common/components/ui/Input'
import { contactChannels } from '@/web/data'

export function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  const valid = name.trim() !== '' && email.includes('@') && message.trim() !== ''

  return (
    <div>
      <section className="bg-primary-900 py-16 text-center">
        <div className="mx-auto max-w-3xl px-4">
          <Badge tone="neutral" className="border-white/20 bg-white/10 text-white">We reply within hours</Badge>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white">Talk to a human</h1>
          <p className="mt-4 text-lg text-white/70">
            Questions about a booking, a provider or an enterprise contract — our teams in Kathmandu and New Delhi are
            on it around the clock.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4">
            {contactChannels.map((channel) => (
              <Card key={channel.title}>
                <CardBody>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{channel.icon}</span>
                    <div>
                      <h3 className="font-semibold text-ink">{channel.title}</h3>
                      <p className="mt-1 text-sm text-muted">{channel.value}</p>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          <Card className="lg:col-span-2">
            <CardBody>
              {sent ? (
                <div className="flex flex-col items-center py-16 text-center">
                  <span className="text-5xl">✅</span>
                  <h3 className="mt-4 text-lg font-semibold text-ink">Message sent</h3>
                  <p className="mt-1 max-w-sm text-sm text-muted">
                    Thanks, {name.trim() || 'there'} — a human will reply to <span className="font-medium text-ink">{email}</span> within a few hours.
                  </p>
                  <Button className="mt-6" variant="secondary" onClick={() => { setSent(false); setMessage('') }}>
                    Send another
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="font-semibold text-ink">Send us a message</h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input label="Your name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Anup Thapa" />
                    <Input label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
                  </div>
                  <Input label="Subject" value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="e.g. Help with a booking" />
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink">Message</label>
                    <textarea
                      value={message}
                      rows={5}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Tell us what happened…"
                      className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-muted">Prefer the console? Operators are managed in the help desk there too.</p>
                    <Button disabled={!valid} onClick={() => setSent(true)}>Send message</Button>
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </section>
    </div>
  )
}