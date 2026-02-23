import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, generateToken } from '@/lib/auth'
import { z } from 'zod'

const registerAlunoSchema = z.object({
  nome: z.string().min(3),
  email: z.string().email(),
  senha: z.string().min(6),
  telefone: z.string().optional(),
  cpf: z.string().optional(),
  dataNascimento: z.string().optional(),
  endereco: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().optional(),
})

const registerInstrutorSchema = z.object({
  nome: z.string().min(3),
  email: z.string().email(),
  senha: z.string().min(6),
  telefone: z.string().optional(),
  cnhCategoria: z.string(),
  anosExperiencia: z.number().min(0),
  ensinoMedio: z.boolean(),
  certificadoCurso: z.boolean(),
  descricao: z.string().optional(),
  fotoPerfil: z.string().optional(),
  credenciadoDetran: z.boolean().optional(),
  cnhValida: z.boolean().optional(),
  semPenalidade: z.boolean().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { tipo } = body

    if (tipo === 'ALUNO') {
      const data = registerAlunoSchema.parse(body)
      
      // Verificar se email já existe
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
      })

      if (existingUser) {
        return NextResponse.json(
          { error: 'Email já cadastrado' },
          { status: 400 }
        )
      }

      const senhaHash = await hashPassword(data.senha)

      const user = await prisma.user.create({
        data: {
          nome: data.nome,
          email: data.email,
          senhaHash,
          telefone: data.telefone,
          tipo: 'ALUNO',
          aluno: {
            create: {
              cpf: data.cpf,
              dataNascimento: data.dataNascimento ? new Date(data.dataNascimento) : null,
              endereco: data.endereco,
              bairro: data.bairro,
              cidade: data.cidade || 'Rio de Janeiro',
              estado: data.estado || 'RJ',
            },
          },
        },
        include: { aluno: true },
      })

      const token = generateToken({
        userId: user.id,
        email: user.email,
        tipo: 'ALUNO',
      })

      const response = NextResponse.json({
        user: {
          id: user.id,
          nome: user.nome,
          email: user.email,
          tipo: user.tipo,
        },
        token,
      })

      response.cookies.set('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 dias
      })

      return response
    } else if (tipo === 'INSTRUTOR') {
      const data = registerInstrutorSchema.parse(body)

      // Verificar se email já existe
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
      })

      if (existingUser) {
        return NextResponse.json(
          { error: 'Email já cadastrado' },
          { status: 400 }
        )
      }

      const senhaHash = await hashPassword(data.senha)

      const user = await prisma.user.create({
        data: {
          nome: data.nome,
          email: data.email,
          senhaHash,
          telefone: data.telefone,
          tipo: 'INSTRUTOR',
          instrutor: {
            create: {
              cnhCategoria: data.cnhCategoria,
              anosExperiencia: data.anosExperiencia,
              ensinoMedio: data.ensinoMedio,
              certificadoCurso: data.certificadoCurso,
              descricao: data.descricao,
              fotoPerfil: data.fotoPerfil,
              credenciadoDetran: data.credenciadoDetran || false,
              cnhValida: data.cnhValida ?? true,
              semPenalidade: data.semPenalidade ?? true,
            },
          },
        },
        include: { instrutor: true },
      })

      const token = generateToken({
        userId: user.id,
        email: user.email,
        tipo: 'INSTRUTOR',
      })

      const response = NextResponse.json({
        user: {
          id: user.id,
          nome: user.nome,
          email: user.email,
          tipo: user.tipo,
        },
        token,
      })

      response.cookies.set('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 dias
      })

      return response
    }

    return NextResponse.json(
      { error: 'Tipo de usuário inválido' },
      { status: 400 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Erro no registro:', error)
    return NextResponse.json(
      { error: 'Erro ao criar conta' },
      { status: 500 }
    )
  }
}

