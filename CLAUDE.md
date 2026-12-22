# zovem se

App de flashcards para aprender a língua como se fala na rua, com repetição espaçada, voz e uma história com personagens. Produção: https://zovem-se.vercel.app.

Instalação, variáveis de ambiente e publicação estão no [README.md](README.md). Aqui fica o que é preciso saber antes de mexer no código.

## Regras

- **Nada de commit, push ou merge sem o usuário mandar.** `main` publica direto em produção no Vercel. Mostre primeiro em http://localhost:5174. Cada aprovação vale só para aquele lote de mudanças.
- **O repositório é público.** Nada de segredos, e-mails ou dados pessoais em código, testes, documentação ou mensagens de commit.
- Código, comentários e commits em inglês simples (commits recentes também aparecem em português). Textos para o usuário e documentação em português.

## Stack

| Parte | Tecnologias |
| --- | --- |
| Backend | Go 1.27, chi, pgx, sqlc, goose |
| Banco | Postgres no Supabase, usado só como banco (sem o Auth nem a API dele) |
| Frontend | React 18, TypeScript, Vite, TanStack Query, React Router, CSS Modules |
| Testes | `go test`, Vitest e Testing Library |
| Hospedagem | Vercel, com os dois serviços no mesmo endereço: `/api` vai para o Go, o resto para o site |

## Comandos

Com `make`: `setup`, `dev`, `test`, `migrate`, `sqlc`. Nesta máquina Windows não há `make`, e o Go 1.27 foi instalado em 2026-12-14 em `C:\Program Files\Go\bin`, que pode faltar no PATH de terminais já abertos. O Python 3.12 foi instalado em 2026-12-14, com o ambiente e os modelos de `tools/voice` (`.venv` e `models/`, fora do git). Os equivalentes:

```sh
cd backend  && go run ./cmd/api migrate   # migrações + fichas oficiais
cd backend  && go run ./cmd/api           # API em 127.0.0.1:8080
cd frontend && npm run dev                # site em localhost:5174, com proxy de /api
cd backend  && go vet ./... && go test ./...
cd frontend && npm run check && npm test
```

É preciso um `.env` na raiz (modelo em `.env.example`). Testes com banco só rodam com `TEST_DATABASE_URL`, que nunca pode ser o banco do app.

## Cursos

O código do curso é `base-alvo`: `pt-hr` ensina croata a quem fala português. A interface segue a língua de quem estuda.

| Curso | Fichas | História | Cidade do visual |
| --- | --- | --- | --- |
| `pt-hr` | 274 | Zagreb, 26 episódios (um por baralho) | Zagreb |
| `pt-es` | 211 | Buenos Aires, 18 episódios (um por baralho) | Buenos Aires |
| `pt-it` | 233 | Turim, 10 episódios | Turim |
| `pt-en` | 231 | Londres, 18 episódios (um por baralho) | Londres |
| `pt-ja` | 177 | Tóquio, 7 episódios | Kyoto |
| `pt-fr` | 215 | Marselha, 18 episódios | Marselha |
| `fr-pt` | 211 | Marselha, os mesmos 18, contados pelo Rémy | Rio (a história mostra Marselha) |
| `hr-ja` | 177 | Kyoto, 7 episódios | Kyoto |
| `ja-pt` | 76 | Tóquio, 6 episódios | Kyoto (a história se passa em Tóquio) |
| `hr-pt` | 257 | Rio, 11 episódios | Rio |
| `es-pt` | 193 | não tem | Rio |
| `it-pt` | 255 | Turim, 10 episódios | Rio (a história mostra Turim) |
| `en-pt` | 193 | não tem | Rio |

O francês tem 19 baralhos próprios: os sons (`sons`, um baralho de letras, sem episódio) e um por episódio. As fichas de `pt-fr` e `fr-pt` não são as mesmas. Fora ele, cada curso tem 18 baralhos: os 10 temáticos, "Básicos" logo depois dos cumprimentos e 7 de situações práticas no fim (transporte, compras, farmácia e médico, hospedagem, emergência, trabalho, números). O croata para quem fala português e o português para quem fala croata têm mais 8, um para cada ponto difícil da língua (ver Pontos difíceis). Os de italiano têm também os 10 da temporada de Turim. O japonês começa só com o básico: 7 baralhos, cada um com seu episódio. Os dois primeiros são os alfabetos, hiragana e katakana, uma ficha por sílaba com uma palavra de exemplo (contam como baralhos de letras, igual ao `alfabeto`); depois vêm cumprimentos, básicos, transporte, comida e números. Na ficha de kana ("あ a"), a tela separa a letra japonesa das letras latinas, cada uma com seu rótulo (`kanaOf`). O `ja-pt` tem 6 baralhos (sons do Rio, cumprimentos, básicos, transporte, comida e números), com as mesmas frentes do `hr-pt`, e a interface em japonês (`i18n/ja.ts`). Todas as fichas entram como não revisadas por nativo, e a interface avisa isso.

## Backend

Fluxo: `cmd/api` → `internal/httpapi` (rotas e validação) → `internal/review`, `auth`, `tts` (regras) → `internal/store` (gerado pelo sqlc, **não editar**).

- **Repetição espaçada** (`internal/srs`): variação do SM-2, pura, sem banco nem relógio. Notas: 1 errei, 2 difícil, 3 bom, 4 fácil. Errar traz a ficha de volta em 1 minuto.
- **Aulas e revisão**: cada baralho oficial é uma aula (o episódio e os exercícios). Ao terminar os exercícios, o site chama `POST /api/decks/{id}/lesson` (tabela `lesson_completions`), e só então as fichas novas do baralho entram na fila. A revisão (`/estudar`) é só de fichas: exercícios e perguntas do episódio não dão nota. Fichas criadas pela pessoa não têm aula e entram direto.
- **Rodadas de exercícios** (`POST /api/study/rounds`, tabela `practice_rounds`): cada parte de aula ou treino terminado. Não dão nota às fichas, mas contam para a sequência, o XP, a meta do dia e as missões. O cliente gera o `id`, então reenviar não duplica.
- **Respostas** (`internal/review`): o cliente gera o `id` de cada uma, então reenviar não duplica. `review_log.state_before` guarda o estado anterior, o que permite desfazer o dia. As mudanças de cada usuário são serializadas com `LockUser`.
- **O dia é o do usuário**: vem do cabeçalho `X-Time-Zone`, com `America/Sao_Paulo` de reserva.
- **Contas** (`internal/auth`): argon2id, cookie HttpOnly de 60 dias, e só o HMAC do token vai para o banco.
- **Página particular** (`/za-tebe`, `letter.go`): existe só para uma conta. O texto e as fotos ficam no banco (`letters` e `letter_photos`), ligados ao id da conta, e nunca no código, nos testes ou nesta documentação, porque o repositório é público.
- **Erros**: `{ "error": { "code", "message" } }`. O frontend traduz pelo `code`.
- **Baralho ou ficha de outra pessoa** responde igual a um que não existe.
- **Palavrões** de nível 2 e 3 ficam escondidos até a pessoa ligar `show_profanity`.

### Voz

Cada personagem tem a sua: Julian, Facundo, Archie e Rémy masculinas, Kat, Maggie e Kimiko femininas. O inglês é o `en-GB`, de Londres (migração `00007_english.sql`). O site diz quem fala em `/api/tts?voice=`. Ordem: gravação do personagem → Azure (se configurada; gera uma vez e guarda em `tts_cache`) → gravação de quem fala a língua → voz do navegador. As fichas oficiais são todas gravadas; só as criadas pelas pessoas chegam à Azure ou ao navegador.

As gravações são do ElevenLabs (`eleven_v4`), com uma voz por personagem (`ELEVEN_VOICES`, em `tools/voice/generate.py`), menos o Julian, que por enquanto voltou à voz aberta (os créditos acabaram ao trocar a voz dele); a chave fica em `tools/voice/.env`, e cada gravação gasta créditos. A voz aberta de antes (Supertonic, `--open-voice`) junta vogais separadas por acento: "caô" sai "cao", "coé" sai "quê". Para ela, a saída é a coluna de texto para a voz com um "h" que separa as vogais ("Cahô", "Sem cahôô", "Cohé?"); a tela continua mostrando a grafia certa, e o gravador desfaz o "h" para o ElevenLabs. A voz também varia de uma tentativa para outra: se o reconhecedor entender errado, grave de novo até sair certo. Mudar só essa coluna mantém o progresso, mas exige rodar `migrate` em produção.

## Frontend

- `pages/` são as telas, `features/` a lógica, `components/` as peças visuais, `api/` as chamadas.
- **TanStack Query**: o que depende da conta fica sob a chave `['account', ...]`, apagada ao sair e invalidada ao salvar configurações.
- **Curso e textos**: `useCourse()` e `useTexts()`, do `CourseProvider`. Nada de texto fixo nas telas: ele vai em `i18n/pt.ts` (que define o tipo `Texts`), `hr.ts`, `es.ts`, `it.ts`, `en.ts` (inglês britânico), `ja.ts` e `fr.ts`.
- **Entrada**: `/` é a página inicial para visitantes (`LandingPage`) e os baralhos para quem já entrou; o login fica em `/entrar`. Ela só mostra dados reais do curso escolhido, e as frases que toca são cópias em `assets/voices`, porque `/api/tts` exige conta. Em curso que ensina português, o topo mostra o amigo do país de quem estuda, na cidade dele (Kat em Zagreb, Facundo em Buenos Aires, Maggie em Turim, Archie em Londres, Kimiko em Kyoto, Rémy em Marselha), dizendo a frase em português com a própria voz, ao lado do Julian. Sem curso escolhido, o site abre na língua do navegador (`initialCourse`), ensinando português; em português, ou numa língua que o app não tem, abre com o croata.
- **Erros de tela** (`components/ErrorBoundary.tsx`): em volta das páginas (`App.tsx`), troca a tela vazia por um aviso com "Tentar de novo". O que é só enfeite e vem num arquivo à parte, como o mapa, tem o seu próprio: ao publicar, os arquivos antigos somem, e quem está com o site aberto não consegue mais baixá-los.
- **Tela depois de entrar** (`HomePage`): os baralhos são paradas de um caminho (`features/path`), cada uma com o episódio da história que tem a mesma `situation`. A parada atual é a primeira cuja aula não acabou (`lessonOver`: `lesson_done`, ou todas as fichas já vistas, de antes das aulas existirem). Baralho novo precisa de um desenho em `assets/icons`, com o nome da `situation`, e, se houver episódio, da mesma `situation`.
- **Menu** (`components/WithMenu.tsx`): um cartão à esquerda no computador, com as mesmas margens do cabeçalho e da página (só ícones entre 700 e 1399 px), e embaixo no celular: Aprender, Treinar, Feed, Amigos e Mais. No computador, Feed entra depois de Treinar; no celular, Missões fica dentro de Mais. O avatar, no cabeçalho, abre o menu da conta (`features/profile/ProfileMenu.tsx`): perfil, configurações e sair. Aulas e exercícios vêm sempre primeiro, no menu, na página inicial e em `/treinar`. Aulas, revisão, episódios e a página particular ficam sem menu. Tela nova de quem entrou vai dentro do `<Route element={<WithMenu />}>`, em `App.tsx`. `/treinar` junta exercícios, revisão, `rua` e `erros`; `/missoes`, as missões e as conquistas; `/mais`, fichas próprias, cultura, configurações e sair (e, no celular, missões). O botão principal da página inicial é a aula atual (`nextStep`), com a revisão ao lado; a revisão só vira o principal quando as aulas acabam. No celular a coluna da direita some.
- **Trocar de idioma**: `CourseMenu`, no cabeçalho das telas de quem entrou. O botão mostra a bandeira de quem estuda → a da língua estudada. Escolher "Eu falo" só mostra os cursos daquela língua (com os textos nela); o curso muda ao escolher "Quero aprender" (`CoursePicker waitForCourse`). Trocar leva aos baralhos, porque fichas e episódios são de um curso só.
- **Ícones**: `components/Icon.tsx` mostra os desenhos de `assets/icons` pelo nome do arquivo: os baralhos pela `situation`, as conquistas pelo `BadgeId`, o resto pelo uso (`streak`, `goal`, `sound`...). São WebPs de 160 px com fundo transparente, e servem nos dois temas. Setas e outros sinais pequenos continuam em SVG, na cor do texto.
- **Cores e foto da cidade**: variáveis em `styles/global.css`, trocadas por `data-city`. As fotos exigem crédito (`features/courses/city.ts`).
- **Bandeiras**: `components/Flag.tsx`, pela língua. São desenhos em 3D, no estilo dos ícones e todos na mesma proporção, não as bandeiras oficiais.
- **Fichas de letras** (baralhos `alfabeto`, `hiragana` e `katakana`): a voz diz a palavra de exemplo, não a letra. Por isso `features/study/sound.ts` separa o exemplo ("Ex.:", "Ej.:", "Npr.", "e.g.", "例：") da explicação, e o exemplo aparece numa caixa própria, com a letra marcada e o botão de ouvir. Ao lado da letra não há som. Ficha nova de letra precisa de exemplo com a letra (`sound.test.ts` confere).
- **Revisão do dia** (`/estudar`): três modos (ler, ouvir, falar). Baralho oficial com a aula pela frente mostra o convite para ela (`LessonFirst`). `useAnswers` envia em segundo plano e mantém em memória o que falhou, até a próxima tentativa.
- **Som no iPhone**: só toca depois do primeiro toque (`unlockSoundOnFirstTouch`).
- **Exercícios** (`/treinar/:deck`, `features/practice`): misturam escrever a frase, arrastar palavras para as lacunas, completar escrevendo, ouvir e escrever, montar a frase, escolher a palavra, ligar pares e falar (só onde o navegador reconhece voz). Em baralho oficial são a aula: o episódio vem antes (`StoryFirst`) e as frases vêm em partes (ver Aula em partes). Baralho de letras não tem frases: a aula mostra as letras, com o som do exemplo, e um botão para concluir. Quatro tipos usam a rua e a história: responder na cena (`reply`, com falas de `dialoguesOf`), escolher o tom (`tone`), sentido de rua (`slang`) e só no ouvido (`ear`). Com a aula já concluída ao entrar, o baralho abre um treino rápido de até 8 perguntas, com botão para refazer a aula completa; baralho de letras mostra sempre as letras. `/treinar/rua` junta as fichas de rua dos baralhos com aula concluída e as da própria pessoa. Nada disso dá nota às fichas. Há sete sons curtos do ElevenLabs em `assets/effects`: acertar, errar, terminar, cada 5 acertos seguidos e, comparando os totais (`useRewardSound.ts`), subir de nível, conquista e missão (só o maior deles, depois do som que estiver tocando). Quem toca é o `effects.ts`; sem o arquivo carregado, os três primeiros são gerados na hora com Web Audio. Liga e desliga nas Configurações, por aparelho. `/treinar/erros` usa as fichas erradas nos últimos 30 dias (`/api/study/mistakes`).
- **Tela do exercício** (`features/practice/Scene.tsx`): em cima, a cor da cidade, a frase num cartão e quem fala (`Scene`); embaixo, papel claro para responder (`Answer`). Não usa a foto da cidade. São 12 poses por personagem em `assets/poses` (`features/characters/poses.ts`): a da pergunta, a da reação no acerto, no erro e no "Não sei", e a do assunto do baralho ao conhecer a frase. A reação só aparece depois da resposta, e a pose nunca pode entregar qual é a certa. A mesma moldura (`Stage`, `Paper` e `Foot`, no mesmo arquivo) serve à aula de letras, à revisão do dia, ao convite para o episódio ou para a aula e ao episódio bloqueado: tela nova de estudo usa ela, sem o cabeçalho da conta.
- **Aula em partes** (`features/practice/lesson.ts`): até 6 frases novas por parte, para quem não sabe nada. Nenhuma frase é cobrada antes de ser apresentada (`meet`); depois a pessoa reconhece de ouvido, monta e só então fala ou escreve. Até 3 frases de partes anteriores voltam no meio, e os erros, no fim. A ordem segue o `vocabulary` do episódio, depois o que se diz nele, depois o baralho: **mexer no `vocabulary` muda o que se aprende primeiro**. "Já conheço estas frases" vai direto para escrever. O aparelho guarda as fichas aprendidas (`learned.ts`), e só a última parte conclui a aula no servidor. Duas fichas com a mesma tradução nunca são opção uma da outra, e escrever qualquer uma vale.
- **Pontos difíceis** (`features/practice/drills.ts`): em `pt-hr`, verbos, acusativo, dativo, lugar, genitivo, instrumental, passado e futuro; em `hr-pt`, verbos, ser/estar, artigos, `gostar de`, contrações, pronomes, passado e futuro. Cada linha diz a palavra que muda na ficha, a forma de partida, duas formas erradas da mesma palavra e o porquê. Dela saem dois exercícios: escolher a forma (`form`) e escrevê-la (`inflect`). Se todas as fichas do baralho têm linha, a aula fica em uma parte só: conhecer, escolher a forma e depois escrever. Fichas de outros baralhos também podem ter linha, para o ponto voltar mais tarde. Ficha nova num desses 16 baralhos precisa de uma.
- **Perfil** (`/perfil`, `features/profile`): nome, avatar (rosto de um dos sete personagens, em `assets/avatars`, recortado da pose `acerto`, e uma cor de fundo) e motivo para aprender. Tudo opcional, e fica em `user_settings`; nome e avatar aparecem a todo mundo com conta, no feed (ver Feed); a foto, só para a própria pessoa e para amigos aceitos (ver Amigos). Sem escolha, o avatar é uma silhueta neutra. No lugar dele pode haver uma foto (`photo.ts`, `photo.go`): o aparelho aceita até 10 MB e envia só o recorte, em JPEG de 256 × 256; o servidor recusa mais de 100 KB, grava a imagem de novo (sem os dados da câmera) em `avatar_photos` e só a entrega à própria pessoa e a amigos aceitos (`/api/users/{id}/photo`). Se um dia o perfil for público, as fotos vão precisar de moderação. As opções (personagens, cores e motivos) estão no site, em `me.go` e no `CHECK` mais recente das migrações (`00014_french.sql`): mudou uma, mude as três.
- **Amigos e mensagens** (`/amigos` e `/amigos/:id`; `friends.go`, `messages.go`, migrações `00015` e `00016`): cada pessoa escolhe um `@usuario` único (3 a 20 letras, números ou `_`, sem palavras reservadas, troca a cada 30 dias); o e-mail nunca aparece para ninguém. Pedido de amizade é pelo `@usuario`, e quem pediu só vê esse `@` até o outro aceitar. Só amigos aceitos trocam mensagens (até 1000 letras, com `client_id` para reenviar sem duplicar) e veem a foto um do outro; para os outros, a conversa e a foto respondem como se não existissem. Bloquear esconde quem bloqueou, sem avisar, e só ele desfaz. A conversa aberta pergunta por novas mensagens a cada 4 s. Elas vêm em páginas de 100: `?before=` traz as de antes de uma mensagem, `more` diz se há mais antigas, e o site junta tudo (`features/friends/conversation.ts`). Mensagem que não saiu volta para o campo, que só trava quando a amizade acaba (404). Remover e bloquear perguntam antes (`AskFirst`). Pedidos, troca de `@` e mensagens têm limite por minuto. No chat ainda não há como denunciar; no feed há (ver Feed). Os testes das regras (`social_test.go`) precisam de `TEST_DATABASE_URL`.
- **Feed** (`/feed`, com `?lingua=` pelo código da língua, e `/feed/:id`, com as respostas; `feed.go`, `features/feed`, `pages/FeedPage.tsx` e `PostPage.tsx`, migração `00017_feed`; desenho em `docs/superpowers/specs/2026-12-21-feed-design.md`): aba "Tudo" e uma por língua, as do curso primeiro. Publicar, responder e curtir exigem `@usuario`; publicar e responder exigem também aceitar as regras (`feed_accepted_at`, uma vez). Todo mundo com conta vê `@usuario`, nome e avatar, nunca foto, e-mail, motivo, meta ou progresso. Texto de 1 a 280 letras, assunto (gíria, dúvida, cultura, conversa) e palavrão, coberto até `show_profanity`. Respostas têm um nível e herdam língua e assunto. Apagar é definitivo e leva as respostas. Limites: 5 publicações a cada 10 minutos e 30 em 24 horas; 20 respostas a cada 10 minutos. Contados no banco, dentro de `LockUser`, porque o `httprate` fica na memória de cada servidor do Vercel. Mesmo texto da mesma pessoa em 24 horas: 409 `repeated_post`. Reenviar com o mesmo `client_id` devolve a primeira publicação, sem limites. A página pergunta por novas a cada 30 s, só com a aba visível, e a lista muda só quando a pessoa toca em "↑ N novas". Bloqueio esconde nos dois sentidos; quem denunciou deixa de ver. Só a etapa 1: a ordem é a de chegada, e "Para você" ainda não existe.
- **Denúncia e moderação** (`/moderacao`, `moderation.go`, `features/moderation`, `pages/ModerationPage.tsx`): motivos spam, ofensa ou ameaça, conteúdo sexual e outro; uma denúncia por pessoa. Com 3 de contas com mais de 24 horas, a publicação some para todos e o autor vê "em análise". Moderador é uma linha em `moderators`, marcada à mão no SQL do Supabase: `INSERT INTO moderators (user_id) SELECT user_id FROM user_settings WHERE username = 'SEU_USUARIO';`. Para os outros, a API responde 404 e o site volta ao início. Ações: manter (volta ao ar, e novas denúncias não a escondem), tirar do ar (o texto fica para o moderador) e suspender o autor por 7 dias ou de vez, que só vem junto com tirar do ar. Suspenso não publica, responde nem curte, e continua estudando. A condição de quem vê uma publicação está no comentário do topo de `db/queries/feed.sql`; toda consulta nova repete essa condição (`ListCases` mostra tudo, de propósito).
- **Progresso** (no `/perfil`, `features/progress`): XP (10 por acerto, 2 por erro, nas fichas e nos exercícios, e mais 10 por rodada terminada), nível e conquistas saem dos totais de `/api/study/stats` (a medalha da meta, do melhor dia, `best_day`: só some se a pessoa escolher uma meta que nunca cumpriu); a meta diária fica na conta (`daily_goal`); a que ficou guardada no aparelho, de antes, vale até a pessoa escolher outra. As três missões do dia (`questsOf`, na página inicial) saem dos mesmos totais: terminar uma rodada, acertar 5 seguidas e revisar até 10 fichas; sem fichas para revisar, a última não aparece. A sequência e o nível ficam no cabeçalho (`Standing.tsx`), e cada um abre um popup com os seus dados; no celular, só a sequência. A posição no caminho é uma só, a da aula atual (`features/path/stop.ts`): o botão do topo e a história seguem ela. Um episódio abre quando o caminho chega ao baralho dele ou quando o anterior termina; os que ficaram para trás continuam abertos e só são sugeridos depois da última aula.
- **Cultura** (`/cultura`, `features/culture`): 6 dicas (`tips.ts`) e 3 curiosidades (`places.ts`) por curso, na língua de quem estuda, e o mapa do país com a cidade, a capital e a hora de lá. No computador, com a janela larga e alta o bastante, o mapa e uma curiosidade por vez ficam embaixo do menu (`Where.tsx`). Os contornos (`maps.json`) são do Natural Earth, em domínio público, feitos por `tools/maps/maps.mjs`. Curso novo precisa de uma entrada em `places.ts`.

### Personagens

Julian, Kat, Maggie, Facundo, Archie, Kimiko e Rémy. Kat fala croata, Maggie italiano, Facundo espanhol argentino, Archie inglês de Londres, Kimiko japonês, Rémy francês e Julian o resto. Cursos com italiano usam Julian e Maggie; com espanhol, Julian e Facundo; com inglês, Julian e Archie; com francês, Julian e Rémy; com japonês, Julian e Kimiko, ou Kat e Kimiko para quem fala croata (sem o Julian); os outros, Julian e Kat.

Facundo é argentino, louco por futebol e torcedor do Boca; conheceu o Julian em La Boca, indo para o jogo. Veste jaqueta azul-marinho com listras amarelas, camisa do Boca, cachecol azul e amarelo e jeans. Por enquanto só há o cumprimento e a comemoração (`v3/facundo.json`, feitos de GIFs com fundo branco recortado); nos outros estados ele fica parado como no cumprimento. Nos textos públicos eles são amigos, sem sugerir romance.

Archie é um inglês bem tradicional, de sotaque londrino forte, muito educado e elegante. O visual oficial é o das 16 imagens de referência: barba cheia, boina, sobretudo escuro, colete, gravata vinho e cachecol vinho. Nelas o Julian aparece fora do modelo (moletom azul liso, fones e mochila marrom), e o usuário aceitou assim. Só o cumprimento se mexe; os outros estados são desenhos parados de meio corpo (`v3/archie.json`). A figura solo foi recortada da cena de outono. Não use o desenho em que ele aparece sem barba e com cachecol xadrez bege.

Kimiko é uma jovem de Kyoto, sempre com a raposinha no ombro. Veste jaqueta creme com listras vermelhas e uma raposa bordada, camiseta vermelha, calça larga cinza-escura, tênis creme e presilha vermelha no cabelo. Os desenhos dela são parados: o cumprimento e o estudo com um livro, com o Julian (`v3/kimiko.json`) e com a Kat (`v3/kat-kimiko.json`), recortados do fundo branco. Nos dela, o Julian usa moletom preto e a Kat jaqueta azul-marinho com mangas xadrez e jeans; o usuário mandou assim. Cenários: Shibuya e o lámen com o Julian (`toquio-*`), Fushimi Inari e o matcha com a Kat (`kyoto-*`). A foto de Kyoto é o Kiyomizu-dera (CC BY-SA 3.0).

Rémy é um cozinheiro de Marselha, com bistrô próprio, louco por futebol. Cabelo crespo curto com laterais baixas, cavanhaque, camisa azul de mangas dobradas, avental azul-marinho com um ramo de oliveira e alças de couro, colher de pau e pulseira de contas. Mexem-se o cumprimento, o "toca aqui" e a cozinha (`v3/remy.json`); conversando, os dois ficam parados. A foto de Marselha é o Porto Velho visto do alto, com a Notre-Dame de la Garde (CC BY-SA 4.0). Os ícones `receita`, `prato`, `calanques` e `infancia` também são provisórios.

As animações são WebPs em `public/characters`, descritas em `assets/characters/v3/*.json` e ligadas aos estados em `features/characters/interactions.ts`. Estado sem desenho próprio usa o `idle`. A galeria fica em `/personagens`, só em desenvolvimento. Respeite a opção de desligar o movimento e o `prefers-reduced-motion`.

A Maggie oficial usa jaqueta vinho, jeans e bolsa de couro. Não use desenhos dela com outra roupa junto do Julian. A exceção, a pedido do usuário, é `public/characters/solo/maggie.webp`, a figura que indica o idioma. Como não há animação de conversa sem café com essa roupa, o café serve para conversar, explicar e pensar.

Todos têm desenhos próprios para o topo das telas, em `assets/headers` (`features/characters/art.ts`): o `header` da dupla do curso abre a página inicial, o de quem fala a língua abre a tela de quem entrou e, recortado, o cartão de "Quem vai falar com você". O de quem fala a língua estudada também fecha a página inicial. As cenas da história nela estão em `features/landing/scenes.ts`. As cores que continuam o desenho sob o texto ficam junto da imagem. No login, croata e português usam uma capa vertical (`cover`); os outros cursos, o header da dupla.

Cenas com fundo ficam em `assets/scenes`: Piazza Castello, o aperto de mãos e o café abrem os episódios 1, 2 e 3 de Turim (`picture`, em `torino.ts`); em Zagreb, o encontro, o café e a comemoração estão no episódio 1 (`picture` e `ending`); Roma, Veneza, Florença, Milão e Amalfi se alternam por dia ao terminar o estudo de italiano, Dubrovnik e Zagreb ao terminar o de croata, La Boca ao terminar o de espanhol, Shibuya, o lámen, Fushimi Inari e o matcha ao terminar o de japonês e as cenas de Londres (`london-*` e `inglaterra-outono`) ao terminar o de inglês (`features/study/postcards.ts`). Em Buenos Aires, o passeio por La Boca abre o episódio 1 e o estádio o fecha. Em Londres, o passeio com o Big Ben abre o episódio 2 (o encontro) e o outono com o pub o fecha; o chá abre o 3, a chuva o 4, o pub à noite o 5, o Borough Market o 6, o futebol no pub o 8, o metrô o 12, Camden o 13 e o Tâmisa o 18 (`london-*`). Nas da Kat com óculos na cabeça (`zagreb-batida`, `zagreb-celular`, `zagreb-mapa`, `zagreb-selfie` e `dubrovnik`) a roupa varia: use só como cartão. A Kat oficial veste suéter creme com xadrez nas mangas e bolsa preta.

### História

**Marselha** (`content/marseille*.ts`) serve aos dois cursos de francês, com os passos curtos de `marseille-steps.ts`: `tell` (Julian narra em português, Rémy em francês, sem ser tradução ao pé da letra), `note` (sobre o francês para um, sobre o português para o outro), `say` e `ask`. Cada curso tem as suas perguntas e o seu `vocabulary`. Em francês, antes de `?`, `!`, `:`, `;` e `»` vai um espaço que não quebra a linha (U+00A0), nas falas, fichas e dicas; `story.test.ts` confere.

Os episódios de ponto difícil (`croatia-verbos`, `rio-artigos` etc.) usam os passos curtos de `croatia-steps.ts` e `rio-steps.ts`. Cada um abre com a sua cena (`zagreb-*` e `rio-*`, de mesmo nome); os prompts que as geraram estão em [docs/imagens-historias.md](docs/imagens-historias.md). No Rio, a ordem segue o caminho, e os baralhos sem episódio ficam de fora.

As falas dos três primeiros episódios de cada curso com história são gravadas, cada uma na voz de quem a diz (`features/story/voices.ts`, arquivos em `assets/voices/story`). Tocam ao aparecer, se a leitura automática estiver ligada, e de novo no botão. **Mudou uma fala desses episódios?** `npx vitest run voices -u` refaz a lista (`content/voices.json`) e `tools/voice/story.py` grava o que falta; sem isso, `voices.test.ts` falha. Nos outros episódios, só tem som a fala igual a uma ficha.

**Tela do episódio** (`EpisodePage`, `features/story/StoryScene.tsx`): a mesma moldura dos exercícios, sem a foto da cidade. Em cima, a cor da cidade com os dois personagens de `assets/poses`, um falando e o outro ouvindo (`posesOf`), ou a cena ilustrada (`picture`, `ending`); embaixo, papel claro com a narração ou a pergunta.

**Dicas e "Monte a fala"** (`features/story/hints/<curso>.txt`, lidos por `hints.ts`, onde está o formato): escritas à mão, na língua de quem estuda. Cada palavra das falas tem uma dica, que abre ao tocar (`HintText`); nomes ficam na linha do `@`. As linhas com `>` são falas para montar com peças (`BuildLine`), até 3 por episódio: `reply` vem antes da fala, `repeat` logo depois. Não dão nota. A tradução fica aberta até a pessoa esconder (guardado no aparelho). Numa pergunta respondida na língua de quem estuda, dica e tradução só aparecem depois da resposta. **Mudou ou criou uma fala?** Complete o arquivo de dicas do curso, senão `hints.test.ts` falha.

Temporadas em `features/story/content`, com tipos em `types.ts`. Turim vem de `torino-maggie.story.json`, convertido por `torino.ts`. O progresso fica no `localStorage`, por conta e aparelho. As perguntas não dão nota às fichas: o episódio é a primeira parte da aula.

## Cuidados

- **Fichas oficiais** ficam em `backend/db/content/*.txt` ([formato](backend/db/content/README.md)). A ficha é reconhecida pela frente: **mudar a frente ou apagar a linha apaga o progresso de todo mundo nela**.
- **Mudou a fala de uma ficha oficial, de qualquer curso?** Grave de novo com [`tools/voice`](tools/voice/README.md), senão `TestCardsAreRecorded` falha.
- **Mudou um baralho usado pela história?** As frentes precisam bater com `vocabulary` e `cards` do episódio (`story.test.ts` confere).
- **Tabela nova** precisa de `ENABLE ROW LEVEL SECURITY`, senão a API pública do Supabase a expõe.
- **Mudou SQL em `db/queries`?** Rode `make sqlc`.
- **O Vercel não roda migrações nem atualiza fichas.** Rode `migrate` antes de publicar algo que dependa disso.
- **Progresso da história**: renomear o `id` de um passo manda quem parou nele de volta ao começo.

## Pendências encontradas na leitura (2026-12-14)

- O limite diário de fichas novas foi removido, mas sobraram `new_per_day`, `daily_counters` e `deck_unlocks`, que não afetam mais a fila.
- `ANTHROPIC_API_KEY` está no `.env.example` ("Fase 5 (IA)"), mas nenhum código a usa.
- `es-pt` e `en-pt` não têm história.
- Francês: faltam os 4 ícones definitivos e a revisão de alguém de lá, sobretudo de "peuchère" e "fada".
- Falta a revisão das fichas e dos diálogos por nativos.
