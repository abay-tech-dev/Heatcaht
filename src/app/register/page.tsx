'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function Register() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [twitchUsername, setTwitchUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, twitch_username: twitchUsername }),
    })

    const data = await res.json()
    if (!res.ok) {
      setError(data.error)
      setLoading(false)
      return
    }

    router.push('/dashboard')
  }

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center px-4 py-16">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(50%_60%_at_50%_0%,rgba(255,78,205,0.18),transparent_70%)]" />

      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <span aria-hidden>🔥</span> HeatChat
          </Link>
          <p className="mt-2 text-mute">Create your streamer account</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-5 p-8">
          {error && (
            <div role="alert" className="rounded-xl border border-heat-hot/40 bg-heat-hot/10 px-4 py-3 text-sm text-heat-hot">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="twitch" className="mb-2 block text-sm font-medium text-mute">Twitch username</label>
            <div className="relative">
              <span aria-hidden className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-mute">#</span>
              <input id="twitch" type="text" value={twitchUsername} onChange={e => setTwitchUsername(e.target.value)} required className="field pl-8" placeholder="yourusername" />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-mute">Email</label>
            <input id="email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required className="field" placeholder="you@example.com" />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-mute">Password</label>
            <input id="password" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} className="field" placeholder="8 characters minimum" />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating…' : 'Create my account'}
          </button>

          <p className="text-center text-sm text-mute">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-brand-300 hover:underline">Log in</Link>
          </p>
        </form>
      </div>
    </main>
  )
}
