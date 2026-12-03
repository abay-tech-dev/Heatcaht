import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

const COOKIE = 'heatchat_session'

// Lu à l'exécution (pas au chargement du module) pour ne pas casser le build.
function getSecret(): Uint8Array {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) throw new Error('NEXTAUTH_SECRET manquant')
  return new TextEncoder().encode(secret)
}

export interface SessionUser {
  id: string
  twitch_id: string
  twitch_username: string
  plan: string
  widget_token: string
}

export async function createSession(user: SessionUser): Promise<string> {
  return new SignJWT({ user })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('30d')
    .sign(getSecret())
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return (payload as { user: SessionUser }).user
  } catch {
    return null
  }
}

export const COOKIE_NAME = COOKIE
