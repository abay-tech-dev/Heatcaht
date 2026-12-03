'use client'

import { useState, useEffect, useRef } from 'react'
import { heatTone } from '@/lib/heat'

const CHAT_SEQUENCE = [
  { user: 'Faker_Fan99',   text: 'let him cook...',                delay: 0,    hype: 8   },
  { user: 'LolViewer22',   text: 'this game is so boring lol',     delay: 1200, hype: 6   },
  { user: 'xX_ADC_Xx',     text: 'bro is 0/3 already lmao',        delay: 2200, hype: 5   },
  { user: 'StreamLurker',  text: 'WAIT',                           delay: 3100, hype: 12  },
  { user: 'PogChamp2024',  text: 'he found the angle',             delay: 3600, hype: 18  },
  { user: 'ChatGoat',      text: 'PENTAKILL INCOMING??',           delay: 4000, hype: 28  },
  { user: 'HypeTrainer',   text: 'LETS GOOOOO',                    delay: 4300, hype: 42  },
  { user: 'RegularViewer', text: 'POGGERS POGGERS POGGERS',        delay: 4600, hype: 55  },
  { user: 'TwitchFan',     text: 'W W W W W W W W W',              delay: 4900, hype: 64  },
  { user: 'xX_ADC_Xx',     text: 'CRACKED BRO ABSOLUTELY CRACKED', delay: 5100, hype: 73  },
  { user: 'StreamLurker',  text: 'KEKW KEKW KEKW',                 delay: 5300, hype: 79  },
  { user: 'Faker_Fan99',   text: 'GOAT GOAT GOAT GOAT',            delay: 5500, hype: 85  },
  { user: 'LolViewer22',   text: 'INSANE PLAY OMG OMG',            delay: 5700, hype: 91  },
  { user: 'ChatGoat',      text: 'PENTAKILL !!!!!!!',              delay: 5900, hype: 97  },
  { user: 'PogChamp2024',  text: '🔥🔥🔥🔥🔥🔥🔥🔥🔥',              delay: 6100, hype: 100 },
  { user: 'HypeTrainer',   text: 'BEST PLAY OF THE YEAR',          delay: 6300, hype: 100 },
  { user: 'RegularViewer', text: 'clip that clip that!!',          delay: 6600, hype: 98  },
]

const USER_COLORS = ['#c4a3ff', '#ff8fa3', '#7dd3fc', '#fde68a', '#86efac', '#f0abfc', '#fdba74']

export default function LiveDemo() {
  const [messages, setMessages] = useState<{ user: string; text: string; color: string }[]>([])
  const [hype, setHype] = useState(0)
  const [flames, setFlames] = useState<{ id: number; x: number }[]>([])
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const feedRef = useRef<HTMLDivElement>(null)
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  function startDemo() {
    setMessages([])
    setHype(0)
    setFlames([])
    setDone(false)
    setRunning(true)
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []

    CHAT_SEQUENCE.forEach((msg, i) => {
      const color = USER_COLORS[i % USER_COLORS.length]
      const t = setTimeout(() => {
        setMessages((prev) => [...prev.slice(-30), { user: msg.user, text: msg.text, color }])
        setHype(msg.hype)
        if (msg.hype >= 100) {
          setFlames((f) => [
            ...f.slice(-8),
            ...Array.from({ length: 4 }, (_, j) => ({ id: Date.now() + j, x: Math.random() * 85 })),
          ])
        }
        if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight
        if (i === CHAT_SEQUENCE.length - 1) {
          setTimeout(() => setDone(true), 800)
          setTimeout(() => setRunning(false), 800)
        }
      }, msg.delay)
      timersRef.current.push(t)
    })
  }

  useEffect(() => () => timersRef.current.forEach(clearTimeout), [])

  useEffect(() => {
    if (flames.length === 0) return
    const t = setTimeout(() => setFlames((f) => f.slice(1)), 1600)
    return () => clearTimeout(t)
  }, [flames])

  const tone = heatTone(hype)
  const engagement = Math.min(100, Math.round(hype * 0.85))
  const toxicity = Math.max(0, Math.round((100 - hype) * 0.08))

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Fil de chat */}
      <div className="card flex min-h-[380px] flex-col overflow-hidden">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <span aria-hidden className="size-2.5 rounded-full bg-heat-hot" />
          <span aria-hidden className="size-2.5 rounded-full bg-heat-warn" />
          <span aria-hidden className="size-2.5 rounded-full bg-heat-cool" />
          <span className="ml-2 truncate text-sm font-semibold text-mute">#faker_stream — League of Legends</span>
          <span className="ml-auto flex items-center gap-1.5 text-xs font-bold text-heat-hot">
            <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-heat-hot" />
            LIVE
          </span>
        </div>

        <div ref={feedRef} role="log" aria-live="polite" className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-4 py-3">
          {messages.length === 0 && (
            <p className="mt-16 text-center text-sm text-mute">Press “Launch demo” to see it live ✨</p>
          )}
          {messages.map((m, i) => (
            <div key={i} className="text-sm leading-relaxed">
              <span className="font-bold" style={{ color: m.color }}>{m.user}: </span>
              <span className="text-fg">{m.text}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-line p-3">
          <button onClick={startDemo} disabled={running} className="btn-primary w-full">
            {running ? 'Analyzing chat…' : done ? 'Replay' : 'Launch demo'}
          </button>
        </div>
      </div>

      {/* Widget OBS */}
      <div className="card flex flex-col gap-6 p-6">
        <p className="eyebrow text-mute!">OBS widget preview</p>

        <div
          className="relative overflow-hidden rounded-xl border bg-ink-950 p-5 transition-[border-color,box-shadow] duration-500"
          style={{
            borderColor: hype > 0 ? tone.hex : undefined,
            boxShadow: hype > 0 ? `0 0 28px ${tone.hex}55` : undefined,
          }}
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[10px] font-bold tracking-[0.14em] text-mute uppercase">
              <span aria-hidden className="size-2 rounded-full bg-heat-cool" />
              Chat heat
            </span>
            <span className={`text-[10px] font-extrabold tracking-[0.2em] transition-colors duration-500 ${hype > 0 ? tone.text : 'text-mute'}`}>
              {hype > 0 ? tone.label : 'IDLE'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className={`min-w-[3ch] text-right text-4xl font-black tabular-nums transition-colors duration-500 ${hype > 0 ? tone.text : 'text-mute'}`}>
              {hype}
            </span>
            <div className="flex-1">
              <div
                role="meter"
                aria-label="Hype score"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={hype}
                className="h-3 overflow-hidden rounded-full bg-ink-800"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ease-out ${tone.bg}`}
                  style={{ width: `${hype}%` }}
                />
              </div>
            </div>
          </div>

          {flames.length > 0 && (
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-14 overflow-hidden">
              {flames.map((f) => (
                <span key={f.id} className="animate-flame-rise absolute bottom-0 text-lg" style={{ left: `${f.x}%` }}>🔥</span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {[
            { label: 'Hype', value: hype, bar: tone.bg },
            { label: 'Engagement', value: engagement, bar: 'bg-brand-400' },
            { label: 'Toxicity', value: toxicity, bar: 'bg-heat-hot' },
          ].map(({ label, value, bar }) => (
            <div key={label}>
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="font-semibold text-mute">{label}</span>
                <span className="font-bold tabular-nums text-fg">{value}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-ink-800">
                <div className={`h-full rounded-full transition-[width] duration-700 ease-out ${bar}`} style={{ width: `${value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
