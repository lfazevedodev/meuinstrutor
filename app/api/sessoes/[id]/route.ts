import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromToken } from '@/lib/auth'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const user = await getUserFromToken(token)
    if (!user) {
      return NextResponse.json({ error: 'Usuário inválido' }, { status: 401 })
    }

    const body = await request.json()
    const { status } = body

    const sessao = await prisma.session.findUnique({
      where: { id: params.id },
    })

    if (!sessao) {
      return NextResponse.json(
        { error: 'Sessão não encontrada' },
        { status: 404 }
      )
    }

    // Verificar permissão
    if (user.tipo === 'ALUNO' && sessao.alunoId !== user.aluno!.id) {
      return NextResponse.json(
        { error: 'Sem permissão' },
        { status: 403 }
      )
    }

    if (user.tipo === 'INSTRUTOR' && sessao.instrutorId !== user.instrutor!.id) {
      return NextResponse.json(
        { error: 'Sem permissão' },
        { status: 403 }
      )
    }

    const sessaoAtualizada = await prisma.session.update({
      where: { id: params.id },
      data: { status },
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

    return NextResponse.json(sessaoAtualizada)
  } catch (error) {
    console.error('Erro ao atualizar sessão:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar sessão' },
      { status: 500 }
    )
  }
}

