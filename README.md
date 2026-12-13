# zovem se

Fichas de idiomas, um dia de cada vez. Um app de flashcards para brasileiros aprenderem idiomas do jeito que as pessoas falam na rua, começando pelo croata.

## O que você precisa

- Go 1.27 ou mais novo
- Node 22 ou mais novo
- Um projeto no [Supabase](https://supabase.com), usado só como banco de dados

## Primeira vez

1. Copie o arquivo de configuração: `cp .env.example .env`
2. No Supabase, abra **Connect** e copie a string do **Session pooler** (porta 5432) para `DATABASE_URL`. A conexão direta só funciona em redes IPv6. Caracteres especiais da senha precisam ser codificados: `&` vira `%26`, por exemplo.
3. Gere o `SESSION_SECRET` com `openssl rand -hex 32`.
4. Instale as dependências: `make setup`

## Comandos

| Comando | O que faz |
| --- | --- |
| `make dev` | Aplica as migrações e sobe o app em http://localhost:5174 |
| `make test` | Verifica os tipos e roda os testes do backend e do frontend |
| `make migrate` | Só aplica as migrações |
| `make sqlc` | Gera de novo `backend/internal/store` depois de mudar um SQL |

Os testes que precisam de banco só rodam com `TEST_DATABASE_URL` preenchida. Use um segundo projeto do Supabase, nunca o banco do app.

## Onde fica cada coisa

```
backend/
  cmd/api/            ponto de entrada (servidor e "migrate")
  db/migrations/      tabelas e fichas iniciais (goose)
  db/queries/         consultas SQL (sqlc)
  internal/srs/       regras da repetição espaçada, sem banco nem HTTP
  internal/auth/      contas, senhas e sessões
  internal/httpapi/   rotas da API
  internal/store/     código gerado pelo sqlc, não editar
frontend/
  src/pages/          telas
  src/features/       lógica de cada funcionalidade
  src/components/     peças visuais reutilizáveis
  src/api/            chamadas ao backend
```

Toda tabela nova precisa de `ENABLE ROW LEVEL SECURITY`. Sem isso, a API pública do Supabase exporia os dados. Há um teste que confere.
