# 🔧 Solução de Problemas

## Erros Comuns

### ❌ Porta 5432 já está em uso

**Erro:**
```
Bind for 0.0.0.0:5432 failed: port is already allocated
```

**Solução:**
- Use Docker na porta 5433 (já configurado)
- Ou pare o PostgreSQL local e use Docker na porta 5432
- Ou use o PostgreSQL local que já está rodando

---

### ❌ Docker não está rodando

**Erro:**
```
open //./pipe/dockerDesktopLinuxEngine: O sistema não pode encontrar o arquivo especificado
```

**Solução:**
1. Abra o **Docker Desktop**
2. Aguarde até aparecer "Docker Desktop is running"
3. Tente novamente: `docker-compose up -d`

---

### ❌ Erro de autenticação PostgreSQL

**Erro:**
```
password authentication failed for user "postgres"
```

**Solução:**
- Verifique a senha no arquivo `.env`
- A senha deve ser a mesma que você definiu ao instalar o PostgreSQL
- Se não lembrar, veja no pgAdmin ou resete a senha

---

### ❌ Banco de dados não existe

**Erro:**
```
database "meuinstrutor" does not exist
```

**Solução:**
1. Crie o banco no pgAdmin ou psql:
   ```sql
   CREATE DATABASE meuinstrutor;
   ```
2. Execute novamente: `npm run db:push`

---

### ❌ Erro de conexão

**Erro:**
```
Can't reach database server at localhost:5433
```

**Solução:**
- Verifique se o PostgreSQL/Docker está rodando
- Verifique a porta no `.env` (5433 para Docker, 5432 para local)
- Verifique se o `.env` está na raiz do projeto

---

### ❌ Prisma Client não inicializado

**Erro:**
```
@prisma/client did not initialize yet. Please run "prisma generate"
```

**Solução:**
```bash
npm run db:generate
```

---

### ❌ Erro no schema Prisma

**Erro:**
```
The relation field is missing an opposite relation field
```

**Solução:**
- O schema já foi corrigido
- Execute: `npm run db:generate` novamente

---

## 🔄 Limpar e Recomeçar

Se tudo der errado, limpe tudo e comece do zero:

```bash
# Parar Docker e remover dados
docker-compose down -v

# Remover node_modules
rm -rf node_modules
# Windows: rmdir /s node_modules

# Reinstalar
npm install

# Recriar banco
docker-compose up -d
npm run db:generate
npm run db:push
npm run db:seed
```

---

## ✅ Verificações Rápidas

### Docker está rodando?
```bash
docker ps
```

### Banco está acessível?
```bash
npm run db:studio
```

### Variáveis de ambiente?
Verifique se o arquivo `.env` existe e tem:
- `DATABASE_URL` configurada corretamente
- `JWT_SECRET` definido

### Node.js versão?
```bash
node --version  # Deve ser 18+
```

---

## 📞 Ainda com Problemas?

1. Verifique os logs:
   ```bash
   docker-compose logs
   ```

2. Verifique se todas as dependências foram instaladas:
   ```bash
   npm list --depth=0
   ```

3. Veja a documentação completa no `README.md`
