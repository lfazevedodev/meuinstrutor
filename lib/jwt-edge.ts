import { jwtVerify } from 'jose'

export type TokenPayload = {
  userId: string
  email: string
  tipo: 'ALUNO' | 'INSTRUTOR'
  iat?: number
  exp?: number
}

export async function verifyTokenEdge(token: string): Promise<TokenPayload | null> {
  const secret = process.env.JWT_SECRET
  if (!secret) return null

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret))
    return payload as TokenPayload
  } catch {
    return null
  }
}


