import { NextResponse, type NextRequest } from "next/server"
import { decrypt, SESSION_COOKIE_NAME } from "@/lib/session"

const publicRoutes = ["/login", "/forgot-password"]

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname
  const isPublicRoute = publicRoutes.some((route) => path.startsWith(route))

  const cookie = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const session = await decrypt(cookie)
  const isAuthenticated = Boolean(session?.userId)

  // 1. Si entra a la raíz ("/")
  if (path === "/") {
    const destination = isAuthenticated ? "/dashboard" : "/login"
    const response = NextResponse.redirect(
      new URL(destination, request.nextUrl)
    )

    // Si traía una cookie vencida o inválida, la limpiamos
    if (cookie && !isAuthenticated) {
      response.cookies.delete(SESSION_COOKIE_NAME)
    }

    return response
  }

  // 2. Si entra a cualquier ruta privada sin sesión o con sesión expirada
  if (!isPublicRoute && !isAuthenticated) {
    const response = NextResponse.redirect(new URL("/login", request.nextUrl))

    if (cookie) {
      response.cookies.delete(SESSION_COOKIE_NAME)
    }

    return response
  }

  // 3. Si ya está logueado e intenta entrar a /login
  if (isPublicRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.nextUrl))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$).*)",
  ],
}
