'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function RegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tipoParam = searchParams.get('tipo')
  
  const [tipo, setTipo] = useState<'ALUNO' | 'INSTRUTOR'>('ALUNO')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (tipoParam === 'instrutor') {
      setTipo('INSTRUTOR')
    } else {
      setTipo('ALUNO')
    }
  }, [tipoParam])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const data: any = {
      tipo,
      nome: formData.get('nome'),
      email: formData.get('email'),
      senha: formData.get('senha'),
      telefone: formData.get('telefone'),
    }

    if (tipo === 'ALUNO') {
      data.cpf = formData.get('cpf')
      data.dataNascimento = formData.get('dataNascimento')
      data.endereco = formData.get('endereco')
      data.bairro = formData.get('bairro')
      data.cidade = formData.get('cidade') || 'Rio de Janeiro'
      data.estado = formData.get('estado') || 'RJ'
    } else {
      data.cnhCategoria = formData.get('cnhCategoria')
      data.anosExperiencia = parseInt(formData.get('anosExperiencia') as string) || 0
      data.ensinoMedio = formData.get('ensinoMedio') === 'on'
      data.certificadoCurso = formData.get('certificadoCurso') === 'on'
      data.descricao = formData.get('descricao')
      data.credenciadoDetran = formData.get('credenciadoDetran') === 'on'
      data.cnhValida = formData.get('cnhValida') === 'on'
      data.semPenalidade = formData.get('semPenalidade') === 'on'
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar conta')
      }

      // Usar window.location.href para garantir que o cookie seja lido pelo middleware
      const redirectPath = tipo === 'ALUNO' ? '/aluno/dashboard' : '/instrutor/dashboard'
      window.location.href = redirectPath
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">Cadastro</CardTitle>
          <CardDescription>
            {tipo === 'ALUNO' 
              ? 'Crie sua conta para encontrar instrutores credenciados'
              : 'Cadastre-se como instrutor e comece a receber alunos'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-6">
            <Button
              type="button"
              variant={tipo === 'ALUNO' ? 'default' : 'outline'}
              onClick={() => setTipo('ALUNO')}
              className="flex-1"
            >
              Sou Aluno
            </Button>
            <Button
              type="button"
              variant={tipo === 'INSTRUTOR' ? 'default' : 'outline'}
              onClick={() => setTipo('INSTRUTOR')}
              className="flex-1"
            >
              Sou Instrutor
            </Button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nome">Nome completo *</Label>
                <Input id="nome" name="nome" required />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input id="email" name="email" type="email" required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="senha">Senha *</Label>
                <Input id="senha" name="senha" type="password" required minLength={6} />
              </div>
              <div>
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" name="telefone" type="tel" />
              </div>
            </div>

            {tipo === 'ALUNO' ? (
              <>
                <div className="border-t pt-4 mt-4">
                  <h3 className="font-semibold mb-3">Dados do Aluno</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="cpf">CPF</Label>
                      <Input id="cpf" name="cpf" />
                    </div>
                    <div>
                      <Label htmlFor="dataNascimento">Data de Nascimento</Label>
                      <Input id="dataNascimento" name="dataNascimento" type="date" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <Label htmlFor="endereco">Endereço</Label>
                    <Input id="endereco" name="endereco" />
                  </div>
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div>
                      <Label htmlFor="bairro">Bairro</Label>
                      <Input id="bairro" name="bairro" />
                    </div>
                    <div>
                      <Label htmlFor="cidade">Cidade</Label>
                      <Input id="cidade" name="cidade" defaultValue="Rio de Janeiro" />
                    </div>
                    <div>
                      <Label htmlFor="estado">Estado</Label>
                      <Input id="estado" name="estado" defaultValue="RJ" />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="border-t pt-4 mt-4">
                  <h3 className="font-semibold mb-3">Requisitos Legais para Instrutor</h3>
                  <div className="bg-blue-50 p-4 rounded-md mb-4 text-sm">
                    <p className="font-semibold mb-2">Requisitos obrigatórios:</p>
                    <ul className="list-disc list-inside space-y-1 text-gray-700">
                      <li>Mínimo de 21 anos</li>
                      <li>CNH válida há pelo menos 2 anos na categoria correspondente</li>
                      <li>Ensino médio completo</li>
                      <li>Não ter sofrido penalidade de cassação da habilitação</li>
                      <li>Não ter cometido infração gravíssima nos últimos 60 dias</li>
                      <li>Curso de formação de instrutor concluído</li>
                    </ul>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="cnhCategoria">Categoria da CNH *</Label>
                      <select
                        id="cnhCategoria"
                        name="cnhCategoria"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        required
                      >
                        <option value="">Selecione</option>
                        <option value="A">A - Motocicleta</option>
                        <option value="B">B - Carro</option>
                        <option value="AB">AB - Carro e Motocicleta</option>
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="anosExperiencia">Anos de Experiência *</Label>
                      <Input
                        id="anosExperiencia"
                        name="anosExperiencia"
                        type="number"
                        min="0"
                        required
                      />
                    </div>
                  </div>

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="ensinoMedio"
                        name="ensinoMedio"
                        className="rounded"
                      />
                      <Label htmlFor="ensinoMedio" className="font-normal">
                        Ensino médio completo
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="certificadoCurso"
                        name="certificadoCurso"
                        className="rounded"
                      />
                      <Label htmlFor="certificadoCurso" className="font-normal">
                        Curso de formação de instrutor concluído
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="credenciadoDetran"
                        name="credenciadoDetran"
                        className="rounded"
                      />
                      <Label htmlFor="credenciadoDetran" className="font-normal">
                        Credenciado pelo Detran-RJ
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="cnhValida"
                        name="cnhValida"
                        className="rounded"
                        defaultChecked
                      />
                      <Label htmlFor="cnhValida" className="font-normal">
                        CNH válida há mais de 2 anos
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="semPenalidade"
                        name="semPenalidade"
                        className="rounded"
                        defaultChecked
                      />
                      <Label htmlFor="semPenalidade" className="font-normal">
                        Sem penalidade de cassação ou infração gravíssima recente
                      </Label>
                    </div>
                  </div>

                  <div className="mt-4">
                    <Label htmlFor="descricao">Descrição / Sobre você</Label>
                    <textarea
                      id="descricao"
                      name="descricao"
                      className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      rows={3}
                    />
                  </div>
                </div>
              </>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Criando conta...' : 'Criar Conta'}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-gray-600">
            Já tem uma conta?{' '}
            <Link href="/login" className="text-blue-600 hover:underline">
              Fazer login
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

