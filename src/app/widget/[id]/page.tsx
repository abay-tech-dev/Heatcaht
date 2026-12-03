'use client'

import { useState, useEffect, use } from 'react'
import { heatTone } from '@/lib/heat'

// Overlay OBS : fond transparent, pensé pour une source « Navigateur ».
export default function Widget({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [hype, setHype] = useState(0)
  const [emotes, setEmotes] = useState<string[]>([])
  const [flames, setFlames] = useState<{ id: number; x: number }[]>([])

  // Le layout racine met un fond sombre : on le retire pour l'overlay.
  useEffect(() => {
    const prev = document.body.style.background
    document.documentElement.style.background = 'transparent'
    document.body.style.background = 'transparent'
    return () => {
      document.documentElement.style.background = ''
      document.body.style.background = prev
    }
  }, [])

  useEffect(() => {
    if (!id || id === 'undefined' || id === 'demo') return

    async function fetchScore() {
      try {
        const res = await fetch(`/api/widget/score?token=${id}`, { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        const newHype = data.hypeScore ?? 0
        if (newHype >= 100) {
          setFlames((f) => [
            ...f.slice(-10),
            ...Array.from({ length: 3 }, (_, i) => ({ id: Date.now() + i, x: Math.random() * 90 })),
          ])
        }
        setHype(newHype)
        setEmotes(data.topEmotes ?? [])
      } catch {
        // réseau indisponible : on garde la dernière valeur
      }
    }

    fetchScore()
    const interval = setInterval(fetchScore, 5000)
    return () => clearInterval(interval)
  }, [id])

  useEffect(() => {
    if (flames.length === 0) return
    const t = setTimeout(() => setFlames((f) => f.slice(1)), 1500)
    return () => clearTimeout(t)
  }, [flames])

  const tone = heatTone(hype)

  return (
    <div className="inline-block min-w-[320px] p-5 font-sans">
      <div
        className="relative overflow-hidden rounded-xl border bg-ink-950/92 px-4 py-3 transition-[border-color,box-shadow] duration-500"
        style={{
          borderColor: tone.hex,
          boxShadow: `0 0 18px ${tone.hex}aa, 0 0 50px ${tone.hex}33`,
        }}
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-mute uppercase">
            <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-heat-cool" />
            Chat heat
          </span>
          <span className={`text-[10px] font-extrabold tracking-[0.2em] ${tone.text}`}>{tone.label}</span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className={`min-w-[46px] text-right text-[32px] leading-none font-black tabular-nums ${tone.text}`}>{hype}</span>
          <div className="flex-1">
            <div className="h-3.5 overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full transition-[width] duration-1000 ease-out ${tone.bg}`}
                style={{ width: `${hype}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[8px] font-semibold text-mute">
              {[0, 25, 50, 75, 100].map((t) => <span key={t}>{t}</span>)}
            </div>
          </div>
        </div>

        {emotes.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {emotes.map((e) => (
              <span key={e} className={`rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wide ${tone.pill}`}>{e}</span>
            ))}
          </div>
        )}

        {flames.length > 0 && (
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[60px] overflow-hidden">
            {flames.map((f) => (
              <span key={f.id} className="animate-flame-rise absolute bottom-0 text-[22px]" style={{ left: `${f.x}%` }}>🔥</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
