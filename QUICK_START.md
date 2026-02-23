# ⚡ Quick Start - 5 Minutos

## Passo a Passo

### 1️⃣ Instalar dependências
```bash
npm install
```

### 2️⃣ Configurar banco

**Docker (Mais fácil):**
```bash
docker-compose up -d
```

**PostgreSQL Local:**
1. Crie o banco: `CREATE DATABASE meuinstrutor;`
2. Configure no `.env` (veja passo 3)

### 3️⃣ Criar arquivo `.env`

Crie `.env` na raiz:

```env
# Docker (porta 5433)
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/meuinstrutor?schema=public"

# OU PostgreSQL Local (porta 5432)
# DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/meuinstrutor?schema=public"

JWT_SECRET="seu-secret-jwt-super-seguro"
```

### 4️⃣ Configurar banco
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 5️⃣ Rodar projeto
```bash
npm run dev
```

✅ Acesse: **http://localhost:3000**

---

## 🧪 Testar Login

Após o seed, use:

- **Instrutor:** `joao@instrutor.com` / `123456`
- **Aluno:** `maria@aluno.com` / `123456`
- **Instrutora:** `ana@instrutor.com` / `123456`

📋 **Veja `CREDENCIAIS.md` para todas as credenciais e detalhes**

---

## ❓ Problemas?

**Porta 5432 ocupada?**
→ Use Docker (porta 5433) ou pare o PostgreSQL local

**Erro de conexão?**
→ Verifique se o banco está rodando e o `.env` está correto

**Mais ajuda?** → Veja `TROUBLESHOOTING.md`
