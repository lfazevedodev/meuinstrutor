import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyTokenEdge } from './lib/jwt-edge'

function isPublicPath(pathname: string) {
  // Público exato
  if (pathname === '/') return true

  // Público por prefixo
  const publicPrefixes = ['/login', '/register', '/sobre']
  return publicPrefixes.some((p) => pathname === p || pathname.startsWith(p + '/'))
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('token')?.value

  if (isPublicPath(pathname)) {
    return NextResponse.next()
  }

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  const payload = await verifyTokenEdge(token)
  if (!payload) {
    const response = NextResponse.redirect(new URL('/login', request.url))
    response.cookies.delete('token')
    return response
  }

  const isInstrutorRoute = pathname === '/instrutor' || pathname.startsWith('/instrutor/')
  const isAlunoRoute = pathname === '/aluno' || pathname.startsWith('/aluno/')

  if (isInstrutorRoute && payload.tipo !== 'INSTRUTOR') {
    return NextResponse.redirect(new URL('/aluno/dashboard', request.url))
  }

  if (isAlunoRoute && payload.tipo !== 'ALUNO') {
    return NextResponse.redirect(new URL('/instrutor/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}

