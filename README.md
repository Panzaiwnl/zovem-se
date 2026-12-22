# zovem se

Fichas de idiomas, um dia de cada vez. Um app de flashcards para aprender a língua do jeito que as pessoas falam na rua, sempre com um lugar de verdade por trás.

| Quem estuda fala | Aprende | Como se fala em |
| --- | --- | --- |
| Português | Croata | Zagreb e litoral |
| Português | Espanhol argentino | Buenos Aires |
| Croata | Português | Rio de Janeiro |
| Espanhol | Português | Rio de Janeiro |
| Português | Italiano | Turim |
| Italiano | Português | Rio de Janeiro |

A interface aparece na língua de quem estuda. As fichas oficiais ficam em [`backend/db/content`](backend/db/content/README.md), em arquivos de texto fáceis de corrigir.

## O que você precisa

- Go 1.27 ou mais novo
- Node 22 ou mais novo
- Um projeto no [Supabase](https://supabase.com), usado só como banco de dados

## Primeira vez

1. Copie o arquivo de configuração: `cp .env.example .env`
2. No Supabase, abra **Connect** e copie a string do **Session pooler** (porta 5432) para `DATABASE_URL`. A conexão direta só funciona em redes IPv6. Caracteres especiais da senha precisam ser codificados: `&` vira `%26`, por exemplo.
3. Gere o `SESSION_SECRET` com `openssl rand -hex 32`.
4. Instale as dependências: `make setup`

### Voz

Funciona sem configurar nada. As fichas oficiais já vêm gravadas com uma voz sintética para cada personagem; [`tools/voice`](tools/voice/README.md) explica como gravar de novo depois de mudar um texto. As fichas que cada pessoa cria são lidas pela voz do navegador.

Para uma voz melhor nas fichas criadas pelas pessoas, crie um recurso **Speech** no [portal da Azure](https://portal.azure.com) (o plano F0 é gratuito) e preencha `AZURE_SPEECH_KEY` e `AZURE_SPEECH_REGION` no `.env`. Cada frase é gerada uma vez só e fica guardada no banco.

### E-mail

Sem configurar nada, o app funciona, mas não mostra "Esqueci a senha" nem pede para confirmar o e-mail. Para ligar os dois:

1. Tenha um domínio próprio. O Resend não envia para outras pessoas a partir de um endereço `vercel.app`.
2. Crie uma conta no [Resend](https://resend.com), cadastre o domínio e copie os registros que ele mostra para o lugar onde o domínio foi comprado.
3. Crie uma chave só com permissão de envio e preencha `RESEND_API_KEY`, `MAIL_FROM` (um endereço do domínio, como `zovem se <oi@exemplo.com>`) e `SITE_URL` (o endereço do site, como `https://exemplo.com`).

Se um desses valores estiver errado, o app continua no ar sem os e-mails, e o motivo aparece no registro do servidor.

Com os e-mails ligados, quem ainda não confirmou o seu continua estudando normalmente, mas precisa digitar um código recebido por e-mail para publicar, responder, pedir amizade e mandar mensagens. Isso vale também para as contas criadas antes.

## Comandos

| Comando | O que faz |
| --- | --- |
| `make dev` | Aplica as migrações, atualiza as fichas oficiais e sobe o app em http://localhost:5174 |
| `make test` | Verifica os tipos e roda os testes do backend e do frontend |
| `make migrate` | Só aplica as migrações e atualiza as fichas oficiais |
| `make sqlc` | Gera de novo `backend/internal/store` depois de mudar um SQL |

Os testes que precisam de banco só rodam com `TEST_DATABASE_URL` preenchida. Use um segundo projeto do Supabase, nunca o banco do app.

## Publicar no Vercel

O [`vercel.json`](vercel.json) sobe o frontend e o backend no mesmo projeto e no mesmo endereço: `/api` vai para o Go e o resto vai para o site.

1. No Vercel, importe o repositório. Deixe **Root Directory** vazio, na raiz do projeto.
2. Em **Environment Variables**, preencha:

   | Nome | Valor |
   | --- | --- |
   | `DATABASE_URL` | No Supabase, **Connect > Transaction pooler** (porta **6543**) |
   | `SESSION_SECRET` | Um novo, só para produção: `openssl rand -hex 32` |
   | `AZURE_SPEECH_KEY` e `AZURE_SPEECH_REGION` | Opcionais, para a voz da Azure |
   | `RESEND_API_KEY`, `MAIL_FROM` e `SITE_URL` | Opcionais, para "Esqueci a senha" e a confirmação do e-mail (ver E-mail) |

   Não crie `ADDR` nem `COOKIE_SECURE`: os valores padrão já são os certos.
3. Publique e abra `/api/health` no endereço do site. A resposta deve ser `{"status":"ok"}`.

O Vercel não aplica migrações nem atualiza as fichas. Faça isso do seu computador, com `make migrate`, antes de publicar uma versão que mude o banco.

## Onde fica cada coisa

```
backend/
  cmd/api/            ponto de entrada (servidor e "migrate")
  db/migrations/      tabelas (goose)
  db/content/         cursos e fichas oficiais
  db/queries/         consultas SQL (sqlc)
  internal/srs/       regras da repetição espaçada, sem banco nem HTTP
  internal/review/    sessões de estudo: fila, respostas e recomeçar
  internal/auth/      contas, senhas e sessões
  internal/mail/      envio de e-mails pelo Resend
  internal/tts/       voz das fichas e áudio guardado
  internal/httpapi/   rotas da API
  internal/store/     código gerado pelo sqlc, não editar
frontend/
  src/pages/          telas
  src/features/       lógica de cada funcionalidade
  src/components/     peças visuais reutilizáveis
  src/api/            chamadas ao backend
  src/i18n/           textos da interface em cada língua
```

Toda tabela nova precisa de `ENABLE ROW LEVEL SECURITY`. Sem isso, a API pública do Supabase exporia os dados. Há um teste que confere.
