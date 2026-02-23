'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

interface Instrutor {
  id: string
  nome: string
  cnhCategoria: string
  anosExperiencia: number
  descricao: string
  fotoPerfil: string | null
  precoPorHora: number
  avaliacaoMedia: number
  totalAvaliacoes: number
  credenciadoDetran: boolean
  disponibilidades: any[]
}

export default function BuscarInstrutores() {
  const [instrutores, setInstrutores] = useState<Instrutor[]>([])
  const [loading, setLoading] = useState(true)
  const [filtros, setFiltros] = useState({
    categoria: '',
    precoMin: '',
    precoMax: '',
    bairro: '',
  })

  useEffect(() => {
    buscarInstrutores()
  }, [])

  const buscarInstrutores = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filtros.categoria) params.append('categoria', filtros.categoria)
      if (filtros.precoMin) params.append('precoMin', filtros.precoMin)
      if (filtros.precoMax) params.append('precoMax', filtros.precoMax)
      if (filtros.bairro) params.append('bairro', filtros.bairro)
      params.append('disponivel', 'true')

      const response = await fetch(`/api/instrutores?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setInstrutores(data)
      }
    } catch (error) {
      console.error('Erro ao buscar instrutores:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFiltroChange = (field: string, value: string) => {
    setFiltros((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/aluno/dashboard" className="text-2xl font-bold text-blue-600">
                Meu Instrutor
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/aluno/dashboard">
                <Button variant="outline">Dashboard</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Buscar Instrutores
        </h1>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Filtros de Busca</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Categoria
                </label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={filtros.categoria}
                  onChange={(e) => handleFiltroChange('categoria', e.target.value)}
                >
                  <option value="">Todas</option>
                  <option value="A">A - Motocicleta</option>
                  <option value="B">B - Carro</option>
                  <option value="AB">AB - Carro e Motocicleta</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preço Mínimo
                </label>
                <Input
                  type="number"
                  placeholder="R$ 0"
                  value={filtros.precoMin}
                  onChange={(e) => handleFiltroChange('precoMin', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preço Máximo
                </label>
                <Input
                  type="number"
                  placeholder="R$ 200"
                  value={filtros.precoMax}
                  onChange={(e) => handleFiltroChange('precoMax', e.target.value)}
                />
              </div>

              <div className="flex items-end">
                <Button onClick={buscarInstrutores} className="w-full">
                  Buscar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <p>Carregando instrutores...</p>
        ) : instrutores.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-gray-500">
              Nenhum instrutor encontrado com os filtros selecionados.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {instrutores.map((instrutor) => (
              <Card key={instrutor.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">{instrutor.nome}</CardTitle>
                      <p className="text-sm text-gray-600 mt-1">
                        CNH {instrutor.cnhCategoria} • {instrutor.anosExperiencia} anos
                      </p>
                    </div>
                    {instrutor.credenciadoDetran && (
                      <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                        Credenciado
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center mb-2">
                        <span className="text-2xl font-bold text-blue-600">
                          {formatCurrency(instrutor.precoPorHora)}
                        </span>
                        <span className="text-gray-600 ml-1">/hora</span>
                      </div>
                      {instrutor.avaliacaoMedia > 0 && (
                        <div className="flex items-center">
                          <span className="text-yellow-500">
                            {'★'.repeat(Math.round(instrutor.avaliacaoMedia))}
                          </span>
                          <span className="text-gray-600 ml-2 text-sm">
                            {instrutor.avaliacaoMedia.toFixed(1)} ({instrutor.totalAvaliacoes} avaliações)
                          </span>
                        </div>
                      )}
                    </div>

                    {instrutor.descricao && (
                      <p className="text-sm text-gray-600 line-clamp-3">
                        {instrutor.descricao}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-sm text-gray-600">
                        {instrutor.disponibilidades.length} horários disponíveis
                      </span>
                      <Link href={`/aluno/instrutor/${instrutor.id}`}>
                        <Button>Ver Detalhes</Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

