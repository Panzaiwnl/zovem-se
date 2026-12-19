# Identidade visual Postal/HQ, exercícios de rua e dinâmica de treino

Data: 2026-12-18. Status: aprovado.

## Por quê

O conteúdo do Zovem Se tem personalidade forte — cada ficha oficial já traz equivalente de gíria (`street_equivalent`, presente em 689 fichas), registro (`rua` em 696 fichas, `neutro`, `formal`), região (`zagreb`, `dalmacia`, `rio`, `buenos-aires`, `kyoto`), nota cultural (`cultural_note`, em 761 fichas), vozes gravadas por personagem, episódios situados na cidade e variáveis CSS com cores e estampas locais (`--city`, `--city-second`, `--city-pattern`).

Na experiência atual, porém, quase tudo isso desaparece na interface e no treino:
- O topo da `HomePage` usa o mesmo fundo laranja (`--brand: #ff902b`) em todos os cursos, independentemente da cidade.
- A estética de "adesivo / HQ" com contorno preto (`--outline`) e sombra dura na cor da cidade (`box-shadow: 6px 6px 0 var(--city)`) só existe em `FlashCard.module.css`; em `/treinar` (`PracticePage`), nos botões e nas páginas internas, os cartões viram caixas brancas neutras.
- Todos os 8 exercícios atuais de `features/practice/exercises.ts` cobram apenas `front` ↔ `translation` (tradução literal), ignorando `street_equivalent`, `register`, `cultural_note` e os diálogos dos episódios.
- Depois que a aula de um baralho oficial termina (`lesson_done: true`), clicar em "Treinar" em `/baralhos/:id` continua forçando a aula completa com todas as fichas (`size: Infinity`) em vez de uma rodada curta, e não há um modo dedicado para praticar especificamente as expressões de rua do curso.

O objetivo deste projeto é tirar a cara genérica do app fazendo a cidade, a rua e o contexto cultural aparecerem tanto no visual quanto nos exercícios e no funcionamento do treino.

## Objetivos

1. **Identidade visual "Postal / HQ de Rua da Cidade"** aplicada de forma consistente na `HomePage`, `PracticePage`, `DeckPage`, `ProgressPage`, `CulturePage` e nos componentes de ação (`Button`, peças `.tile` e etiquetas `CardTags`).
2. **4 novos estilos de exercício em `/treinar`** gerados automaticamente a partir dos dados já existentes nas fichas e episódios:
   - `reply` (*Responder na Cena*): escolher a resposta que encaixa após uma fala real do episódio.
   - `tone` (*Radar de Tom*): escolher a frase certa para o registro pedido (`rua` entre amigos vs. `formal`/`neutro` com desconhecidos).
   - `slang` (*Sentido de Rua*): identificar a gíria equivalente (`street_equivalent`) de uma expressão local, contrastando-a no retorno com a tradução literal.
   - `ear` (*Só no Ouvido*): ouvir apenas o áudio da frase (com opção de repetição normal e devagar) e escolher o sentido sem precisar digitar.
3. **3 melhorias de funcionamento no treino**:
   - Diferenciar **Aula completa** (1ª vez, quando a aula do baralho oficial ainda não foi concluída, ou quando a pessoa pede explicitamente para refazer a aula inteira) de **Treino rápido** (rodada de até 8 perguntas quando `lessonOver(deck)` já é verdadeiro).
   - Novo atalho **"Treinar Só Rua" (`/treinar/rua`)** acessível pela `HomePage` e pela `ProgressPage`, reunindo as fichas `register === 'rua'` dos baralhos oficiais já liberados (`lessonOver(deck)`) e fichas próprias marcadas como `rua`.
   - **Retorno rico e ágil em `/treinar`**: exibir carimbos de registro/região na questão, mostrar `street_equivalent`, `cultural_note` e link *"Ver na história"* (quando houver cena aberta) no feedback de qualquer exercício, tocar a voz automática no feedback quando a frase ainda não tiver sido ouvida na questão, e aceitar atalhos de teclado `1`–`4` nos exercícios de alternativas (`gap`, `reply`, `tone`, `slang`, `ear`) e `Enter` para avançar quando o feedback estiver aberto.

## Fora do escopo

- Alterações no backend Go, banco Postgres, migrações SQL ou queries do `sqlc`.
- Edição das 2.149 fichas em `backend/db/content/*.txt` ou regravação de vozes em `tools/voice`.
- Criação de novas temporadas de história para `es-pt` e `en-pt`.
- Mudança no algoritmo SRS (`internal/srs`) ou na regra de que exercícios em `/treinar` não atribuem nota SRS às fichas.

## O que não pode acontecer (Anti-objetivos)

- Transformar `/treinar` em uma tela de chat cheia de avatares e balões de conversa (o usuário descartou explicitamente a opção de mensageiro/chat em favor do visual limpo e gráfico **Postal / HQ da Cidade**).
- Perder contraste de leitura no tema claro ou escuro (`:root[data-theme='dark']` e `@media (prefers-color-scheme: dark)`) ao usar `--city`, `--city-second` e `--city-pattern`.
- Ignorar `prefers-reduced-motion` ou a configuração do app de reduzir movimento nas transições táteis de botões/cartões.
- Exibir falas de episódios marcadas com `profanity: true` quando `show_profanity` da conta estiver desligado.
- Gerar alternativas ambíguas nos novos exercícios (por exemplo, oferecer duas respostas válidas para a mesma fala em `reply` ou duas frases do mesmo registro com sentido compatível sem distinção clara).
- Quebrar invariantes já cobertos por `exercises.test.ts`, `story.test.ts` ou `App.test.tsx` (incluindo o comportamento de baralhos de letras, baralhos com 1 ou 2 fichas e `effects.ts`).

## Restrições

- Todo texto visível precisa entrar em `frontend/src/i18n/pt.ts` (tipo `Texts`) e nas traduções `hr.ts`, `es.ts`, `it.ts`, `en.ts` (inglês britânico) e `ja.ts` — nada de string fixa em componente.
- Respeitar alterações locais não commitadas que já estão na árvore de trabalho (`PracticePage.tsx`, `SettingsPage.tsx`, `effects.ts`, `effects.test.ts`, `i18n/*.ts`, `App.test.tsx`, `CLAUDE.md`, `.gitignore`).
- Código e comentários em inglês simples; textos para o usuário e documentação em português.
- Nada de commit, push ou merge sem instrução explícita do usuário; validar com `npm run check`, `npm test` e visualização em `http://localhost:5174`.

## Caminhos considerados

1. **Escolhido — Abordagem 1: 100% Frontend sobre os dados existentes.**
   Gera os 4 novos exercícios diretamente em `features/practice/exercises.ts` cruzando os campos já retornados em `Card` (`register`, `region`, `street_equivalent`, `cultural_note`, `pronunciation`) com os episódios já carregados em `features/story`; monta `/treinar/rua` no cliente a partir dos baralhos liberados do curso; e aplica a identidade **Postal / HQ da Cidade** nos CSS Modules.
   - *Vantagem:* zero migração no Supabase, zero risco para o progresso das fichas existentes, zero regravação de áudio, funciona imediatamente nos 11 cursos.
   - *Trade-off aceito:* nos 2 cursos sem temporada de história (`es-pt` e `en-pt`), `reply` (*Responder na Cena*) não é gerado e a rodada usa automaticamente os demais tipos (incluindo `tone`, `slang` e `ear`).

2. **Descartado — Abordagem 2: Frontend + novo endpoint Go `/api/study/street` + coluna de réplica nos `.txt`.**
   Permitiria `reply` também em `es-pt` e `en-pt` e filtragem SQL dedicada para `/treinar/rua`, mas exigiria editar 11 arquivos `.txt`, gravar novos áudios em `tools/voice` (`TestCardsAreRecorded`) e rodar `migrate` em produção antes do deploy.

## Decisões acordadas com o usuário

- **Direção visual:** Opção **A · Postal / HQ de Rua da Cidade** (faixas com `--city-pattern`, cores da cidade no topo/destaques, bordas `--outline` com sombra dura estilo HQ, carimbos de registro/região e gíria em destaque).
- **Novos exercícios:** incluir todos os **4 novos estilos** (*Responder na Cena*, *Radar de Tom*, *Sentido de Rua* e *Só no Ouvido*).
- **Funcionamento e arquitetura:** aprovados os 3 ajustes de funcionamento (treino rápido pós-aula vs. aula completa, `/treinar/rua`, feedback rico com voz/atalhos) construídos pela **Abordagem 1** (100% frontend).

## Especificação detalhada

### 1. Identidade visual "Postal / HQ de Rua da Cidade"

- **Tokens e superfícies (`frontend/src/styles/global.css`):**
  - Adicionar variáveis auxiliares para o estilo HQ por cidade (ex.: `--shadow-ink: 4px 4px 0 var(--outline)`, `--shadow-city: 5px 5px 0 var(--city)`, `--hero-bg` / `--hero-ink` por cidade ou derivado com contraste AA garantido tanto no tema claro quanto no escuro).
  - Corrigir a pequena duplicação existente nas linhas 177–180 de `global.css` (`--london-bg` / `--kyoto-bg` repetidas no bloco `prefers-color-scheme: dark`).
- **Topo da `HomePage` (`HomePage.tsx`, `HomePage.module.css`):**
  - Substituir o fundo fixo `background: var(--brand)` do `.hero` pela paleta da cidade atual (usando `--city-bg` / `--city` com foto em blend suave e uma faixa decorativa `.cityStrip` pavimentada com `--city-pattern` na borda inferior do hero, garantindo contraste legível para textos, link `.all` e foco `:focus-visible` em todas as 6 cidades e no modo escuro).
  - Aplicar moldura estilo HQ (`border: 2px solid var(--outline)` + sombra dura deslocada) nos cartões da coluna lateral (`.side > section`) e adicionar ali o card/atalho de **Treinar Só Rua** (`/treinar/rua`) quando o curso tiver baralhos liberados.
- **Botões, peças e carimbos (`Button.module.css`, `CardTags.module.css`, `PracticePage.module.css`):**
  - `Button` (`.primary` e `.quiet`) e peças `.tile` ganham borda `--outline` (ou `--border-strong` no quiet) com sombra dura curta (`2px 2px 0` / `3px 3px 0`) e resposta tátil no `:active:not(:disabled)` (`transform: translate(2px, 2px)` reduzindo a sombra), respeitando `@media (prefers-reduced-motion: reduce)`.
  - `CardTags` passa a ter aparência de **carimbo/selo de rua** (tipografia caixa-alta compacta, `font-weight: 800`, `letter-spacing: 0.04em`, borda `1.5px solid currentColor`), reutilizável tanto no verso do `FlashCard` e `DeckPage` quanto no cabeçalho/feedback das questões de `PracticePage`.
- **Cartão de exercício em `PracticePage` (`PracticePage.tsx`, `PracticePage.module.css`):**
  - `.exercise` e `.done` ganham faixa superior com a estampa/cor da cidade (`--city` / `--city-pattern`) e sombra dura `6px 6px 0 var(--city)` (alinhada ao `FlashCard`).
  - Barra de progresso mais expressiva (borda `1.5px solid var(--outline)`, preenchimento `--city` ou `--selected`).
  - Nos exercícios que partem do significado na língua base (`write`, `drag`, `fill`, `order`, `gap`, `speak`), quando a ficha tiver `street_equivalent` diferente de `translation` e o exercício não for `slang`, exibir `street_equivalent` em destaque como sentido natural de rua e `translation` logo abaixo como apoio literal (para nunca deixar ambíguo qual palavra/frase exata é esperada), além do selo `CardTags` quando não entregar a resposta (em `tone`, o selo só aparece depois de responder!).
- **Consistência em `DeckPage`, `ProgressPage` e `CulturePage`:**
  - Cartões principais dessas três telas recebem a mesma sombra dura/contorno HQ para não destoar da Home e do `/treinar`.

### 2. Os 4 novos tipos de exercício (`features/practice/exercises.ts` e `PracticePage.tsx`)

Estender a união `Exercise` com 4 novos `kind`s:

1. **`reply` — Responder na Cena**
   - **Forma:** `{ kind: 'reply'; card: Card; line: string; lineTranslation: string; options: string[]; answer: string }`
   - **Como é gerado:** `buildPractice` aceita opcionalmente `dialogues?: DialoguePair[]` extraídos por uma função pura `dialoguesOf(episodes, courseCode, targetLang, baseLang, { showProfanity })` em `features/story/story.ts` (ou `exercises.ts`).
   - Um `DialoguePair` vem de dois passos consecutivos `prev` e `curr` do tipo `'line'` no mesmo episódio (filtrando passos com `profanity: true` se `!showProfanity`), com `prev.speaker !== curr.speaker`, onde nenhum dos dois tem `spoken === baseLang`, e ambos possuem texto em `targetLang` e `baseLang`.
   - Uma ficha `card` casa com o par quando `says(currTarget, card.front)` é verdadeiro e `!says(prevTarget, card.front)`.
   - **Opções (3 no idioma-alvo):** `card.front` + 2 outras fichas do pool cujas frentes satisfaçam `!says(currTarget, other.front) && !says(prevTarget, other.front)` e `other.translation !== card.translation` (requer pelo menos 2 distratores válidos).
   - **Na tela:** mostra o que acabaram de dizer na cena (`line` em destaque, com botão de ouvir caso exista ficha correspondente no pool com `front === line`, e `lineTranslation` menor abaixo como contexto) + 3 botões de resposta em `target_language`.

2. **`tone` — Radar de Tom (Rua vs. Neutro/Formal)**
   - **Forma:** `{ kind: 'tone'; card: Card; register: 'rua' | 'formal'; meaning: string; options: string[]; answer: string }`
   - **Como é gerado:** elegível quando `card.register === 'rua' || card.register === 'formal'`.
   - **Distratores (2 no idioma-alvo):** fichas de **outro registro** (`other.register !== card.register`). Se houver ficha no pool com a mesma `translation` e registro diferente (ex.: `Kako si?` [neutro] vs. `Kak si?` [rua]), ela é priorizada como primeiro distrator! Requer pelo menos 2 fichas de outro registro com `front` distinta.
   - **Na tela:** mostra o carimbo da situação (*"Entre amigos · Tom de rua"* para `rua`, ou *"Com desconhecidos · Tom formal"* para `formal`) + o que você quer transmitir (`meaning = card.street_equivalent || card.translation`), sem mostrar `CardTags` antes da resposta. A pessoa escolhe entre as 3 frases em `target_language`.

3. **`slang` — Sentido de Rua (Gíria Equivalente)**
   - **Forma:** `{ kind: 'slang'; card: Card; options: string[]; answer: string }`
   - **Como é gerado:** elegível quando `card.street_equivalent` existe, não é vazio e `compare(card.street_equivalent, card.translation) === 'wrong'`.
   - **Distratores (2 no idioma base):** textos distintos tirados de outras fichas do pool, priorizando `other.street_equivalent` (quando existir) antes de `other.translation`, para que todas as opções tenham tom coloquial parecido e não dê para acertar só escolhendo a única gíria. Garante 3 strings únicas e diferentes de `card.translation`.
   - **Na tela:** mostra `card.front` em destaque com `SpeakButton` (toca automaticamente ao abrir se `voice.auto` estiver ativo) e pergunta o que isso passa na rua, com 3 opções no idioma base. No feedback, mostra tanto o equivalente *"Na rua"* quanto *"Ao pé da letra"* (`card.translation`) e a `cultural_note`.

4. **`ear` — Só no Ouvido (Escuta Rápida)**
   - **Forma:** `{ kind: 'ear'; card: Card; options: string[]; answer: string }`
   - **Como é gerado:** elegível para fichas praticáveis com `parts.length <= 10` quando houver pelo menos 2 outras fichas com significado distinto (`meaningOf(c) = c.street_equivalent || c.translation`).
   - **Opções (3 no idioma base):** `answer = card.street_equivalent || card.translation` + 2 significados distintos de outras fichas do pool.
   - **Na tela:** não exibe `card.front` antes da resposta; toca o áudio ao montar e oferece dois botões claros: **Ouvir** (velocidade normal configurada) e **Ouvir devagar** (`0.75×`, ou menor que `voice.rate`). Caso `speaker.last` indique que nenhum mecanismo conseguiu falar a ficha (`by === 'nobody'`, ex.: ficha própria num navegador sem TTS), exibe fallback com `card.pronunciation || card.front` para nunca travar a questão.

- **Ordem de rotação em `buildPractice`:**
  - Manter a regra de cada ficha aparecer no máximo 1 vez fora do `match` e preservar compatibilidade total com `exercises.test.ts` e `App.test.tsx`:
  - Em baralhos com 1 ou 2 fichas (onde faltam 2 distratores), `reply`, `tone`, `slang` e `ear` retornam `undefined` naturalmente e caem para `write` / `drag` / `order` / `fill`.
  - Na lista `kinds`, posicionar os tipos contextuais (`'reply'`, `'slang'`, `'tone'`) de modo que sejam aproveitados quando a ficha tiver esses dados (e saltados sem custo quando a ficha for neutra/sem episódio), mantendo `'write'`, `'drag'`, `'order'`, `'ear'`, `'listen'`, `'fill'`, `'gap'` (e `'speak'` quando `canSpeak`) bem distribuídos para que uma rodada de 8 fichas tenha alta variedade (`>= 6` tipos distintos) e continue incluindo `match`, `write`, `drag` e `order` no baralho neutro de teste.
  - Em modo aula (`lesson`), errar qualquer um dos 4 novos exercícios faz a questão voltar no final (`comesBack` continua excluindo apenas `speak` e `match`).

### 3. Funcionamento da aula, treino rápido e `/treinar/rua`

- **Aula completa vs. Treino rápido (`PracticePage.tsx`):**
  - `isMistakes = id === 'erros'`, `isStreet = id === 'rua'`, `isSpecial = isMistakes || isStreet`.
  - Para um baralho oficial (`!isSpecial && deck.data?.official === true`):
    - Verificar `alreadyDone = about ? lessonOver(about) : false` (se `decks.data` ainda estiver carregando quando `deck.data?.official` for `true`, aguardar `decks.data` antes de montar a rodada, exceto se a query de `decks` não retornar o baralho, caso em que `alreadyDone` é `false`).
    - Se `!alreadyDone` **ou** se o estado `fullLesson` estiver ativo (acionado pelo botão *"Refazer a aula completa"*): `lesson = true` → `size: Infinity`, exibe `StoryFirst` se o episódio ainda não foi visto/pulado, repete erros no fim e chama `completeLesson(id)` ao concluir.
    - Se `alreadyDone && !fullLesson`: `lesson = false` → roda **Treino rápido** de até 8 perguntas misturadas (`size: 8`), sem `StoryFirst` e sem chamar `completeLesson`, exibindo na tela final (e discretamente no topo) um botão *"Refazer a aula completa"* caso a pessoa queira passar por todas as fichas do baralho novamente.
- **Modo "Treinar Só Rua" (`/treinar/rua`):**
  - Sem criar endpoint novo no backend: quando `id === 'rua'`, `PracticePage` busca `fetchDecks(code)`, seleciona os baralhos já abertos para estudo (`d.official === false || lessonOver(d)` e não baralhos de letras), busca suas fichas em paralelo (`Promise.all(eligibleDecks.map((d) => fetchDeckCards(d.id)))`) sob a query `['account', 'street', code]` e filtra `card.register === 'rua'`.
  - Se ainda não houver fichas `rua` liberadas (ex.: pessoa acabou de entrar no curso e ainda não concluiu a primeira aula com gírias), mostra mensagem amigável orientando a concluir uma aula primeiro, com botão de voltar aos baralhos.
  - Entradas visuais para `/treinar/rua`: um bloco em `ProgressPage` (ao lado/abaixo de *Meus erros*) e um card na barra lateral da `HomePage`.
- **Feedback rico, voz e teclado em `PracticePage`:**
  - `Feedback` passa a exibir, além do acerto/erro, áudio e `card.front` + `card.translation`:
    - `street_equivalent` (rotulado com `t.onTheStreet`) quando existir;
    - `card.cultural_note` quando existir;
    - `CardTags` da ficha;
    - link *"Ver na história"* (`/historia/${scene.episode.id}?passo=${scene.step.id}` — mesmo formato usado em `Session.tsx`) quando a ficha aparecer em episódio já desbloqueado!
  - Se `voice.auto` estiver ligado e o exercício recém-respondido **não** tiver acabado de tocar a voz da ficha na pergunta (isto é, `exercise.kind !== 'listen' && exercise.kind !== 'ear' && exercise.kind !== 'slang'`), tocar `hear(card)` automaticamente ao revelar o feedback.
  - Teclado em `PracticePage`: teclas `1`, `2`, `3`, `4` selecionam a respectiva alternativa visível quando a pergunta é de múltipla escolha (`gap`, `reply`, `tone`, `slang`, `ear`) e ainda não foi respondida (ignorando quando o foco está num `input`).

## Decisões técnicas tomadas como proposta (para conferência)

1. **Sem mexer no backend para `/treinar/rua`:** buscar os baralhos já concluídos (`lessonOver`) no cliente mantém o contrato de não apresentar na prática livre fichas de aulas ainda bloqueadas na trilha, e evita deploy/migração de API.
2. **Priorizar pares de mesmo significado no `tone`:** quando o baralho tiver a versão neutra e a de rua da mesma frase (como `Kako si?` e `Kak si?`), usá-las na mesma questão deixa o contraste de registro muito mais interessante; quando não houver par idêntico, usar outras frases de registro diferente do mesmo baralho.
3. **Botão "Ouvir devagar" em `ear`:** usa `Math.min(voice.rate, 0.75)` no `speaker.read(card, slowRate)`, aproveitando o suporte de `rate` que `useSpeaker` já possui sem gravar arquivos extras.
4. **Preservar compatibilidade com testes existentes:** quando `about` não existe em `decks.data` (cenário de testes isolados que só mockam `/api/decks/d1/cards`), `alreadyDone` assume `false` para manter o modo aula padrão.

## O que fica com quem implementar

- Ajustes finos de cores/opacidade do `.hero` e `.cityStrip` por cidade e no modo escuro para garantir contraste impecável em todas as 6 cidades (`zagreb`, `rio`, `buenos-aires`, `torino`, `london`, `kyoto`).
- Redação natural das novas chaves de tradução nos 6 idiomas (`pt.ts`, `hr.ts`, `es.ts`, `it.ts`, `en.ts`, `ja.ts`), mantendo o inglês britânico em `en.ts` e o tom informal do projeto.
- Cobertura de testes unitários em `exercises.test.ts` (para `reply`, `tone`, `slang`, `ear` e `dialoguesOf`) e testes de integração em `App.test.tsx` (para treino rápido pós-aula, `/treinar/rua`, feedback rico e atalhos).
