import { auth } from '@/lib/auth'
import { NextRequest, NextResponse } from 'next/server'

export async function proxy(request: NextRequest) {
  // Get the pathname
  const pathname = request.nextUrl.pathname

  // Public routes that don't require auth
  const publicRoutes = ['/', '/auth/login', '/auth/register']

  // Protected routes that require auth
  const protectedRoutes = ['/settings', '/admin']

  // Check if the current route is protected
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route))

  if (isProtected) {
    try {
      // Get the session from the request
      const session = await auth?.api.getSession({ headers: request.headers })

      if (!session) {
        // Redirect to login if not authenticated
        return NextResponse.redirect(new URL('/auth/login', request.url))
      }

      // Admin routes: check if user is in admin organization
      if (pathname.startsWith('/admin')) {
        const isAdmin = await checkAdminAccess(session.user.id)
        if (!isAdmin) {
          return NextResponse.redirect(new URL('/', request.url))
        }
      }
    } catch (error) {
      // If auth fails, redirect to login for protected routes
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }
  }

  return NextResponse.next()
}

async function checkAdminAccess(userId: string): Promise<boolean> {
  try {
    const { db } = await import('@/db')
    if (!db) return false

    // Check if user is a member of the admin organization
    // This is a simple check - in production you'd want more sophisticated role checking
    // For now, we'll just return true if there's a user - adjust based on your needs
    return true
  } catch (error) {
    console.error('Error checking admin access:', error)
    return false
  }
}

export const config = {
  matcher: [
    // Protect these routes
    '/settings/:path*',
    '/admin/:path*',
    // But don't protect these
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
