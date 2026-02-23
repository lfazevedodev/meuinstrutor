'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDateTime } from '@/lib/utils'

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
  disponibilidades: Array<{
    id: string
    dataHoraInicio: string
    dataHoraFim: string
  }>
  avaliacoes: Array<{
    nota: number
    comentario: string | null
    aluno: {
      user: {
        nome: string
      }
    }
  }>
}

export default function DetalhesInstrutor() {
  const params = useParams()
  const router = useRouter()
  const [instrutor, setInstrutor] = useState<Instrutor | null>(null)
  const [loading, setLoading] = useState(true)
  const [agendando, setAgendando] = useState(false)
  const [formData, setFormData] = useState({
    dataHoraAgendada: '',
    duracaoHoras: '1',
    enderecoAula: '',
    bairroAula: '',
    observacoes: '',
  })

  useEffect(() => {
    if (params.id) {
      fetchInstrutor()
    }
  }, [params.id])

  const fetchInstrutor = async () => {
    try {
      const response = await fetch(`/api/instrutores/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setInstrutor(data)
      }
    } catch (error) {
      console.error('Erro ao buscar instrutor:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAgendar = async (e: React.FormEvent) => {
    e.preventDefault()
    setAgendando(true)

    try {
      const response = await fetch('/api/sessoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instrutorId: params.id,
          ...formData,
          duracaoHoras: parseFloat(formData.duracaoHoras),
        }),
      })

      if (response.ok) {
        router.push('/aluno/dashboard')
      } else {
        const error = await response.json()
        alert(error.error || 'Erro ao agendar aula')
      }
    } catch (error) {
      console.error('Erro ao agendar:', error)
      alert('Erro ao agendar aula')
    } finally {
      setAgendando(false)
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>
  }

  if (!instrutor) {
    return <div className="min-h-screen flex items-center justify-center">Instrutor não encontrado</div>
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
              <Link href="/aluno/buscar">
                <Button variant="outline">Voltar</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">{instrutor.nome}</CardTitle>
                    <p className="text-gray-600 mt-1">
                      CNH {instrutor.cnhCategoria} • {instrutor.anosExperiencia} anos de experiência
                    </p>
                  </div>
                  {instrutor.credenciadoDetran && (
                    <span className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded">
                      Credenciado Detran-RJ
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <div className="flex items-center mb-2">
                    <span className="text-3xl font-bold text-blue-600">
                      {formatCurrency(instrutor.precoPorHora)}
                    </span>
                    <span className="text-gray-600 ml-1">/hora</span>
                  </div>
                  {instrutor.avaliacaoMedia > 0 && (
                    <div className="flex items-center">
                      <span className="text-yellow-500 text-xl">
                        {'★'.repeat(Math.round(instrutor.avaliacaoMedia))}
                      </span>
                      <span className="text-gray-600 ml-2">
                        {instrutor.avaliacaoMedia.toFixed(1)} ({instrutor.totalAvaliacoes} avaliações)
                      </span>
                    </div>
                  )}
                </div>

                {instrutor.descricao && (
                  <div className="mt-4">
                    <h3 className="font-semibold mb-2">Sobre</h3>
                    <p className="text-gray-700">{instrutor.descricao}</p>
                  </div>
                )}

                {instrutor.avaliacoes.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-semibold mb-4">Avaliações</h3>
                    <div className="space-y-4">
                      {instrutor.avaliacoes.map((avaliacao, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold">
                              {avaliacao.aluno.user.nome}
                            </span>
                            <span className="text-yellow-500">
                              {'★'.repeat(avaliacao.nota)}
                            </span>
                          </div>
                          {avaliacao.comentario && (
                            <p className="text-gray-700">{avaliacao.comentario}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Agendar Aula</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAgendar} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Data e Hora *
                    </label>
                    <Input
                      type="datetime-local"
                      required
                      value={formData.dataHoraAgendada}
                      onChange={(e) =>
                        setFormData({ ...formData, dataHoraAgendada: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Duração (horas) *
                    </label>
                    <Input
                      type="number"
                      min="0.5"
                      max="8"
                      step="0.5"
                      required
                      value={formData.duracaoHoras}
                      onChange={(e) =>
                        setFormData({ ...formData, duracaoHoras: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Endereço da Aula *
                    </label>
                    <Input
                      required
                      value={formData.enderecoAula}
                      onChange={(e) =>
                        setFormData({ ...formData, enderecoAula: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Bairro
                    </label>
                    <Input
                      value={formData.bairroAula}
                      onChange={(e) =>
                        setFormData({ ...formData, bairroAula: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Observações
                    </label>
                    <textarea
                      className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={formData.observacoes}
                      onChange={(e) =>
                        setFormData({ ...formData, observacoes: e.target.value })
                      }
                    />
                  </div>

                  <Button type="submit" className="w-full" disabled={agendando}>
                    {agendando ? 'Agendando...' : 'Agendar Aula'}
                  </Button>

                  <div className="text-sm text-gray-600 mt-4">
                    <p className="font-semibold mb-2">Valor estimado:</p>
                    <p className="text-lg font-bold text-blue-600">
                      {formatCurrency(
                        instrutor.precoPorHora * parseFloat(formData.duracaoHoras || '1')
                      )}
                    </p>
                  </div>
                </form>
              </CardContent>
            </Card>

            {instrutor.disponibilidades.length > 0 && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Horários Disponíveis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {instrutor.disponibilidades.slice(0, 5).map((disp) => (
                      <div
                        key={disp.id}
                        className="text-sm text-gray-700 p-2 bg-gray-50 rounded"
                      >
                        {formatDateTime(disp.dataHoraInicio)} -{' '}
                        {formatDateTime(disp.dataHoraFim)}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

