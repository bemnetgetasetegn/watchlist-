import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const coupleId = request.cookies.get('omd_couple_id')?.value;
  const { pathname } = request.nextUrl;

  // Public paths that don't require a couple
  const publicPaths = ['/', '/onboarding'];
  const isPublic = publicPaths.some(p => pathname === p || pathname.startsWith('/api') || pathname.startsWith('/_next') || pathname.startsWith('/favicon'));

  if (!coupleId && !isPublic) {
    return NextResponse.redirect(new URL('/onboarding', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
};
