'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime, formatCurrency } from '@/lib/utils'

interface Session {
  id: string
  dataHoraAgendada: string
  duracaoHoras: number
  enderecoAula: string
  status: string
  instrutor: {
    user: {
      nome: string
    }
  }
  avaliacao: any
  pagamento: any
}

export default function AlunoDashboard() {
  const router = useRouter()
  const [sessoes, setSessoes] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSessoes()
  }, [])

  const fetchSessoes = async () => {
    try {
      const response = await fetch('/api/sessoes')
      if (response.ok) {
        const data = await response.json()
        setSessoes(data)
      }
    } catch (error) {
      console.error('Erro ao buscar sessões:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  const sessoesProximas = sessoes
    .filter((s) => s.status === 'CONFIRMADA' || s.status === 'PENDENTE')
    .slice(0, 3)

  const sessoesConcluidas = sessoes.filter((s) => s.status === 'CONCLUIDA')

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
                <Button variant="outline">Buscar Instrutores</Button>
              </Link>
              <Button variant="ghost" onClick={handleLogout}>
                Sair
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-500">
                Aulas Agendadas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {sessoes.filter((s) => s.status === 'CONFIRMADA' || s.status === 'PENDENTE').length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-500">
                Aulas Concluídas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {sessoesConcluidas.length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-500">
                Total de Aulas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{sessoes.length}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Próximas Aulas</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p>Carregando...</p>
              ) : sessoesProximas.length === 0 ? (
                <p className="text-gray-500">Nenhuma aula agendada</p>
              ) : (
                <div className="space-y-4">
                  {sessoesProximas.map((sessao) => (
                    <div
                      key={sessao.id}
                      className="border rounded-lg p-4 hover:bg-gray-50"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">
                            {sessao.instrutor.user.nome}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {formatDateTime(sessao.dataHoraAgendada)}
                          </p>
                          <p className="text-sm text-gray-600">
                            {sessao.enderecoAula}
                          </p>
                          <span
                            className={`inline-block mt-2 px-2 py-1 text-xs rounded ${
                              sessao.status === 'CONFIRMADA'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {sessao.status}
                          </span>
                        </div>
                        {sessao.status === 'CONCLUIDA' && !sessao.avaliacao && (
                          <Link href={`/aluno/avaliar/${sessao.id}`}>
                            <Button size="sm">Avaliar</Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Aulas Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p>Carregando...</p>
              ) : sessoesConcluidas.length === 0 ? (
                <p className="text-gray-500">Nenhuma aula concluída</p>
              ) : (
                <div className="space-y-4">
                  {sessoesConcluidas.slice(0, 5).map((sessao) => (
                    <div
                      key={sessao.id}
                      className="border rounded-lg p-4 hover:bg-gray-50"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">
                            {sessao.instrutor.user.nome}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {formatDateTime(sessao.dataHoraAgendada)}
                          </p>
                          {sessao.avaliacao && (
                            <div className="mt-2">
                              <div className="flex items-center">
                                {'★'.repeat(sessao.avaliacao.nota)}
                                {'☆'.repeat(5 - sessao.avaliacao.nota)}
                              </div>
                            </div>
                          )}
                        </div>
                        {!sessao.avaliacao && (
                          <Link href={`/aluno/avaliar/${sessao.id}`}>
                            <Button size="sm">Avaliar</Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

