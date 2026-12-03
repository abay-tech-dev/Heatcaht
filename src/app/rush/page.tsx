'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { heatTone } from '@/lib/heat'

interface Clip {
  id: string
  clip_id: string
  clip_url: string
  thumbnail_url: string | null
  hype_score: number
  created_at: string
}

export default function Rush() {
  const [clips, setClips] = useState<Clip[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetch('/api/clips')
      .then(r => r.json())
      .then(d => { setClips(d.clips ?? []); setLoading(false) })
  }, [])

  function toggleSelect(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectedClips = clips.filter(c => selected.has(c.id))

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  const stats = clips.length > 0 ? [
    { label: 'Total clips', value: clips.length },
    { label: 'Avg hype', value: Math.round(clips.reduce((a, c) => a + c.hype_score, 0) / clips.length) },
    { label: 'Best hype', value: Math.max(...clips.map(c => c.hype_score)) },
  ] : []

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-ink-950/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 font-bold tracking-tight"><span aria-hidden>🔥</span> HeatChat</Link>
            <nav className="hidden items-center gap-5 text-sm sm:flex">
              <Link href="/dashboard" className="text-mute hover:text-fg">Dashboard</Link>
              <span aria-current="page" className="font-semibold text-brand-300">Rush</span>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {selected.size > 0 && (
              <button
                onClick={() => selectedClips.forEach(c => window.open(c.clip_url, '_blank', 'noopener'))}
                className="btn-primary h-9 px-4 text-sm"
              >
                Open {selected.size} clip{selected.size > 1 ? 's' : ''} ↗
              </button>
            )}
            <a href="/api/auth/logout" className="px-2 text-sm text-mute hover:text-fg">Log out</a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8">
          <p className="eyebrow">Auto clips</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Rush</h1>
          <p className="mt-2 text-mute">Clips created from your hype moments. Select the best ones to edit.</p>
        </div>

        {stats.length > 0 && (
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            {stats.map(({ label, value }) => (
              <div key={label} className="card p-5">
                <div className="text-xs font-semibold tracking-wide text-mute uppercase">{label}</div>
                <div className="mt-2 text-3xl font-extrabold tabular-nums">{value}</div>
              </div>
            ))}
          </div>
        )}

        {loading ? (
          <p className="py-20 text-center text-mute">Loading clips…</p>
        ) : clips.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-20 text-center">
            <span aria-hidden className="text-5xl">🎬</span>
            <h2 className="mt-4 text-xl font-bold">No clips yet</h2>
            <p className="mt-2 max-w-md text-mute">Clips are created automatically when hype stays high for several seconds during a stream.</p>
            <Link href="/dashboard" className="btn-primary mt-6">Go to dashboard →</Link>
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {clips.map(clip => {
              const isSelected = selected.has(clip.id)
              const tone = heatTone(clip.hype_score)
              return (
                <li key={clip.id}>
                  <article className={`card group h-full overflow-hidden transition-all duration-150 ${isSelected ? 'border-brand-400 ring-2 ring-brand-400/60' : 'hover:border-brand-400/50'}`}>
                    <button
                      type="button"
                      onClick={() => toggleSelect(clip.id)}
                      aria-pressed={isSelected}
                      aria-label={`${isSelected ? 'Deselect' : 'Select'} clip from ${formatDate(clip.created_at)}`}
                      className="block w-full text-left"
                    >
                      <div className="relative aspect-video bg-ink-950">
                        {clip.thumbnail_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={clip.thumbnail_url} alt="" className="size-full object-cover" />
                        ) : (
                          <div aria-hidden className="flex size-full items-center justify-center text-4xl">🎬</div>
                        )}
                        <span className={`pill absolute top-3 right-3 bg-ink-950/90 ${tone.pill}`}>
                          {tone.label} · {clip.hype_score}
                        </span>
                        {isSelected && (
                          <span aria-hidden className="absolute top-3 left-3 flex size-7 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white">✓</span>
                        )}
                      </div>
                    </button>
                    <div className="flex items-center justify-between gap-3 p-4">
                      <time dateTime={clip.created_at} className="text-xs text-mute">{formatDate(clip.created_at)}</time>
                      <a
                        href={clip.clip_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-brand-300 hover:underline"
                      >
                        Watch on Twitch ↗
                      </a>
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        )}
      </main>
    </div>
  )
}
