import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const bairro = searchParams.get('bairro')
    const categoria = searchParams.get('categoria')
    const precoMin = searchParams.get('precoMin')
    const precoMax = searchParams.get('precoMax')
    const disponivel = searchParams.get('disponivel') === 'true'

    // Construir filtros
    const where: any = {
      user: {
        tipo: 'INSTRUTOR',
      },
      cnhValida: true,
      semPenalidade: true,
    }

    if (categoria) {
      where.cnhCategoria = {
        contains: categoria,
      }
    }

    // Buscar instrutores com suas avaliações e disponibilidades
    const instrutores = await prisma.instrutor.findMany({
      where,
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
        },
        disponibilidades: disponivel
          ? {
              where: {
                disponivel: true,
                dataHoraInicio: {
                  gte: new Date(),
                },
              },
            }
          : false,
        veiculos: true,
      },
    })

    // Calcular média de avaliações e filtrar por preço
    const instrutoresComMedia = instrutores.map((instrutor) => {
      const avaliacoes = instrutor.avaliacoes
      const media =
        avaliacoes.length > 0
          ? avaliacoes.reduce((sum, av) => sum + av.nota, 0) / avaliacoes.length
          : 0

      // Preço por hora (exemplo: baseado em anos de experiência)
      const precoPorHora = 50 + instrutor.anosExperiencia * 5

      return {
        id: instrutor.id,
        userId: instrutor.userId,
        nome: instrutor.user.nome,
        email: instrutor.user.email,
        telefone: instrutor.user.telefone,
        cnhCategoria: instrutor.cnhCategoria,
        anosExperiencia: instrutor.anosExperiencia,
        descricao: instrutor.descricao,
        fotoPerfil: instrutor.fotoPerfil,
        credenciadoDetran: instrutor.credenciadoDetran,
        precoPorHora,
        avaliacaoMedia: media,
        totalAvaliacoes: avaliacoes.length,
        disponibilidades: instrutor.disponibilidades || [],
        veiculos: instrutor.veiculos,
        avaliacoes: avaliacoes.slice(0, 5), // Últimas 5 avaliações
      }
    })

    // Filtrar por preço se fornecido
    let resultado = instrutoresComMedia
    if (precoMin) {
      resultado = resultado.filter((i) => i.precoPorHora >= parseFloat(precoMin))
    }
    if (precoMax) {
      resultado = resultado.filter((i) => i.precoPorHora <= parseFloat(precoMax))
    }

    // Filtrar por bairro (se implementado geolocalização)
    if (bairro) {
      // Por enquanto, apenas retornar todos
      // Futuramente, pode filtrar por bairro do instrutor ou disponibilidade
    }

    // Ordenar por avaliação média (maior primeiro)
    resultado.sort((a, b) => b.avaliacaoMedia - a.avaliacaoMedia)

    return NextResponse.json(resultado)
  } catch (error) {
    console.error('Erro ao buscar instrutores:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar instrutores' },
      { status: 500 }
    )
  }
}

