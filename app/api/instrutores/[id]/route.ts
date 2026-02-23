import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const instrutor = await prisma.instrutor.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            nome: true,
            email: true,
            telefone: true,
          },
        },
        avaliacoes: {
          include: {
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
          orderBy: {
            data: 'desc',
          },
        },
        disponibilidades: {
          where: {
            disponivel: true,
            dataHoraInicio: {
              gte: new Date(),
            },
          },
          orderBy: {
            dataHoraInicio: 'asc',
          },
        },
        veiculos: true,
      },
    })

    if (!instrutor) {
      return NextResponse.json(
        { error: 'Instrutor não encontrado' },
        { status: 404 }
      )
    }

    const avaliacoes = instrutor.avaliacoes
    const media =
      avaliacoes.length > 0
        ? avaliacoes.reduce((sum, av) => sum + av.nota, 0) / avaliacoes.length
        : 0

    const precoPorHora = 50 + instrutor.anosExperiencia * 5

    return NextResponse.json({
      ...instrutor,
      precoPorHora,
      avaliacaoMedia: media,
      totalAvaliacoes: avaliacoes.length,
    })
  } catch (error) {
    console.error('Erro ao buscar instrutor:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar instrutor' },
      { status: 500 }
    )
  }
}

