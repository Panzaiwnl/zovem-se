# Feed aberto a todo mundo do app

Estado: aprovado em 2026-12-21. Etapa 1 construída; a etapa 2 (o algoritmo) ainda não.

## Intenção

Ter no app uma página como a principal do Twitter: as pessoas publicam, curtem e respondem, e o feed aprende do que cada um gosta. O app já tem usuários, amigos e chat; falta um lugar em que todos se encontrem.

O usuário decidiu:

- O feed é público para quem tem conta, não só para amigos.
- A aba principal junta todas as línguas e recomenda pelo que a pessoa curte.
- Há abas para ver só uma língua.
- O algoritmo é uma fórmula calculada no banco (caminho 1, abaixo).

O resto deste documento é proposta minha.

## Objetivos

1. Publicar em poucos segundos e ver publicações novas sem recarregar.
2. Quem curte gírias croatas passa a ver mais gírias croatas, e dá para explicar por quê.
3. Uma publicação ruim sai do ar sem depender de o moderador estar acordado.

## Fora deste trabalho

- Fotos, vídeos, links clicáveis, republicar, marcar pessoas, hashtags e busca.
- Seguir pessoas e perfil público. As amizades continuam como são.
- Notificação de curtida e de resposta.
- Conquistas publicadas automaticamente. São um bom próximo passo.
- Denúncia no chat, que continua faltando.

O que seria um fracasso: expor e-mail, foto ou progresso de alguém; o feed virar spam; ou ele tomar o lugar das aulas. Por isso a página inicial continua sendo o caminho das aulas.

## Caminhos considerados para o algoritmo

1. **Fórmula no banco. Escolhido.** Funciona com poucos usuários, sem custo extra, e cada resultado tem explicação. Só conhece o gosto por língua, autor e assunto.
2. **A pessoa escolhe os interesses.** Mais simples, mas não aprende com as curtidas.
3. **IA que lê os textos.** Percebe gostos mais finos, mas pede muito mais publicações, costuma ter custo por uso e manda os textos para outra empresa. Pode entrar depois, por cima da fórmula.

## A tela

```
[ Para você ] [ 🇭🇷 Croata ] [ 🇧🇷 Português ] [ 🇮🇹 Italiano ] …
┌──────────────────────────────────────┐
│ O que você ouviu ou aprendeu hoje?   │
│ Croata ▾   Gíria ▾        [Publicar] │
├──────────────────────────────────────┤
│        ↑ 3 publicações novas         │
├──────────────────────────────────────┤
│ (avatar) Ana @ana_sp · 5 min     ··· │
│ 🇭🇷 Gíria                            │
│ Ouvi "ma daj!" no mercado hoje 😂    │
│ ♡ 4    💬 2                          │
└──────────────────────────────────────┘
```

- Endereços: `/feed`, com a aba em `?lingua=hr`, e `/feed/:id` para uma publicação e as suas respostas.
- São sete abas de língua: as duas do curso da pessoa vêm primeiro. Elas rolam para o lado no celular.
- O `···` tem Denunciar e Bloquear, ou Apagar nas próprias.
- **Menu:** no computador, "Feed" entra depois de "Treinar". No celular só cabem cinco itens: "Feed" ocupa o lugar de "Missões", que passa para "Mais" e continua na página inicial.
- Todos os textos entram nas sete línguas da interface. O que as pessoas escrevem não é traduzido.

## Publicações

- Texto de 1 a 280 letras, com a limpeza que o chat já faz (`cleanMessageBody`, com outro limite).
- **Língua:** uma das sete, já marcada com a que a pessoa estuda.
- **Assunto:** gíria, dúvida, cultura ou conversa. Começa em conversa.
- **Palavrão:** quem escreve pode marcar. Para quem não ligou `show_profanity`, o texto aparece coberto, com um botão para ver.
- **Respostas:** um nível só, com as mesmas regras de texto. Herdam a língua e o assunto da publicação.
- Não dá para editar. Apagar é definitivo e leva junto as respostas.
- Quem não tem `@usuario` escolhe um antes de publicar, responder ou curtir.

### Quem vê o quê

- Aparecem o `@usuario`, o nome, o avatar do personagem e a cor. **A foto continua só para amigos**, e a API nem informa que ela existe. E-mail, motivo, meta e progresso nunca aparecem.
- Na primeira publicação ou resposta, um aviso diz que todo mundo com conta vai ver, e a pessoa confirma. O texto `whoSees`, do perfil, muda para dizer o mesmo.
- Bloqueio, de qualquer lado, esconde publicações, respostas e curtidas de um para o outro. Vale o bloqueio que já existe; bloquear pelo feed usa a mesma rota.
- Publicação escondida, apagada ou de quem bloqueou responde como se não existisse.

## Tempo real

A página aberta e visível pergunta a cada 30 segundos quantas publicações novas há na aba. Se houver, mostra o aviso no topo; a lista só muda quando a pessoa toca nele. Sem conexão permanente, porque o servidor roda no Vercel e o banco aceita poucas conexões por instância.

Curtir muda na hora na tela e volta atrás se o envio falhar.

## Denúncia e moderação

- Motivos: spam, ofensa ou ameaça, conteúdo sexual, outro. Uma denúncia por pessoa em cada publicação ou resposta.
- Com **3 denúncias de pessoas diferentes**, ela some para todos até ser analisada, e o autor vê "em análise". Só contam para esse limite contas com mais de 24 horas, para dificultar ataques combinados.
- **Moderador** é uma conta marcada no banco (tabela `moderators`), nunca no código, porque o repositório é público. A marca é feita à mão no Supabase.
- `/moderacao` só abre para ela; para os outros, responde como página que não existe. Mostra as denúncias, das mais denunciadas para as menos, com três ações:
  - **Manter:** volta ao ar, e novas denúncias não a escondem mais sozinhas.
  - **Tirar do ar:** some para todos. O texto fica guardado para o moderador.
  - **Suspender o autor:** por 7 dias ou de vez. A pessoa não publica, responde nem curte, mas continua estudando.
- O moderador vê o número de casos abertos no menu da conta. Não há e-mail de aviso.
- Uma lista curta de regras fica ligada ao campo de publicar.

## Limites contra spam

- 5 publicações a cada 10 minutos e 30 por dia; 20 respostas a cada 10 minutos.
- São contados no banco, dentro de `LockUser`. Os limites atuais (`httprate`) ficam na memória de cada servidor e não bastam quando o Vercel abre vários.
- Curtidas e denúncias usam o limite que já existe.
- O mesmo texto da mesma pessoa em menos de 24 horas é recusado.
- Links aparecem como texto comum.

## O algoritmo de "Para você"

Candidatas: as 500 publicações mais novas dos últimos 14 dias que a pessoa pode ver, sem as dela.

```
nota  = (1 + curtidas + 2 × respostas) × gosto × visto ÷ (horas + 2)
gosto = 1 + s(língua) + s(autor) + s(assunto)
s(x)  = x ÷ (x + 3)
visto = 0,3 se já apareceu na tela, senão 1
```

- `x` soma o que a pessoa fez naquela língua, autor ou assunto nos últimos 90 dias: curtida vale 1, resposta vale 2, e o valor cai pela metade a cada 30 dias. Desfazer a curtida tira o ponto.
- As duas línguas do curso começam com `x = 3`, para quem acabou de chegar já ver algo que entende.
- Respostas contam por pessoas diferentes, sem as do autor. A curtida do autor na própria publicação não conta.
- Depois da ordem: no máximo 2 seguidas do mesmo autor, e 1 em cada 5 vem das que têm `gosto` menor que 1,5, se houver.
- "Visto" é registrado quando a publicação fica 1 segundo na tela, em lotes.
- Acabaram as candidatas? Seguem as mais antigas, por data.
- A ordem é calculada uma vez ao abrir. A resposta traz as 20 primeiras publicações e a ordem das seguintes, e as próximas páginas pedem por ela. Assim nada se repete nem pula enquanto a pessoa rola.

Nas abas de língua não há algoritmo: da mais nova para a mais antiga.

## Banco

Tabelas novas, todas com `ENABLE ROW LEVEL SECURITY`:

| Tabela | Guarda |
| --- | --- |
| `posts` | autor, `client_id` (reenviar não duplica), língua, assunto, palavrão, texto, publicação respondida, situação (`visible`, `hidden`, `removed`), se já foi analisada, data |
| `post_likes` | pessoa e publicação |
| `post_reports` | pessoa, publicação, motivo e se já foi resolvida |
| `post_views` | pessoa e publicação já vista (etapa 2); apagadas depois de 14 dias |
| `post_bans` | pessoa e até quando |
| `moderators` | pessoa |

Apagar a conta apaga tudo dela.

## Etapas

1. **O feed funcionando:** publicar, responder, curtir, apagar, abas, aviso de novas, bloqueio, limites, denúncia e moderação. A primeira aba se chama "Tudo" e segue a ordem de chegada.
2. **"Para você":** o algoritmo e o registro do que foi visto. A aba muda de nome.

Cada etapa é mostrada em localhost antes de ir para o ar. A etapa 1 não vai para produção sem a denúncia e a moderação.

## Testes

- Fórmula, mistura e limite por autor em código Go puro, sem banco nem relógio, como `internal/srs`.
- Com banco (`TEST_DATABASE_URL`): bloqueio dos dois lados, foto e e-mail fora das respostas, as 3 denúncias, conta nova que não conta, suspensão, limites e acesso à moderação.
- Tela: publicar, falha que devolve o texto ao campo, aviso de novas, curtida que volta atrás, palavrão coberto.

## Antes de publicar

Rodar `migrate` em produção, marcar a conta de moderador e ter o `@usuario` dela escolhido. "feed" e "moderacao" entram nos nomes reservados.

## Confirmado pelo usuário

1. Ele analisa as denúncias.
2. Idade mínima de 16 anos para publicar: está nas regras, e o aviso da primeira publicação pede que a pessoa confirme.

## A cargo de quem constrói

Nomes de rotas, componentes e consultas, os índices, e o desenho dos ícones que faltarem, que começam provisórios.
