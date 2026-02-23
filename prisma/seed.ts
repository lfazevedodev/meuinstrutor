import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...')

  // Criar instrutor de exemplo
  const senhaHash = await hashPassword('123456')

  const userInstrutor = await prisma.user.create({
    data: {
      nome: 'João Silva',
      email: 'joao@instrutor.com',
      senhaHash,
      telefone: '(21) 98765-4321',
      tipo: 'INSTRUTOR',
      instrutor: {
        create: {
          cnhCategoria: 'AB',
          anosExperiencia: 5,
          ensinoMedio: true,
          certificadoCurso: true,
          credenciadoDetran: true,
          cnhValida: true,
          semPenalidade: true,
          descricao: 'Instrutor experiente com mais de 5 anos de atuação. Especializado em aulas práticas para CNH categoria A e B. Paciente e didático.',
          percentualComissao: 15.0,
        },
      },
    },
    include: { instrutor: true },
  })

  console.log('✅ Instrutor criado:', userInstrutor.email)

  // Criar veículo para o instrutor
  await prisma.vehicle.create({
    data: {
      instrutorId: userInstrutor.instrutor!.id,
      tipo: 'CARRO',
      marca: 'Fiat',
      modelo: 'Uno',
      anoFabricacao: 2020,
      placa: 'ABC-1234',
      identificacaoEnsino: 'VEÍCULO DE ENSINO',
      crlvValido: true,
    },
  })

  console.log('✅ Veículo criado')

  // Criar disponibilidades de exemplo
  const hoje = new Date()
  const amanha = new Date(hoje)
  amanha.setDate(amanha.getDate() + 1)
  amanha.setHours(9, 0, 0, 0)

  const amanhaFim = new Date(amanha)
  amanhaFim.setHours(11, 0, 0, 0)

  await prisma.availability.create({
    data: {
      instrutorId: userInstrutor.instrutor!.id,
      dataHoraInicio: amanha,
      dataHoraFim: amanhaFim,
      disponivel: true,
    },
  })

  const depoisAmanha = new Date(amanha)
  depoisAmanha.setDate(depoisAmanha.getDate() + 1)
  depoisAmanha.setHours(14, 0, 0, 0)

  const depoisAmanhaFim = new Date(depoisAmanha)
  depoisAmanhaFim.setHours(16, 0, 0, 0)

  await prisma.availability.create({
    data: {
      instrutorId: userInstrutor.instrutor!.id,
      dataHoraInicio: depoisAmanha,
      dataHoraFim: depoisAmanhaFim,
      disponivel: true,
    },
  })

  console.log('✅ Disponibilidades criadas')

  // Criar aluno de exemplo
  const userAluno = await prisma.user.create({
    data: {
      nome: 'Maria Santos',
      email: 'maria@aluno.com',
      senhaHash,
      telefone: '(21) 91234-5678',
      tipo: 'ALUNO',
      aluno: {
        create: {
          cpf: '123.456.789-00',
          dataNascimento: new Date('2000-01-15'),
          endereco: 'Rua das Flores, 123',
          bairro: 'Copacabana',
          cidade: 'Rio de Janeiro',
          estado: 'RJ',
        },
      },
    },
    include: { aluno: true },
  })

  console.log('✅ Aluno criado:', userAluno.email)

  // Criar segunda instrutora de exemplo
  const userInstrutor2 = await prisma.user.create({
    data: {
      nome: 'Ana Costa',
      email: 'ana@instrutor.com',
      senhaHash,
      telefone: '(21) 97654-3210',
      tipo: 'INSTRUTOR',
      instrutor: {
        create: {
          cnhCategoria: 'B',
          anosExperiencia: 3,
          ensinoMedio: true,
          certificadoCurso: true,
          credenciadoDetran: false,
          cnhValida: true,
          semPenalidade: true,
          descricao: 'Instrutora dedicada, especializada em aulas para iniciantes. Ambiente acolhedor e método personalizado.',
          percentualComissao: 15.0,
        },
      },
    },
    include: { instrutor: true },
  })

  console.log('✅ Segunda instrutora criada:', userInstrutor2.email)

  // Criar algumas avaliações de exemplo
  await prisma.rating.create({
    data: {
      instrutorId: userInstrutor.instrutor!.id,
      alunoId: userAluno.aluno!.id,
      nota: 5,
      comentario: 'Excelente instrutor! Muito paciente e didático.',
      data: new Date(),
    },
  })

  console.log('✅ Avaliações criadas')

  console.log('\n🎉 Seed concluído com sucesso!')
  console.log('\n📝 Credenciais de teste:')
  console.log('Instrutor: joao@instrutor.com / 123456')
  console.log('Aluno: maria@aluno.com / 123456')
  console.log('Instrutora 2: ana@instrutor.com / 123456')
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

