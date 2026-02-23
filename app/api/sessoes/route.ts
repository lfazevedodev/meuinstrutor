import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromToken } from '@/lib/auth'
import { z } from 'zod'

const criarSessaoSchema = z.object({
  instrutorId: z.string(),
  dataHoraAgendada: z.string(),
  duracaoHoras: z.number().min(0.5).max(8),
  enderecoAula: z.string(),
  bairroAula: z.string().optional(),
  veiculoId: z.string().optional(),
  observacoes: z.string().optional(),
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
        { error: 'Apenas alunos podem agendar aulas' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const data = criarSessaoSchema.parse(body)

    // Verificar se o instrutor existe
    const instrutor = await prisma.instrutor.findUnique({
      where: { id: data.instrutorId },
    })

    if (!instrutor) {
      return NextResponse.json(
        { error: 'Instrutor não encontrado' },
        { status: 404 }
      )
    }

    // Verificar conflitos de horário
    const dataHoraInicio = new Date(data.dataHoraAgendada)
    const dataHoraFim = new Date(
      dataHoraInicio.getTime() + data.duracaoHoras * 60 * 60 * 1000
    )

    const conflito = await prisma.session.findFirst({
      where: {
        instrutorId: data.instrutorId,
        status: {
          in: ['PENDENTE', 'CONFIRMADA'],
        },
        OR: [
          {
            AND: [
              { dataHoraAgendada: { lte: dataHoraInicio } },
              {
                dataHoraAgendada: {
                  gte: new Date(
                    dataHoraInicio.getTime() - data.duracaoHoras * 60 * 60 * 1000
                  ),
                },
              },
            ],
          },
          {
            AND: [
              { dataHoraAgendada: { gte: dataHoraInicio } },
              { dataHoraAgendada: { lte: dataHoraFim } },
            ],
          },
        ],
      },
    })

    if (conflito) {
      return NextResponse.json(
        { error: 'Horário já está ocupado' },
        { status: 400 }
      )
    }

    // Criar sessão
    const sessao = await prisma.session.create({
      data: {
        instrutorId: data.instrutorId,
        alunoId: user.aluno!.id,
        dataHoraAgendada: dataHoraInicio,
        duracaoHoras: data.duracaoHoras,
        enderecoAula: data.enderecoAula,
        bairroAula: data.bairroAula,
        veiculoId: data.veiculoId,
        observacoes: data.observacoes,
        status: 'PENDENTE',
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

    return NextResponse.json(sessao, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Erro ao criar sessão:', error)
    return NextResponse.json(
      { error: 'Erro ao agendar aula' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const user = await getUserFromToken(token)
    if (!user) {
      return NextResponse.json({ error: 'Usuário inválido' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    let where: any = {}

    if (user.tipo === 'ALUNO') {
      where.alunoId = user.aluno!.id
    } else {
      where.instrutorId = user.instrutor!.id
    }

    if (status) {
      where.status = status.toUpperCase()
    }

    const sessoes = await prisma.session.findMany({
      where,
      include: {
        instrutor: {
          include: {
            user: {
              select: {
                nome: true,
                telefone: true,
              },
            },
          },
        },
        aluno: {
          include: {
            user: {
              select: {
                nome: true,
                telefone: true,
              },
            },
          },
        },
        avaliacao: true,
        pagamento: true,
      },
      orderBy: {
        dataHoraAgendada: 'desc',
      },
    })

    return NextResponse.json(sessoes)
  } catch (error) {
    console.error('Erro ao buscar sessões:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar sessões' },
      { status: 500 }
    )
  }
}

