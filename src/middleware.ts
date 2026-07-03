import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || 'dev-secret-please-set-JWT_SECRET'
);

// Protège les pages internes : redirige vers /login si le jeton est absent ou invalide.
export async function middleware(request: NextRequest) {
  const token = request.cookies.get('session')?.value;

  let valid = false;
  if (token) {
    try {
      await jwtVerify(token, secret);
      valid = true;
    } catch {
      valid = false;
    }
  }

  if (!valid) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// Pages nécessitant une authentification (les pages publiques /, /login, /register ne sont pas listées)
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/tasks/:path*',
    '/hr/:path*',
    '/announcements/:path*',
    '/reports/:path*',
    '/security/:path*',
  ],
};
