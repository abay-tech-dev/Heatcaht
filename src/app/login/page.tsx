'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'

export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [twitchLoading, setTwitchLoading] = useState(false)

  async function handleTwitchLogin() {
    setTwitchLoading(true)
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    await supabase.auth.signInWithOAuth({
      provider: 'twitch',
      options: {
        scopes: 'clips:edit user:read:email',
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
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
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(50%_60%_at_50%_0%,rgba(145,71,255,0.25),transparent_70%)]" />

      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <span aria-hidden>🔥</span> HeatChat
          </Link>
          <p className="mt-2 text-mute">Log in to your account</p>
        </div>

        <div className="card space-y-6 p-8">
          <button
            onClick={handleTwitchLogin}
            disabled={twitchLoading}
            className="btn-primary w-full gap-2.5 bg-[#9147ff] text-base"
          >
            <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z"/>
            </svg>
            {twitchLoading ? 'Redirecting…' : 'Sign in with Twitch'}
          </button>

          <div className="flex items-center gap-3 text-xs text-mute">
            <span className="h-px flex-1 bg-line" />
            or with email
            <span className="h-px flex-1 bg-line" />
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-heat-hot/40 bg-heat-hot/10 px-4 py-3 text-sm text-heat-hot">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-mute">Email</label>
              <input id="email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required className="field" placeholder="you@example.com" />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-mute">Password</label>
              <input id="password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required className="field" placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} className="btn-ghost w-full">
              {loading ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <p className="text-center text-sm text-mute">
            No account yet?{' '}
            <Link href="/register" className="font-semibold text-brand-300 hover:underline">Create account</Link>
          </p>
        </div>
      </div>
    </main>
  )
}
