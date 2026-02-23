import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromToken } from '@/lib/auth'
import { z } from 'zod'

const criarPagamentoSchema = z.object({
  sessaoId: z.string(),
  metodoPagamento: z.string().optional(),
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
        { error: 'Apenas alunos podem pagar' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const data = criarPagamentoSchema.parse(body)

    // Buscar sessão
    const sessao = await prisma.session.findUnique({
      where: { id: data.sessaoId },
      include: {
        instrutor: true,
      },
    })

    if (!sessao) {
      return NextResponse.json(
        { error: 'Sessão não encontrada' },
        { status: 404 }
      )
    }

    if (sessao.alunoId !== user.aluno!.id) {
      return NextResponse.json(
        { error: 'Sem permissão' },
        { status: 403 }
      )
    }

    // Verificar se já existe pagamento
    const pagamentoExistente = await prisma.payment.findUnique({
      where: { sessaoId: data.sessaoId },
    })

    if (pagamentoExistente) {
      return NextResponse.json(
        { error: 'Pagamento já realizado' },
        { status: 400 }
      )
    }

    // Calcular valores
    const precoPorHora = 50 + sessao.instrutor.anosExperiencia * 5
    const valorTotal = precoPorHora * sessao.duracaoHoras
    const valorPlataforma = valorTotal * (sessao.instrutor.percentualComissao / 100)
    const valorInstrutor = valorTotal - valorPlataforma

    const pagamento = await prisma.payment.create({
      data: {
        sessaoId: data.sessaoId,
        instrutorId: sessao.instrutorId,
        alunoId: sessao.alunoId,
        valorTotal,
        valorInstrutor,
        valorPlataforma,
        statusPagamento: 'PAGO', // Em produção, aguardar confirmação do gateway
        metodoPagamento: data.metodoPagamento || 'cartao',
      },
      include: {
        sessao: {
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
          },
        },
      },
    })

    return NextResponse.json(pagamento, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Erro ao criar pagamento:', error)
    return NextResponse.json(
      { error: 'Erro ao processar pagamento' },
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

    let where: any = {}

    if (user.tipo === 'ALUNO') {
      where.alunoId = user.aluno!.id
    } else {
      where.instrutorId = user.instrutor!.id
    }

    const pagamentos = await prisma.payment.findMany({
      where,
      include: {
        sessao: {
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
        },
      },
      orderBy: {
        dataTransacao: 'desc',
      },
    })

    return NextResponse.json(pagamentos)
  } catch (error) {
    console.error('Erro ao buscar pagamentos:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pagamentos' },
      { status: 500 }
    )
  }
}

