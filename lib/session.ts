import "server-only"
import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

const secretKey = process.env.SESSION_SECRET
const encodedKey = new TextEncoder().encode(secretKey)

export const SESSION_COOKIE_NAME = "admin_deport_session"

export type SessionPayload = {
  userId: string
  email: string
  role: "admin" | "staff"
  expiresAt: string
}

export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(new Date(payload.expiresAt).getTime() / 1000))
    .sign(encodedKey)
}

export async function decrypt(session: string | undefined = "") {
  if (!session) return null

  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ["HS256"],
    })
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

export async function createSession(
  user: Omit<SessionPayload, "expiresAt">,
  remember = false
) {
  const durationMs = remember
    ? 30 * 24 * 60 * 60 * 1000 // 30 días
    : 24 * 60 * 60 * 1000 // 1 día

  const expiresAt = new Date(Date.now() + durationMs)
  const session = await encrypt({
    ...user,
    expiresAt: expiresAt.toISOString(),
  })

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  })
}

export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}

// Memoizado por request con React cache() para no verificar el JWT múltiples veces
export const verifySession = cache(async () => {
  const cookieStore = await cookies()
  const cookie = cookieStore.get(SESSION_COOKIE_NAME)?.value
  const session = await decrypt(cookie)

  if (!session?.userId) {
    redirect("/login")
  }

  return session
})
