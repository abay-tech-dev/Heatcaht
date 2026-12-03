'use client'

import Link from 'next/link'
import LiveDemo from '@/components/LiveDemo'

async function handleCheckout(plan: string) {
  const res = await fetch('/api/stripe/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan }),
  })
  const data = await res.json()
  if (data.url) window.location.href = data.url
  else window.location.href = '/login'
}

const FEATURES = [
  {
    title: 'Hype score',
    desc: 'AI reads your chat every few seconds and tells you when it actually goes wild, not just when someone types "W".',
    icon: 'M3 17l6-6 4 4 8-8M14 7h7v7',
  },
  {
    title: 'OBS widget',
    desc: 'A compact overlay that drops into any scene. Your viewers see the heat without leaving the stream.',
    icon: 'M4 5h16v11H4zM8 20h8M12 16v4',
  },
  {
    title: 'Auto clips',
    desc: 'When hype stays high for several seconds, HeatChat creates a Twitch clip so the best moment is never lost.',
    icon: 'M6 6l12 12M18 6L6 18M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0',
  },
]

export default function Home() {
  return (
    <main className="relative isolate overflow-hidden">
      {/* Halo décoratif (aria-hidden, sans interaction) */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[46rem] bg-[radial-gradient(60%_50%_at_50%_0%,rgba(145,71,255,0.28),transparent_70%),radial-gradient(40%_40%_at_80%_20%,rgba(255,78,205,0.16),transparent_70%)]" />

      {/* Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span aria-hidden className="text-xl">🔥</span> HeatChat
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/login" className="rounded-lg px-3 py-2 text-mute hover:text-fg">Log in</Link>
          <Link href="/register" className="btn-primary h-9! px-4! text-sm">Get started</Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto flex max-w-4xl flex-col items-center px-6 pt-16 pb-24 text-center sm:pt-24">
        <span className="pill border-brand-400/40 bg-brand-500/10 text-brand-300">
          Limited beta access
        </span>
        <h1 className="mt-6 text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-7xl">
          Feel the heat<br />
          <span className="bg-linear-to-r from-brand-400 via-pink to-heat-hot bg-clip-text text-transparent">
            of your chat
          </span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mute">
          Real-time AI analytics for Twitch streamers: hype score, engagement and toxicity, shown live in OBS.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link href="/register" className="btn-primary h-12 px-7 text-base shadow-[0_0_40px_rgba(145,71,255,0.35)]">
            Try for free →
          </Link>
          <a href="#pricing" className="btn-ghost h-12 px-7 text-base">See pricing</a>
        </div>
      </section>

      {/* Démo */}
      <section className="mx-auto max-w-6xl px-6 pb-28">
        <div className="mb-10 text-center">
          <p className="eyebrow">Live preview</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">See it in action</h2>
          <p className="mt-3 text-mute">Watch the score climb as the chat gets louder.</p>
        </div>
        <LiveDemo />
      </section>

      {/* Fonctionnalités */}
      <section className="mx-auto max-w-6xl px-6 pb-28">
        <h2 className="mb-12 text-center text-3xl font-bold tracking-tight sm:text-4xl">
          Everything you need to understand your chat
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {FEATURES.map((f) => (
            <article key={f.title} className="card group p-7 transition-colors hover:border-brand-400/60">
              <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
                <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={f.icon} />
                </svg>
              </div>
              <h3 className="text-lg font-bold">{f.title}</h3>
              <p className="mt-2 leading-relaxed text-mute">{f.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Tarif */}
      <section id="pricing" className="mx-auto max-w-md px-6 pb-28 text-center">
        <h2 className="text-3xl font-bold tracking-tight">Simple pricing</h2>
        <p className="mt-3 mb-10 text-mute">Full access, once, forever.</p>

        <div className="card relative overflow-hidden border-brand-400/50 p-10 text-left shadow-[0_0_60px_rgba(145,71,255,0.18)]">
          <div aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-linear-to-r from-brand-500 to-pink" />
          <span className="pill border-brand-400/40 bg-brand-500/15 text-brand-300">Beta</span>
          <h3 className="mt-5 text-2xl font-extrabold">Beta access</h3>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-extrabold">$4</span>
            <span className="text-mute">one-time payment</span>
          </div>

          <ul className="mt-8 divide-y divide-line">
            {['Real-time OBS widget', 'AI hype score', 'Toxicity detection', 'Lifetime access at beta price'].map((feature) => (
              <li key={feature} className="flex items-center gap-3 py-3 text-sm">
                <span aria-hidden className="font-bold text-brand-300">✓</span>
                {feature}
              </li>
            ))}
          </ul>

          <button onClick={() => handleCheckout('beta')} className="btn-primary mt-8 h-12 w-full text-base">
            Get beta access →
          </button>
        </div>
      </section>

      <footer className="border-t border-line px-6 py-10 text-center text-sm text-mute">
        <div className="mb-3 flex justify-center gap-6">
          <Link href="/contact" className="hover:text-fg">Contact</Link>
          <Link href="/register" className="hover:text-fg">Create account</Link>
        </div>
        © {new Date().getFullYear()} HeatChat
      </footer>
    </main>
  )
}
