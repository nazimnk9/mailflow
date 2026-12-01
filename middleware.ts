import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if access token, refresh token, or session cookie is present
  const hasAuthToken =
    request.cookies.has('metromail_access_token') ||
    request.cookies.has('metromail_refresh_token') ||
    request.cookies.get('metromail_session')?.value === 'authenticated'

  // 1. Protected routes (Customer Panel: /app/*, /dashboard/*)
  const isProtectedPath = pathname.startsWith('/app') || pathname.startsWith('/dashboard')
  if (isProtectedPath) {
    if (!hasAuthToken) {
      const response = NextResponse.redirect(new URL('/login', request.url))
      response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
      response.headers.set('Pragma', 'no-cache')
      response.headers.set('Expires', '0')
      return response
    }
    return NextResponse.next()
  }

  // 2. Auth routes when already logged in (/login, /signup)
  const isAuthPath = pathname === '/login' || pathname === '/signup'
  const isSessionExpired = request.nextUrl.searchParams.get('session_expired') === 'true'

  if (isAuthPath && isSessionExpired) {
    const response = NextResponse.next()
    response.cookies.set('metromail_access_token', '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 })
    response.cookies.set('metromail_refresh_token', '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 })
    response.cookies.set('metromail_session', '', { httpOnly: false, sameSite: 'lax', path: '/', maxAge: 0 })
    return response
  }

  if (isAuthPath && hasAuthToken) {
    const response = NextResponse.redirect(new URL('/app/overview', request.url))
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    response.headers.set('Pragma', 'no-cache')
    response.headers.set('Expires', '0')
    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/app/:path*',
    '/dashboard/:path*',
    '/login',
    '/signup',
  ],
}
