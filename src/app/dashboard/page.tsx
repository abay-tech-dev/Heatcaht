'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { heatTone, toxicityLabel } from '@/lib/heat'

interface SessionUser {
  id: string
  twitch_username: string
  plan: string
  widget_token: string
}

interface Message {
  id: number
  user: string
  text: string
  timestamp: Date
}

interface Analysis {
  hypeScore: number
  engagementScore: number
  toxicityScore: number
  summary: string
  topEmotes: string[]
}

const HISTORY_SIZE = 60 // ~2 min à raison d'un point toutes les 2 s

export default function Dashboard() {
  const [messages, setMessages] = useState<Message[]>([])
  const [analysis, setAnalysis] = useState<Analysis>({
    hypeScore: 0,
    engagementScore: 0,
    toxicityScore: 0,
    summary: 'Waiting for analysis...',
    topEmotes: [],
  })
  const [history, setHistory] = useState<number[]>([])
  const [input, setInput] = useState('')
  const [channel, setChannel] = useState('demo')
  const [channelInput, setChannelInput] = useState('')
  const [isLive, setIsLive] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null)
  const [clipCreating, setClipCreating] = useState(false)
  const userRef = useRef<SessionUser | null>(null) // lu par la boucle d'analyse (évite une valeur périmée)
  const lastClipRef = useRef(0)
  const clipBusyRef = useRef(false)
  const hypeHighRef = useRef<number>(0) // timestamp when hype first went above threshold
  const twitchClientRef = useRef<WebSocket | null>(null)
  const feedRef = useRef<HTMLDivElement>(null)
  const msgIdRef = useRef(0)
  const batchRef = useRef<string[]>([])

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(u => {
      if (u) {
        userRef.current = u
        setSessionUser(u)
        setChannel(u.twitch_username)
        setChannelInput(u.twitch_username)
      }
    })
  }, [])

  // Analyse le lot de messages toutes les 2 secondes
  useEffect(() => {
    const interval = setInterval(async () => {
      if (batchRef.current.length === 0) return
      const toAnalyze = [...batchRef.current]
      batchRef.current = []
      setIsAnalyzing(true)
      try {
        const res = await fetch('/api/chat/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ messages: toAnalyze }),
        })
        if (res.ok) {
          const data = await res.json()
          if (data.hypeScore !== undefined) {
            setAnalysis(data)
            setHistory(h => [...h.slice(-(HISTORY_SIZE - 1)), data.hypeScore])

            // Auto-clip : hype élevé pendant 5 s, max 1 clip toutes les 2 min
            if (data.hypeScore >= 50 && userRef.current) {
              const now = Date.now()
              if (hypeHighRef.current === 0) hypeHighRef.current = now
              const hypeDuration = now - hypeHighRef.current
              const cooldown = now - lastClipRef.current > 120_000
              if (hypeDuration >= 5_000 && cooldown && !clipBusyRef.current) {
                clipBusyRef.current = true
                setClipCreating(true)
                hypeHighRef.current = 0
                lastClipRef.current = now
                fetch('/api/clips', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify({ hype_score: data.hypeScore }),
                }).finally(() => {
                  clipBusyRef.current = false
                  setClipCreating(false)
                })
              }
            } else {
              hypeHighRef.current = 0
            }
          }
        }
      } catch {
        // API non configurée : on garde les dernières valeurs
      } finally {
        setIsAnalyzing(false)
      }
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  function addMessage(user: string, text: string) {
    const msg: Message = { id: msgIdRef.current++, user, text, timestamp: new Date() }
    setMessages((prev) => [...prev.slice(-49), msg])
    batchRef.current.push(`${user}: ${text}`)
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight
    }
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim()) return
    addMessage('You', input.trim())
    setInput('')
  }

  function connectTwitch() {
    if (twitchClientRef.current) twitchClientRef.current.close()
    const ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443')
    twitchClientRef.current = ws

    ws.onopen = () => {
      ws.send('PASS oauth:anonymous')
      ws.send('NICK justinfan12345')
      ws.send(`JOIN #${channelInput.toLowerCase()}`)
      setIsLive(true)
      setChannel(channelInput.toLowerCase())
      setMessages([])
      setHistory([])
    }

    ws.onmessage = (event) => {
      const line = event.data as string
      if (line.startsWith('PING')) {
        ws.send('PONG :tmi.twitch.tv')
        return
      }
      const match = line.match(/^:(\w+)!\w+@\w+\.tmi\.twitch\.tv PRIVMSG #\w+ :(.+)/)
      if (match) addMessage(match[1], match[2].trim())
    }

    ws.onclose = () => setIsLive(false)
    ws.onerror = () => setIsLive(false)
  }

  function disconnectTwitch() {
    twitchClientRef.current?.close()
    twitchClientRef.current = null
    setIsLive(false)
  }

  async function forceClip() {
    setClipCreating(true)
    try {
      await fetch('/api/clips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ hype_score: analysis.hypeScore }),
      })
    } finally {
      setClipCreating(false)
    }
  }

  const hype = heatTone(analysis.hypeScore)
  const toxicity = toxicityLabel(analysis.toxicityScore)

  return (
    <div className="min-h-screen">
      {/* Barre supérieure */}
      <header className="sticky top-0 z-20 border-b border-line bg-ink-950/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-6">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
            <span aria-hidden>🔥</span> HeatChat
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {sessionUser ? (
              <>
                <span className="hidden text-sm text-mute md:inline">#{sessionUser.twitch_username}</span>
                <span className="pill border-brand-400/40 bg-brand-500/10 text-brand-300 uppercase">{sessionUser.plan}</span>
                {clipCreating && (
                  <span role="status" className="hidden items-center gap-1.5 text-xs text-heat-warn sm:flex">
                    <span aria-hidden className="size-2 animate-pulse rounded-full bg-heat-warn" />
                    Creating clip…
                  </span>
                )}
                <Link href="/rush" className="btn-ghost hidden h-9 px-3.5 text-sm md:inline-flex">Rush</Link>
                <button onClick={forceClip} disabled={clipCreating} className="btn-ghost hidden h-9 px-3.5 text-sm lg:inline-flex">
                  {clipCreating ? 'Clipping…' : 'Force clip'}
                </button>
                <Link href={`/widget/${sessionUser.widget_token}`} target="_blank" className="btn-primary h-9 px-3.5 text-sm">
                  OBS widget ↗
                </Link>
                <a href="/api/auth/logout" className="px-2 text-sm text-mute hover:text-fg">Log out</a>
              </>
            ) : (
              <>
                <span className="hidden text-sm text-mute sm:inline">Channel #{channel}</span>
                <Link href={`/widget/${channel}`} target="_blank" className="btn-ghost hidden h-9 px-3.5 text-sm sm:inline-flex">OBS widget ↗</Link>
                <Link href="/login" className="btn-primary h-9 px-3.5 text-sm">Sign in with Twitch</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Connexion au chat */}
      <div className="border-b border-line bg-ink-900/60">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-6 py-3">
          <label htmlFor="channel" className="sr-only">Twitch channel</label>
          <div className="relative w-full max-w-xs">
            <span aria-hidden className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-mute">#</span>
            <input
              id="channel"
              value={channelInput}
              onChange={e => setChannelInput(e.target.value)}
              placeholder="twitch username"
              className="field pl-8"
            />
          </div>

          {isLive ? (
            <button onClick={disconnectTwitch} className="btn-live h-10 gap-2">
              <span aria-hidden className="size-2 rounded-full bg-white" />
              Stop
            </button>
          ) : (
            <button onClick={connectTwitch} disabled={!channelInput.trim()} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-heat-cool px-5 text-sm font-semibold text-ink-950 transition-colors duration-150 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">
              Connect chat
            </button>
          )}

          {isLive ? (
            <span className="flex items-center gap-2 text-sm font-medium text-heat-cool">
              <span aria-hidden className="size-2 animate-pulse rounded-full bg-heat-cool" />
              Live · #{channel}
            </span>
          ) : (
            <span className="text-sm text-mute">Not connected</span>
          )}

          {isAnalyzing && <span className="ml-auto text-xs text-brand-300" role="status">Analyzing…</span>}
        </div>
      </div>

      <main className="mx-auto grid max-w-[1400px] gap-6 p-6 lg:grid-cols-[380px_1fr]">
        {/* Colonne gauche : scores */}
        <section aria-label="Live scores" className="flex flex-col gap-4">
          <ScoreCard
            title="Hype"
            value={analysis.hypeScore}
            barClass={hype.bg}
            status={<span className={`pill ${hype.pill}`}>{hype.label}</span>}
          />
          <ScoreCard
            title="Engagement"
            value={analysis.engagementScore}
            barClass="bg-brand-400"
            status={<span className="pill border-brand-400/40 bg-brand-500/10 text-brand-300">{analysis.engagementScore >= 60 ? 'Strong' : 'Building'}</span>}
          />
          <ScoreCard
            title="Toxicity"
            value={analysis.toxicityScore}
            barClass="bg-heat-hot"
            status={<span className={`text-sm font-semibold ${toxicity.text}`}>{toxicity.label}</span>}
          />

          <div className="card p-5">
            <h3 className="mb-3 flex items-baseline justify-between">
              <span className="text-sm font-semibold">Hype over time</span>
              <span className="text-xs text-mute">last {HISTORY_SIZE} updates</span>
            </h3>
            <HypeChart values={history} />
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-mute">AI summary</h3>
            <p className="mt-2 text-sm leading-relaxed">{analysis.summary}</p>
            <h3 className="mt-5 text-sm font-semibold text-mute">Top words</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {analysis.topEmotes.length === 0 && <span className="text-sm text-mute">No data yet</span>}
              {analysis.topEmotes.map((e) => (
                <span key={e} className="rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-300">{e}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Colonne droite : fil de chat */}
        <section aria-label="Live chat feed" className="card flex h-[calc(100vh-12rem)] min-h-[480px] flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-semibold">Live chat</h2>
            <span className="text-xs text-mute tabular-nums">{messages.length} messages</span>
          </div>

          <div ref={feedRef} role="log" aria-live="off" className="flex flex-1 flex-col gap-2 overflow-y-auto p-5">
            {messages.length === 0 && !isLive && (
              <div className="m-auto flex max-w-sm flex-col items-center gap-3 text-center">
                <span aria-hidden className="text-4xl">💬</span>
                <p className="font-medium">Connect a channel to see the chat live</p>
                <p className="text-sm text-mute">Enter a Twitch username above and click “Connect chat”.</p>
              </div>
            )}
            {messages.map((msg) => (
              <div key={msg.id} className="text-sm leading-relaxed">
                <span className="font-semibold text-brand-300">{msg.user}: </span>
                <span className="text-fg/90">{msg.text}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex gap-3 border-t border-line p-4">
            <label htmlFor="test-msg" className="sr-only">Test message</label>
            <input
              id="test-msg"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a test message…"
              className="field"
            />
            <button type="submit" className="btn-primary h-11 shrink-0">Send</button>
          </form>
        </section>
      </main>
    </div>
  )
}

function ScoreCard({ title, value, barClass, status }: {
  title: string
  value: number
  barClass: string
  status: React.ReactNode
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-mute">{title}</h3>
        {status}
      </div>
      <div className="mt-2 flex items-end justify-between gap-4">
        <span className="text-4xl font-extrabold tabular-nums">{value}</span>
        <span className="pb-1 text-xs text-mute">/ 100</span>
      </div>
      <div
        role="meter"
        aria-label={`${title} score`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className="mt-4 h-2 overflow-hidden rounded-full bg-ink-800"
      >
        <div className={`h-full rounded-full transition-[width] duration-700 ease-out ${barClass}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

// Graphique en courbe, un seul axe (0–100), survol avec infobulle.
function HypeChart({ values }: { values: number[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 600
  const H = 160
  const P = { t: 12, b: 12, l: 8, r: 8 }
  const innerW = W - P.l - P.r
  const innerH = H - P.t - P.b

  const points = values.map((v, i) => ({
    x: P.l + (i / (HISTORY_SIZE - 1)) * innerW,
    y: P.t + innerH - (v / 100) * innerH,
    v,
    i,
  }))

  if (values.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-line text-sm text-mute">
        Waiting for chat data
      </div>
    )
  }

  const line = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const area = `${points[0].x.toFixed(1)},${P.t + innerH} ${line} ${points[points.length - 1].x.toFixed(1)},${P.t + innerH}`
  const active = hover !== null ? points[Math.min(hover, points.length - 1)] : null

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * W
    const idx = Math.round(((x - P.l) / innerW) * (HISTORY_SIZE - 1))
    setHover(Math.max(0, Math.min(points.length - 1, idx)))
  }

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-40 w-full"
        role="img"
        aria-label={`Hype line chart, latest value ${values[values.length - 1]}`}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="hype-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#9147ff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#9147ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 50, 100].map((g) => {
          const y = P.t + innerH - (g / 100) * innerH
          return (
            <g key={g}>
              <line x1={P.l} x2={W - P.r} y1={y} y2={y} stroke="#2a2a36" strokeDasharray={g === 0 ? undefined : '3 4'} />
              <text x={W - P.r} y={y - 3} textAnchor="end" fill="#9a9aa8" fontSize="10">{g}</text>
            </g>
          )
        })}
        <polygon points={area} fill="url(#hype-fill)" />
        <polyline points={line} fill="none" stroke="#c4a3ff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {active && (
          <g>
            <line x1={active.x} x2={active.x} y1={P.t} y2={P.t + innerH} stroke="#c4a3ff" strokeOpacity="0.5" />
            <circle cx={active.x} cy={active.y} r="4" fill="#0b0b0e" stroke="#c4a3ff" strokeWidth="2" />
          </g>
        )}
      </svg>
      {active && (
        <div
          className="pointer-events-none absolute -top-2 rounded-lg border border-line bg-ink-950 px-2 py-1 text-xs font-bold tabular-nums shadow-lg"
          style={{ left: `${(active.x / W) * 100}%`, transform: 'translateX(-50%)' }}
        >
          Hype {active.v}
        </div>
      )}
    </div>
  )
}
