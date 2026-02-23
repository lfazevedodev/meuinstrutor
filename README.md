# 🚗 Meu Instrutor - CNH Fácil RJ

Plataforma para conectar alunos e instrutores de direção no Rio de Janeiro.

## ⚡ Início Rápido

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar banco de dados

**Opção A: Docker (Recomendado)**
```bash
docker-compose up -d
```

**Opção B: PostgreSQL Local**
1. Crie o banco: `CREATE DATABASE meuinstrutor;`
2. Configure no `.env` (veja abaixo)

### 3. Criar arquivo `.env`

Crie um arquivo `.env` na raiz do projeto:

```env
# Se usar Docker (porta 5433)
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/meuinstrutor?schema=public"

# Se usar PostgreSQL local (porta 5432)
# DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/meuinstrutor?schema=public"

JWT_SECRET="seu-secret-jwt-super-seguro-aqui"
```

### 4. Configurar banco
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 5. Rodar projeto
```bash
npm run dev
```

Acesse: **http://localhost:3000**

---

## 🧪 Credenciais de Teste

Após rodar `npm run db:seed`:

- **Instrutor:** `joao@instrutor.com` / `123456` (CNH AB, 5 anos, credenciado)
- **Aluno:** `maria@aluno.com` / `123456`
- **Instrutora:** `ana@instrutor.com` / `123456` (CNH B, 3 anos)

📋 **Veja `CREDENCIAIS.md` para mais detalhes**

---

## 📋 Comandos Úteis

```bash
# Desenvolvimento
npm run dev

# Banco de dados
npm run db:generate    # Gerar cliente Prisma
npm run db:push         # Criar/atualizar tabelas
npm run db:seed         # Popular com dados de exemplo
npm run db:studio       # Interface visual do banco

# Docker
docker-compose up -d    # Iniciar PostgreSQL
docker-compose down     # Parar PostgreSQL
```

---

## 🛠️ Tecnologias

- **Frontend:** Next.js 14 + TypeScript + Tailwind CSS
- **Backend:** Next.js API Routes
- **Banco:** PostgreSQL + Prisma ORM
- **Autenticação:** JWT

---

## 📚 Documentação

- `QUICK_START.md` - Guia rápido de instalação
- `SETUP_LOCAL.md` - Setup detalhado com PostgreSQL local
- `TROUBLESHOOTING.md` - Solução de problemas comuns

---

## 🐛 Problemas?

**Erro de porta ocupada?**
→ Use Docker na porta 5433 ou pare o PostgreSQL local

**Erro de conexão?**
→ Verifique se o banco está rodando e se o `.env` está correto

**Mais problemas?**
→ Veja `TROUBLESHOOTING.md`
