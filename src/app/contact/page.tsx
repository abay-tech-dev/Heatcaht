'use client'

import Link from 'next/link'

export default function Contact() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <section className="card w-full max-w-lg p-10 text-center">
        <span aria-hidden className="text-4xl">💬</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Contact us</h1>
        <p className="mt-3 leading-relaxed text-mute">
          An issue with the widget, your account or your payment? Write to us directly, we respond quickly.
        </p>

        <a href="mailto:anthonybay.perso@gmail.com" className="btn-primary mt-8 h-12 px-6 text-base">
          anthonybay.perso@gmail.com
        </a>

        <p className="mt-8 border-t border-line pt-6 text-sm text-mute">
          Usual response time: <strong className="text-fg">under 24h</strong>
        </p>
      </section>

      <Link href="/" className="mt-6 text-sm text-mute hover:text-fg">← Back to home</Link>
    </main>
  )
}
