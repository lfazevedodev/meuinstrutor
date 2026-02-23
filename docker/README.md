# 📁 Diretório Docker

Este diretório contém arquivos de configuração para o Docker.

## Arquivos

### `init.sql`
Script SQL que é executado automaticamente quando o container PostgreSQL é criado pela primeira vez.

**Como funciona:**
- O PostgreSQL no Docker executa automaticamente todos os arquivos `.sql` encontrados em `/docker-entrypoint-initdb.d/`
- Isso acontece apenas na **primeira inicialização** do container
- Se você já tem dados no volume, o script não será executado novamente

**Uso:**
- Adicione comandos SQL que precisam ser executados na inicialização
- Exemplos: criar extensões, usuários adicionais, configurações específicas
- **Não é necessário** criar tabelas aqui - o Prisma faz isso via `npm run db:push`

## Limpar e Recriar

Se quiser que o script seja executado novamente:

```bash
# Parar e remover volumes (CUIDADO: apaga todos os dados!)
docker-compose down -v

# Recriar
docker-compose up -d
```

