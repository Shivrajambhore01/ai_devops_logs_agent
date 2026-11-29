import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value
  const { pathname } = request.nextUrl

  // Protected routes: dashboard, docker, github-monitor
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/docker') ||
    pathname.startsWith('/github-monitor')
  ) {
    if (!token) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('from', pathname)
      return NextResponse.redirect(loginUrl)
    }

    // Set no-cache headers on protected pages to prevent browser Back button bfcache from restoring them after logout
    const response = NextResponse.next()
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0')
    response.headers.set('Pragma', 'no-cache')
    response.headers.set('Expires', '0')
    return response
  }

  // If user is already logged in and visits /login or /signup, redirect to /dashboard
  if (pathname === '/login' || pathname === '/signup' || pathname === '/register') {
    if (token) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/docker/:path*',
    '/github-monitor/:path*',
    '/login',
    '/signup',
    '/register',
  ],
}
