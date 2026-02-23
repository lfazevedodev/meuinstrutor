# 🛠️ Guia de Instalação Completo

## Pré-requisitos

- Node.js 18+ instalado
- Docker Desktop (opcional, mas recomendado)
- Ou PostgreSQL instalado localmente

---

## Opção 1: Docker (Recomendado)

### 1. Instalar dependências
```bash
npm install
```

### 2. Iniciar PostgreSQL
```bash
docker-compose up -d
```

### 3. Criar `.env`
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/meuinstrutor?schema=public"
JWT_SECRET="seu-secret-jwt-super-seguro-aqui"
```

### 4. Configurar banco
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 5. Rodar
```bash
npm run dev
```

---

## Opção 2: PostgreSQL Local

### 1. Instalar dependências
```bash
npm install
```

### 2. Criar banco de dados

**No pgAdmin:**
1. Conecte ao servidor PostgreSQL
2. Clique direito em "Databases" → "Create" → "Database"
3. Nome: `meuinstrutor`
4. Salve

**Ou no terminal:**
```bash
psql -U postgres
CREATE DATABASE meuinstrutor;
\q
```

### 3. Criar `.env`
```env
DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/meuinstrutor?schema=public"
JWT_SECRET="seu-secret-jwt-super-seguro-aqui"
```

⚠️ **Substitua `SUA_SENHA` pela senha do seu PostgreSQL!**

### 4. Configurar banco
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 5. Rodar
```bash
npm run dev
```

---

## ✅ Verificar se Funcionou

### Testar conexão
```bash
npm run db:studio
```

Se abrir a interface visual do banco, está tudo certo!

### Ou testar no terminal
```bash
psql -U postgres -d meuinstrutor
```

---

## 🧪 Credenciais de Teste

Após `npm run db:seed`:

- **Instrutor:** `joao@instrutor.com` / `123456`
- **Aluno:** `maria@aluno.com` / `123456`
- **Instrutora:** `ana@instrutor.com` / `123456`

---

## 📋 Comandos Úteis

```bash
# Desenvolvimento
npm run dev              # Iniciar servidor
npm run build            # Build de produção
npm start                 # Rodar produção

# Banco de dados
npm run db:generate      # Gerar cliente Prisma
npm run db:push          # Criar/atualizar tabelas
npm run db:migrate       # Criar migração
npm run db:seed          # Popular com dados
npm run db:studio        # Interface visual

# Docker
docker-compose up -d     # Iniciar
docker-compose down      # Parar
docker-compose down -v   # Parar e remover dados
```

---

## 🐛 Problemas Comuns

### Erro: "port is already allocated"
→ A porta 5432 está ocupada. Use Docker (porta 5433) ou pare o PostgreSQL local.

### Erro: "password authentication failed"
→ A senha no `.env` está errada. Verifique a senha do PostgreSQL.

### Erro: "database does not exist"
→ Crie o banco `meuinstrutor` primeiro.

### Erro: "connection refused"
→ O PostgreSQL não está rodando. Inicie o serviço.

**Mais problemas?** → Veja `TROUBLESHOOTING.md`
