# 🔐 Credenciais de Teste

Após executar `npm run db:seed`, você pode usar estas credenciais para testar:

## 👨‍🏫 Instrutores

### Instrutor 1 - João Silva
- **Email:** `joao@instrutor.com`
- **Senha:** `123456`
- **Categoria CNH:** AB (Carro e Moto)
- **Experiência:** 5 anos
- **Status:** Credenciado Detran-RJ ✅

### Instrutor 2 - Ana Costa
- **Email:** `ana@instrutor.com`
- **Senha:** `123456`
- **Categoria CNH:** B (Carro)
- **Experiência:** 3 anos
- **Status:** Não credenciado (em processo)

## 👨‍🎓 Aluno

### Aluno - Maria Santos
- **Email:** `maria@aluno.com`
- **Senha:** `123456`
- **Localização:** Copacabana, Rio de Janeiro

---

## 📝 Como usar

1. Acesse: http://localhost:3000
2. Clique em "Entrar" ou vá para `/login`
3. Use uma das credenciais acima
4. Você será redirecionado para o dashboard correspondente

---

## ⚠️ Importante

- Estas credenciais são apenas para **desenvolvimento/teste**
- **NÃO use** em produção
- Execute `npm run db:seed` para criar estes usuários

---

## 🔄 Recriar usuários de teste

Se precisar recriar os usuários:

```bash
# Limpar banco e recriar
docker-compose down -v  # Se usar Docker
docker-compose up -d
npm run db:push
npm run db:seed
```

Ou se usar PostgreSQL local, delete os dados e execute:
```bash
npm run db:push
npm run db:seed
```

