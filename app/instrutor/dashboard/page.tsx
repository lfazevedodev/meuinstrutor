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
  aluno: {
    user: {
      nome: string
      telefone: string
    }
  }
}

export default function InstrutorDashboard() {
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

  const handleStatusChange = async (sessaoId: string, novoStatus: string) => {
    try {
      const response = await fetch(`/api/sessoes/${sessaoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: novoStatus }),
      })

      if (response.ok) {
        fetchSessoes()
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  const sessoesProximas = sessoes
    .filter((s) => s.status === 'CONFIRMADA' || s.status === 'PENDENTE')
    .slice(0, 5)

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/instrutor/dashboard" className="text-2xl font-bold text-blue-600">
                Meu Instrutor
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={handleLogout}>
                Sair
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard do Instrutor</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-500">
                Aulas Pendentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {sessoes.filter((s) => s.status === 'PENDENTE').length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-500">
                Aulas Confirmadas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {sessoes.filter((s) => s.status === 'CONFIRMADA').length}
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
                {sessoes.filter((s) => s.status === 'CONCLUIDA').length}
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
                      <div className="flex-1">
                        <h3 className="font-semibold">{sessao.aluno.user.nome}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {formatDateTime(sessao.dataHoraAgendada)}
                        </p>
                        <p className="text-sm text-gray-600">
                          {sessao.enderecoAula}
                        </p>
                        <p className="text-sm text-gray-600">
                          Duração: {sessao.duracaoHoras}h
                        </p>
                        <p className="text-sm text-gray-600">
                          Telefone: {sessao.aluno.user.telefone || 'Não informado'}
                        </p>
                        <span
                          className={`inline-block mt-2 px-2 py-1 text-xs rounded ${
                            sessao.status === 'CONFIRMADA'
                              ? 'bg-green-100 text-green-800'
                              : sessao.status === 'PENDENTE'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {sessao.status}
                        </span>
                      </div>
                      <div className="flex gap-2 ml-4">
                        {sessao.status === 'PENDENTE' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(sessao.id, 'CONFIRMADA')}
                            >
                              Confirmar
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleStatusChange(sessao.id, 'CANCELADA')}
                            >
                              Cancelar
                            </Button>
                          </>
                        )}
                        {sessao.status === 'CONFIRMADA' && (
                          <Button
                            size="sm"
                            onClick={() => handleStatusChange(sessao.id, 'CONCLUIDA')}
                          >
                            Marcar como Concluída
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

