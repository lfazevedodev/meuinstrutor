# Modelagem do Banco de Dados - Meu Instrutor

## Visão Geral

O banco de dados foi projetado para suportar todas as funcionalidades da plataforma de conexão entre alunos e instrutores de direção, seguindo as diretrizes do programa CNH Fácil.

## Entidades Principais

### 1. User (Usuário)
Tabela base que armazena informações comuns de todos os usuários do sistema.

**Campos:**
- `id` (PK): Identificador único
- `nome`: Nome completo
- `email`: Email (único)
- `senhaHash`: Hash da senha (bcrypt)
- `telefone`: Telefone de contato
- `tipo`: Enum (ALUNO ou INSTRUTOR)
- `dataCadastro`: Data de cadastro

**Relacionamentos:**
- 1:1 com `Instrutor` (se tipo = INSTRUTOR)
- 1:1 com `Aluno` (se tipo = ALUNO)
- 1:N com `Rating` (avaliações enviadas e recebidas)
- 1:N com `Session` (aulas como aluno ou instrutor)
- 1:N com `Payment` (pagamentos como aluno ou instrutor)

### 2. Instrutor
Armazena dados específicos de instrutores, incluindo requisitos legais.

**Campos:**
- `id` (PK): Identificador único
- `userId` (FK): Referência ao User
- `cnhCategoria`: Categoria da CNH (A, B, AB, etc.)
- `anosExperiencia`: Anos de experiência
- `ensinoMedio`: Boolean - Ensino médio completo
- `certificadoCurso`: Boolean - Curso de formação concluído
- `percentualComissao`: Percentual que a plataforma retém (padrão: 15%)
- `descricao`: Descrição/apresentação do instrutor
- `fotoPerfil`: URL da foto de perfil
- `credenciadoDetran`: Boolean - Credenciado pelo Detran-RJ
- `cnhValida`: Boolean - CNH válida há mais de 2 anos
- `semPenalidade`: Boolean - Sem penalidades recentes

**Relacionamentos:**
- N:1 com `User`
- 1:N com `Vehicle`
- 1:N com `Availability`
- 1:N com `Session`
- 1:N com `Rating`
- 1:N com `Payment`

### 3. Aluno
Armazena dados específicos de alunos.

**Campos:**
- `id` (PK): Identificador único
- `userId` (FK): Referência ao User
- `cpf`: CPF (opcional, único)
- `dataNascimento`: Data de nascimento
- `endereco`: Endereço completo
- `bairro`: Bairro
- `cidade`: Cidade (padrão: Rio de Janeiro)
- `estado`: Estado (padrão: RJ)

**Relacionamentos:**
- N:1 com `User`
- 1:N com `Session`
- 1:N com `Rating`
- 1:N com `Payment`

### 4. Vehicle (Veículo)
Armazena informações dos veículos dos instrutores.

**Campos:**
- `id` (PK): Identificador único
- `instrutorId` (FK): Referência ao Instrutor
- `tipo`: Enum (CARRO ou MOTO)
- `marca`: Marca do veículo
- `modelo`: Modelo do veículo
- `anoFabricacao`: Ano de fabricação
- `placa`: Placa do veículo
- `identificacaoEnsino`: Texto do adesivo de identificação
- `crlvValido`: Boolean - CRLV válido

**Relacionamentos:**
- N:1 com `Instrutor`

**Índices:**
- Unique constraint em (instrutorId, placa)

### 5. Availability (Disponibilidade)
Armazena os horários disponíveis dos instrutores.

**Campos:**
- `id` (PK): Identificador único
- `instrutorId` (FK): Referência ao Instrutor
- `dataHoraInicio`: Data e hora de início
- `dataHoraFim`: Data e hora de fim
- `disponivel`: Boolean - Se o horário está disponível

**Relacionamentos:**
- N:1 com `Instrutor`

**Índices:**
- Índice composto em (instrutorId, dataHoraInicio)

### 6. Session (Sessão/Aula)
Armazena as aulas agendadas.

**Campos:**
- `id` (PK): Identificador único
- `instrutorId` (FK): Referência ao Instrutor
- `alunoId` (FK): Referência ao Aluno
- `dataHoraAgendada`: Data e hora agendada
- `duracaoHoras`: Duração em horas (float)
- `enderecoAula`: Endereço onde a aula será ministrada
- `bairroAula`: Bairro da aula
- `status`: Enum (PENDENTE, CONFIRMADA, CONCLUIDA, CANCELADA)
- `observacoes`: Observações adicionais
- `veiculoId`: Referência ao veículo utilizado (opcional)

**Relacionamentos:**
- N:1 com `Instrutor`
- N:1 com `Aluno`
- 1:1 com `Rating` (opcional)
- 1:1 com `Payment` (opcional)

**Índices:**
- Índice em (instrutorId, dataHoraAgendada)
- Índice em (alunoId, dataHoraAgendada)

### 7. Rating (Avaliação)
Armazena as avaliações dos instrutores pelos alunos.

**Campos:**
- `id` (PK): Identificador único
- `instrutorId` (FK): Referência ao Instrutor
- `alunoId` (FK): Referência ao Aluno
- `sessaoId` (FK): Referência à Session (opcional, único)
- `nota`: Nota de 1 a 5
- `comentario`: Comentário da avaliação
- `data`: Data da avaliação

**Relacionamentos:**
- N:1 com `Instrutor`
- N:1 com `Aluno`
- 1:1 com `Session` (opcional)

**Índices:**
- Índice em instrutorId
- Unique constraint em sessaoId

### 8. Payment (Pagamento)
Armazena as transações financeiras.

**Campos:**
- `id` (PK): Identificador único
- `sessaoId` (FK): Referência à Session (opcional, único)
- `instrutorId` (FK): Referência ao Instrutor
- `alunoId` (FK): Referência ao Aluno
- `valorTotal`: Valor total pago pelo aluno
- `valorInstrutor`: Valor repassado ao instrutor
- `valorPlataforma`: Valor da comissão da plataforma
- `statusPagamento`: Enum (PENDENTE, PAGO, REEMBOLSADO, CANCELADO)
- `dataTransacao`: Data da transação
- `metodoPagamento`: Método de pagamento utilizado

**Relacionamentos:**
- N:1 com `Instrutor`
- N:1 com `Aluno`
- 1:1 com `Session` (opcional)

**Índices:**
- Índice em (instrutorId, dataTransacao)
- Índice em (alunoId, dataTransacao)
- Unique constraint em sessaoId

## Enums

### UserType
- `ALUNO`: Usuário do tipo aluno
- `INSTRUTOR`: Usuário do tipo instrutor

### SessionStatus
- `PENDENTE`: Aula agendada, aguardando confirmação
- `CONFIRMADA`: Aula confirmada pelo instrutor
- `CONCLUIDA`: Aula realizada
- `CANCELADA`: Aula cancelada

### PaymentStatus
- `PENDENTE`: Pagamento pendente
- `PAGO`: Pagamento realizado
- `REEMBOLSADO`: Pagamento reembolsado
- `CANCELADO`: Pagamento cancelado

### VehicleType
- `CARRO`: Veículo do tipo carro
- `MOTO`: Veículo do tipo motocicleta

## Considerações de Design

1. **Separação de Perfis**: User é a tabela base, com Instrutor e Aluno como extensões. Isso permite que um usuário tenha apenas um perfil ativo.

2. **Flexibilidade de Pagamento**: O sistema permite pagamentos independentes de sessões, mas também pode vincular um pagamento a uma sessão específica.

3. **Avaliações**: As avaliações podem ser vinculadas a uma sessão específica ou gerais sobre o instrutor.

4. **Disponibilidade**: Os instrutores podem definir múltiplos horários de disponibilidade, que são consultados na busca.

5. **Segurança**: Senhas são armazenadas como hash (bcrypt), nunca em texto plano.

6. **Auditoria**: Campos de data de cadastro e transação permitem rastreabilidade.

## Índices e Performance

- Índices em chaves estrangeiras para melhorar joins
- Índices compostos em campos frequentemente consultados juntos
- Unique constraints para garantir integridade de dados

## Migrações Futuras

Possíveis melhorias:
- Tabela de mensagens/chat
- Tabela de notificações
- Tabela de documentos (upload de CNH, certificados, etc.)
- Tabela de histórico de alterações de status
- Tabela de configurações da plataforma

