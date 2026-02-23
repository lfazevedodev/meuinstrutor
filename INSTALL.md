# 📦 Instalação - Passo a Passo

## 1. Instalar dependências
```bash
npm install
```

## 2. Escolher banco de dados

### Opção A: Docker (Mais fácil)
```bash
docker-compose up -d
```

### Opção B: PostgreSQL Local
1. Crie o banco: `CREATE DATABASE meuinstrutor;`
2. Use a porta 5432 no `.env`

## 3. Criar arquivo `.env`

Crie `.env` na raiz:

**Se usar Docker:**
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/meuinstrutor?schema=public"
JWT_SECRET="seu-secret-jwt-super-seguro"
```

**Se usar PostgreSQL local:**
```env
DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/meuinstrutor?schema=public"
JWT_SECRET="seu-secret-jwt-super-seguro"
```

## 4. Configurar banco
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

## 5. Rodar projeto
```bash
npm run dev
```

✅ **Pronto!** Acesse: http://localhost:3000

---

## 🧪 Login de Teste

- **Instrutor:** `joao@instrutor.com` / `123456`
- **Aluno:** `maria@aluno.com` / `123456`
- **Instrutora:** `ana@instrutor.com` / `123456`

📋 **Veja `CREDENCIAIS.md` para mais detalhes**

---

## ❓ Problemas?

- **Porta ocupada?** → Use Docker (porta 5433)
- **Erro de conexão?** → Verifique se o banco está rodando
- **Mais ajuda?** → Veja `TROUBLESHOOTING.md`

