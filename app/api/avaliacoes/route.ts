import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromToken } from '@/lib/auth'
import { z } from 'zod'

const criarAvaliacaoSchema = z.object({
  instrutorId: z.string(),
  sessaoId: z.string().optional(),
  nota: z.number().min(1).max(5),
  comentario: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const user = await getUserFromToken(token)
    if (!user || user.tipo !== 'ALUNO') {
      return NextResponse.json(
        { error: 'Apenas alunos podem avaliar' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const data = criarAvaliacaoSchema.parse(body)

    // Verificar se já existe avaliação para esta sessão
    if (data.sessaoId) {
      const avaliacaoExistente = await prisma.rating.findUnique({
        where: { sessaoId: data.sessaoId },
      })

      if (avaliacaoExistente) {
        return NextResponse.json(
          { error: 'Esta sessão já foi avaliada' },
          { status: 400 }
        )
      }
    }

    const avaliacao = await prisma.rating.create({
      data: {
        instrutorId: data.instrutorId,
        alunoId: user.aluno!.id,
        sessaoId: data.sessaoId,
        nota: data.nota,
        comentario: data.comentario,
      },
      include: {
        instrutor: {
          include: {
            user: {
              select: {
                nome: true,
              },
            },
          },
        },
        aluno: {
          include: {
            user: {
              select: {
                nome: true,
              },
            },
          },
        },
      },
    })

    return NextResponse.json(avaliacao, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Erro ao criar avaliação:', error)
    return NextResponse.json(
      { error: 'Erro ao criar avaliação' },
      { status: 500 }
    )
  }
}

