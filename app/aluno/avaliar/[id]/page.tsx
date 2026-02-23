'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime } from '@/lib/utils'

export default function AvaliarSessao() {
  const params = useParams()
  const router = useRouter()
  const [nota, setNota] = useState(5)
  const [comentario, setComentario] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [sessao, setSessao] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSessao()
  }, [params.id])

  const fetchSessao = async () => {
    try {
      const response = await fetch('/api/sessoes')
      if (response.ok) {
        const sessoes = await response.json()
        const sessaoEncontrada = sessoes.find((s: any) => s.id === params.id)
        setSessao(sessaoEncontrada)
      }
    } catch (error) {
      console.error('Erro ao buscar sessão:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setEnviando(true)

    try {
      const response = await fetch('/api/avaliacoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instrutorId: sessao.instrutorId,
          sessaoId: sessao.id,
          nota,
          comentario,
        }),
      })

      if (response.ok) {
        router.push('/aluno/dashboard')
      } else {
        const error = await response.json()
        alert(error.error || 'Erro ao enviar avaliação')
      }
    } catch (error) {
      console.error('Erro ao avaliar:', error)
      alert('Erro ao enviar avaliação')
    } finally {
      setEnviando(false)
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>
  }

  if (!sessao) {
    return <div className="min-h-screen flex items-center justify-center">Sessão não encontrada</div>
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
          </div>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Avaliar Aula</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <p className="text-gray-600 mb-2">
                <strong>Instrutor:</strong> {sessao.instrutor.user.nome}
              </p>
              <p className="text-gray-600 mb-2">
                <strong>Data:</strong> {formatDateTime(sessao.dataHoraAgendada)}
              </p>
              <p className="text-gray-600">
                <strong>Local:</strong> {sessao.enderecoAula}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Nota (1 a 5 estrelas)
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setNota(n)}
                      className={`text-4xl ${
                        n <= nota ? 'text-yellow-500' : 'text-gray-300'
                      } hover:text-yellow-400 transition-colors`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Você selecionou {nota} {nota === 1 ? 'estrela' : 'estrelas'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Comentário (opcional)
                </label>
                <textarea
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="Compartilhe sua experiência com este instrutor..."
                />
              </div>

              <div className="flex gap-4">
                <Link href="/aluno/dashboard" className="flex-1">
                  <Button type="button" variant="outline" className="w-full">
                    Cancelar
                  </Button>
                </Link>
                <Button type="submit" className="flex-1" disabled={enviando}>
                  {enviando ? 'Enviando...' : 'Enviar Avaliação'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

