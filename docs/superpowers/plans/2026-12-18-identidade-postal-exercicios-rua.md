# Identidade Postal/HQ, exercícios de rua e dinâmica de treino: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aplicar a identidade visual Postal/HQ por cidade, adicionar 4 novos estilos de exercício baseados em contexto de rua/episódios (`reply`, `tone`, `slang`, `ear`) e melhorar o funcionamento do `/treinar` (treino rápido pós-aula, `/treinar/rua`, feedback rico com voz e atalhos).

**Architecture:** Solução 100% frontend em React 18 + TypeScript + CSS Modules sobre os dados já existentes em `Card` e nos episódios de `features/story`. `story.ts` extrai pares consecutivos de diálogo (`dialoguesOf`), `exercises.ts` gera os 4 novos tipos sem quebrar a rotação dos 8 atuais, `PracticePage.tsx` coordena aula completa vs. treino rápido e `/treinar/rua` usando TanStack Query, e os CSS Modules aplicam as cores/estampas de cada cidade com borda nanquim e sombra dura estilo HQ.

**Tech Stack:** React 18, TypeScript, Vite, TanStack Query, React Router, CSS Modules, Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-18-identidade-postal-exercicios-rua-design.md`

## Global Constraints

- Nada de commit, push ou merge sem instrução explícita do usuário (`CLAUDE.md`). Ao final de cada tarefa a verificação é `npm run check && npm test`, e ao final do plano mostrar em `http://localhost:5174` e aguardar.
- Nenhuma alteração no backend Go, SQL, `sqlc`, `backend/db/content/*.txt` ou gravações em `tools/voice`.
- Todo texto visível precisa estar tipado em `frontend/src/i18n/pt.ts` (`Texts`) e traduzido em `hr.ts`, `es.ts`, `it.ts`, `en.ts` (inglês britânico) e `ja.ts`.
- Código e comentários em inglês simples; textos visíveis em cada idioma do `i18n`.
- Preservar integralmente as mudanças locais já presentes na árvore (`effects.ts`, `effects.test.ts`, `PracticePage.tsx`, `SettingsPage.tsx`, `i18n/*.ts`, `App.test.tsx`, `CLAUDE.md`, `.gitignore`).
- Respeitar `:root[data-theme='dark']`, `@media (prefers-color-scheme: dark)` e `@media (prefers-reduced-motion: reduce)`.
- Não transformar `/treinar` em tela de chat com avatares/balões de conversa; seguir o visual gráfico **Postal / HQ de Rua da Cidade**.

## Review Focus

1. **Baralho neutro ou curto (1–3 fichas, ou 8 fichas `neutro` sem gíria nem história):** `buildPractice` nunca gera questão de 3 alternativas quando faltam 2 distratores distintos, e uma rodada de 8 fichas neutras continua contendo `match`, `write`, `drag` e `order` com `>= 6` tipos distintos. *(Coberto na Task 1.)*
2. **Fala de episódio contendo várias fichas do baralho ou `profanity: true` em `reply`:** se a réplica do episódio diz `"Bok! Dobro sam, a ti?"`, nenhuma outra ficha dita em `curr` ou `prev` (como `"Bok"` ou `"A ti?"`) pode entrar como distrator errado para `"Dobro sam"`; e passos com `profanity: true` ficam de fora quando `showProfanity` é `false`. *(Coberto na Task 1.)*
3. **Vazamento de resposta em `slang` e `tone`:** em `slang`, a `card.translation` literal nunca entra como distrator e as 3 opções são únicas; em `tone`, `CardTags` da ficha não é renderizado antes da resposta (para não revelar o registro pedido). *(Coberto nas Tasks 1 e 3.)*
4. **Baralho oficial com aula concluída vs. aula pendente / teste isolado:** quando `about` existe em `decks.data` e `lessonOver(about)` é `true`, `/treinar/:id` roda treino rápido (`size: 8`, sem `StoryFirst` e sem `POST /api/decks/:id/lesson`) com botão para refazer a aula completa; quando `!lessonOver(about)` ou `about === undefined` (testes isolados), roda aula completa (`size: Infinity`). *(Coberto na Task 3.)*
5. **`/treinar/rua` sem aulas concluídas e atalhos `1`–`4` durante digitação:** `/treinar/rua` ignora baralhos oficiais com `!lessonOver(deck)`, exibe mensagem vazia amigável se não houver fichas `rua` liberadas, e pressionar `1`–`4` dentro de um `<input>` (`write`, `fill`, `listen`) apenas digita o caractere sem disparar escolha. *(Coberto na Task 3.)*

---

### Task 1: Extração de diálogos e motor dos 4 novos exercícios

**Files:**
- Modify: `frontend/src/features/story/story.ts`
- Modify: `frontend/src/features/practice/exercises.ts`
- Test: `frontend/src/features/practice/exercises.test.ts`

**Interfaces:**
- Produces in `frontend/src/features/story/story.ts`:
  ```ts
  export interface DialoguePair {
    prompt: string
    promptTranslation: string
    reply: string
  }
  export function dialoguesOf(
    episodes: Episode[],
    course: string,
    targetLanguage: string,
    baseLanguage: string,
    profanity?: boolean,
  ): DialoguePair[]
  ```
- Produces in `frontend/src/features/practice/exercises.ts`:
  ```ts
  export type Exercise =
    | { kind: 'listen'; card: Card }
    | { kind: 'order'; card: Card; words: string[] }
    | { kind: 'gap'; card: Card; before: string; after: string; answer: string; options: string[] }
    | { kind: 'match'; cards: Card[]; translations: string[] }
    | { kind: 'speak'; card: Card }
    | { kind: 'write'; card: Card }
    | { kind: 'drag'; card: Card; words: string[]; slots: Slot[]; bank: string[] }
    | { kind: 'fill'; card: Card; before: string; after: string; answer: string }
    | { kind: 'reply'; card: Card; line: string; lineTranslation: string; options: string[]; answer: string }
    | { kind: 'tone'; card: Card; register: 'rua' | 'formal'; meaning: string; options: string[]; answer: string }
    | { kind: 'slang'; card: Card; options: string[]; answer: string }
    | { kind: 'ear'; card: Card; options: string[]; answer: string }
  ```
  e `buildPractice(all: Card[], options?: { size?: number; canSpeak?: boolean; dialogues?: DialoguePair[]; random?: () => number }): Exercise[]`.

- [ ] **Step 1: Escrever os testes falhando em `frontend/src/features/practice/exercises.test.ts`**

Adicionar testes cobrindo:
1. `dialoguesOf` extrai apenas pares consecutivos `line` → `line` de falantes diferentes com texto em `targetLanguage` e `baseLanguage` (excluindo `spoken === baseLanguage` e excluindo `profanity: true` quando `profanity` é `false`).
2. `reply`: casa `says(pair.reply, card.front)` && `!says(pair.prompt, card.front)`, gera 3 opções únicas contendo `card.front`, e exclui qualquer ficha cuja `front` também apareça em `pair.reply` ou `pair.prompt` (caso `"Bok! Dobro sam, a ti?"` com fichas `"Bok"`, `"Dobro sam"`, `"A ti?"`).
3. `tone`: só gera para `card.register === 'rua' || card.register === 'formal'` quando há >= 2 fichas de outro registro; prioriza distrator com mesma `translation` e registro diferente (`Kako si?` neutro vs. `Kak si?` rua).
4. `slang`: só gera quando `card.street_equivalent` existe e difere de `card.translation` (`compare(...) === 'wrong'`); `options` tem 3 itens únicos, inclui `card.street_equivalent` e nunca inclui `card.translation`.
5. `ear`: gera 3 significados distintos (`street_equivalent || translation`) para fichas com `<= 10` palavras, e retorna `undefined` quando o baralho tem menos de 3 significados distintos.
6. Manter todos os testes atuais verdes (incluindo o baralho neutro de 8 fichas contendo `match`, `write`, `drag`, `order` e `kinds.size >= 6`).

- [ ] **Step 2: Rodar os testes unitários para confirmar a falha**

Run: `cd frontend; npx vitest run src/features/practice/exercises.test.ts`
Expected: FAIL (`dialoguesOf` não exportada / novos `kind`s ausentes).

- [ ] **Step 3: Implementar `dialoguesOf` em `story.ts` e os 4 novos geradores em `exercises.ts`**

Em `story.ts`, percorrer `stepsFor(episode, course, profanity)` para cada episódio em `episodes` e coletar pares adjacentes `(steps[i - 1], steps[i])` onde ambos são `type === 'line'`, `prev.speaker !== curr.speaker`, `prev.spoken !== baseLanguage`, `curr.spoken !== baseLanguage`, e `inLanguage(..., targetLanguage)` / `inLanguage(..., baseLanguage)` não são vazios.

Em `exercises.ts`:
- Posicionar a rotação `kinds` para tentar os tipos contextuais quando aplicáveis sem deslocar `write`, `drag`, `order` nos baralhos neutros (ex.: `['reply', 'slang', 'tone', 'write', 'drag', 'order', 'ear', 'listen', 'fill', 'gap']`, mais `'speak'` quando `canSpeak`). Quando um `kind` não se aplica à ficha (ex.: ficha neutra sem `street_equivalent` e sem `dialogues`), `make` retorna `undefined` e o laço tenta o próximo `kind`, avançando `turn` normalmente a partir do escolhido.
  *Cuidado na rotação:* em um baralho neutro sem `dialogues`, se `turn` começa em `0` (`reply`), o laço salta `0, 1, 2` e cai em `3` (`write`), depois `turn` vira `4` (`drag`), `5` (`order`), `6` (`ear`), `7` (`listen`), `8` (`fill`), `9` (`gap`) — garantindo `write`, `drag`, `order`, `ear`, `listen`, `fill`, `gap` (7 tipos distintos + `match` = 8!) no baralho neutro de teste!

- [ ] **Step 4: Rodar os testes de `practice` e `story`**

Run: `cd frontend; npx vitest run src/features/practice/exercises.test.ts src/features/story/story.test.ts`
Expected: PASS em todos os testes.

---

### Task 2: Chaves de tradução (`i18n`) nos 6 idiomas

**Files:**
- Modify: `frontend/src/i18n/pt.ts`
- Modify: `frontend/src/i18n/hr.ts`
- Modify: `frontend/src/i18n/es.ts`
- Modify: `frontend/src/i18n/it.ts`
- Modify: `frontend/src/i18n/en.ts`
- Modify: `frontend/src/i18n/ja.ts`

**Interfaces:**
- Produces in `Texts['practice']`:
  - `kinds` estendido com:
    - `reply`: `'Responda na cena'`
    - `tone`: `'Escolha o tom certo'`
    - `slang`: `'Na rua quer dizer…'`
    - `ear`: `'Só no ouvido'`
  - `saidToYou`: `'Te disseram:'`
  - `howToReply`: `'Qual resposta encaixa agora?'`
  - `toneStreet`: `'Entre amigos · Tom de rua'`
  - `toneFormal`: `'Com desconhecidos · Tom formal'`
  - `tonePrompt`: `(meaning: string) => string` (ex.: `` `Como você diz “${meaning}” nesse tom?` ``)
  - `slangPrompt`: `'O que essa expressão passa na rua?'`
  - `literal`: `'Ao pé da letra'`
  - `earPrompt`: `'Ouça a fala e escolha o que ela quer dizer:'`
  - `hearNormal`: `'Ouvir'`
  - `hearSlow`: `'Devagar'`
  - `redoLesson`: `'Refazer a aula completa'`
  - `quickPractice`: `'Treino rápido'`
- Produces in `Texts['progress']`:
  - `street`: `'Só na rua'`
  - `streetHelp`: `'Treine só as gírias e expressões de rua dos baralhos que você já abriu.'`
  - `noStreet`: `'Conclua uma aula com expressões de rua para liberar este treino.'`

- [ ] **Step 1: Adicionar as chaves em `pt.ts` e equivalentes naturais em `hr.ts`, `es.ts`, `it.ts`, `en.ts` (`en-GB`) e `ja.ts`**

Manter o tom coloquial e conciso de cada arquivo existente (em `en.ts`, ortografia e vocabulário britânicos, ex.: `'Practise'`).

- [ ] **Step 2: Validar tipagem completa com `npm run check`**

Run: `cd frontend; npm run check`
Expected: PASS (`tsc --noEmit` confirma que os 6 idiomas batem exatamente com `Texts` e que `PracticePage.tsx` aponta apenas os 4 `case`s ainda faltantes — ou adicionar stubs mínimos/fazer junto à Task 3 caso `noImplicitReturns` / switch exaustivo acuse em `PracticePage.tsx`; se acusar, prosseguir direto para concluir o switch na Task 3 e revalidar `npm run check`).

---

### Task 3: Novos exercícios, treino rápido pós-aula, `/treinar/rua`, feedback rico e atalhos na interface

**Files:**
- Modify: `frontend/src/pages/PracticePage.tsx`
- Modify: `frontend/src/pages/HomePage.tsx`
- Modify: `frontend/src/pages/ProgressPage.tsx`
- Test: `frontend/src/App.test.tsx`

**Interfaces:**
- Consumes: `DialoguePair`, `dialoguesOf` (`story.ts`), novos tipos `Exercise` e `buildPractice(..., { dialogues })` (`exercises.ts`), novas chaves de `Texts` (`i18n/*`), `lessonOver` (`features/path/next.ts`), `sceneOf` / `isLocked` (`story.ts`), `CardTags` (`components/CardTags.tsx`).

- [ ] **Step 1: Escrever os testes de integração falhando em `frontend/src/App.test.tsx`**

Adicionar testes em `describe('practice', ...)` cobrindo:
1. **Baralho oficial com `lesson_done: true`:** abrir `/treinar/d1` com 10 fichas roda **treino rápido** de no máximo 8 perguntas (sem `StoryFirst`, sem `POST /api/decks/d1/lesson`, título final `'Treino concluído!'`) e exibe o botão `'Refazer a aula completa'`, que ao ser clicado reinicia em modo aula completa (`'Aula: ...'`, todas as fichas).
2. **`/treinar/rua`:**
   - Quando nenhum baralho oficial tem `lesson_done: true` (e não há fichas próprias `rua`), mostra `t.progress.noStreet`.
   - Quando há um baralho com `lesson_done: true` e outro com `lesson_done: false`, busca apenas o liberado e monta exercícios somente com fichas `register === 'rua'`.
3. **Novos exercícios, feedback rico e atalhos:**
   - Renderiza e responde questões dos novos tipos (incluindo `tone` sem exibir `CardTags` antes da resposta, e exibindo `street_equivalent`, `cultural_note` e `CardTags` no `Feedback` após responder).
   - Tecla `'1'` seleciona a 1ª opção num exercício de alternativas, mas digitar `'1'` num `<input>` de `'Escreva a frase'` apenas preenche o campo sem submeter.

- [ ] **Step 2: Rodar os testes de integração para confirmar a falha**

Run: `cd frontend; npx vitest run src/App.test.tsx -t "practice"`
Expected: FAIL nos novos cenários.

- [ ] **Step 3: Atualizar `PracticePage.tsx`, `HomePage.tsx` e `ProgressPage.tsx`**

Em `PracticePage.tsx`:
- Suportar `isMistakes = id === 'erros'` e `isStreet = id === 'rua'` (`isSpecial = isMistakes || isStreet`).
- Para `isStreet`, habilitar `decks` query, filtrar baralhos elegíveis (`d.official === false || (lessonOver(d) && !letterDecks.includes(d.situation))`), carregar suas fichas com `Promise.all(eligible.map((d) => fetchDeckCards(d.id)))` na query `['account', 'street', code, eligibleIds]` e filtrar `c.register === 'rua'`. Quando vazio, exibir `t.progress.noStreet`.
- Diferenciar aula completa vs. treino rápido:
  - Estado `[fullLesson, setFullLesson] = useState(false)` (resetado se `id` mudar).
  - Para baralho oficial (`!isSpecial && deck.data?.official === true`), aguardar `!decks.isPending` antes de exibir/gerar a rodada; calcular `alreadyDone = about ? lessonOver(about) : false` e `lesson = !isSpecial && deck.data?.official === true && (!alreadyDone || fullLesson)`.
  - Quando `!isSpecial && deck.data?.official === true && alreadyDone && !fullLesson`, mostrar botão discreto `t.practice.redoLesson` para ativar `fullLesson = true` e reiniciar a rodada.
- Extrair `dialogues`:
  - Se `season && course`, usar episódios relevantes (para um baralho único: episódio com `e.situation === about?.situation`, se existir; para `isSpecial`: episódios desbloqueados `!isLocked(season, code, e, story.progress, decks.data)`) e passar `dialoguesOf(episodes, code, course.target_language, course.base_language, showProfanity)` para `buildPractice`.
- Implementar componentes `Reply`, `Tone`, `Slang`, `Ear`:
  - Todos renderizam lista `<ul className={styles.options}>` com botões numerados visualmente (`1`, `2`, `3`), `data-result` e `onSettle({ right: option === exercise.answer })`.
  - `Slang`: toca `hear(card)` ao montar se `voice.auto`; botão `SpeakButton`.
  - `Ear`: toca `hear(card)` ao montar; botão normal (`hear(card)`) + botão devagar (`speaker.read(card, Math.min(voice.rate, 0.75))`); fallback textual `card.pronunciation || card.front` se `speaker.last?.card.id === card.id && speaker.last?.outcome.by === 'nobody'`.
- Contexto de rua no enunciado (`PromptContext`): nos exercícios `write`, `drag`, `fill`, `order`, `gap`, `speak`, exibir `CardTags` no topo da questão e, se `card.street_equivalent` diferir de `card.translation`, destacar `card.street_equivalent` (com selo `t.onTheStreet`) acima da tradução literal. Em `tone`, **não** renderizar `CardTags` antes de `outcome`.
- `Feedback`: exibir `street_equivalent` (quando existir), `literal` (`card.translation` rotulado quando `exercise.kind === 'slang'` ou junto da gíria), `card.cultural_note`, `CardTags` e link `t.story.seeInStory` (`/historia/${scene.episode.id}?passo=${scene.step.id}`) quando `sceneOf` encontrar cena aberta; se `voice.auto` estiver ligado e `exercise.kind` não for `'listen' | 'ear' | 'slang'`, tocar `hear(card)` ao abrir o feedback.
- Atalhos de teclado `1`–`4` para clicar nas opções de múltipla escolha quando `!outcome` e o foco não estiver em `input, textarea, select`.

Em `ProgressPage.tsx` e `HomePage.tsx`:
- Adicionar card/seção **Só na rua** (`t.progress.street` + `t.progress.streetHelp` + link para `/treinar/rua`) em `ProgressPage.tsx` (logo ao lado/abaixo de *Meus erros*) e na `aside.side` de `HomePage.tsx`.

- [ ] **Step 4: Rodar `npm run check` e `npm test`**

Run: `cd frontend; npm run check; if ($LASTEXITCODE -eq 0) { npm test }`
Expected: PASS em toda a suíte.

---

### Task 4: Identidade visual "Postal / HQ de Rua da Cidade"

**Files:**
- Modify: `frontend/src/styles/global.css`
- Modify: `frontend/src/components/Button.module.css`
- Modify: `frontend/src/components/CardTags.module.css`
- Modify: `frontend/src/pages/HomePage.tsx`
- Modify: `frontend/src/pages/HomePage.module.css`
- Modify: `frontend/src/pages/PracticePage.module.css`
- Modify: `frontend/src/pages/DeckPage.module.css`
- Modify: `frontend/src/pages/ProgressPage.module.css`
- Modify: `frontend/src/pages/CulturePage.module.css`

**Interfaces:**
- Produces CSS custom properties in `global.css`:
  - `--shadow-hq: 4px 4px 0 var(--outline)`
  - `--shadow-city: 6px 6px 0 var(--city)`
  - `--shadow-tile: 2px 2px 0 var(--outline)`
  - `--hero-bg` e `--hero-accent` derivados de `--city-bg` / `--city` com contraste legível para `--ink` tanto no tema claro quanto nos dois blocos escuros (`:root[data-theme='dark']` e `@media (prefers-color-scheme: dark)`), além de remover as duas linhas duplicadas (`179-180`) de `global.css`.

- [ ] **Step 1: Atualizar `global.css`, `Button.module.css` e `CardTags.module.css`**

- Em `Button.module.css`: borda `2px solid var(--outline)` em `.primary` e `.quiet`, `box-shadow: 3px 3px 0 var(--outline)`, deslocamento tátil `:active:not(:disabled)` (`transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--outline)`), desativado sob `@media (prefers-reduced-motion: reduce)`.
- Em `CardTags.module.css`: visual de carimbo/selo de rua (`text-transform: uppercase`, `font-size: 0.75rem`, `font-weight: 800`, `letter-spacing: 0.04em`, `border: 1.5px solid currentColor`, `border-radius: 999px`).

- [ ] **Step 2: Atualizar `HomePage` e `PracticePage` para o visual Postal/HQ por cidade**

- Em `HomePage.tsx` + `HomePage.module.css`:
  - `.hero` passa a vestir a cidade atual (`background: var(--city-bg)`, foto com blend suave, destaque com `--city` e faixa inferior `.cityStrip` usando `--city-pattern` colorida com `--city`, mantendo texto `--ink` com contraste forte tanto no claro quanto no escuro).
  - Seções de `.side > section` ganham `border: 2px solid var(--outline)`, `border-radius: 18px`, `background: var(--surface)` e `box-shadow: var(--shadow-hq)`.
- Em `PracticePage.module.css`:
  - `.exercise` e `.done` ganham `box-shadow: var(--shadow-city)`, `overflow: hidden` e faixa superior com `--city-pattern` / `--city`.
  - Barra `progress` com `height: 10px`, `border: 2px solid var(--outline)`, `border-radius: 999px` e preenchimento `var(--city)`.
  - `.tile` e `.options button` / `.match button` com `border: 2px solid var(--outline)` e `box-shadow: var(--shadow-tile)` + feedback tátil e badge numérico discreto para os atalhos `1`–`3`.
  - Estilo dedicado para o destaque de gíria no enunciado (`.streetPrompt` / `.literalPrompt`), bloco de fala em cena (`.sceneLine`), botões de escuta rápida (`.earControls`) e notas/links do `.feedback`.

- [ ] **Step 3: Alinhar cartões de `DeckPage.module.css`, `ProgressPage.module.css` e `CulturePage.module.css`**

Aplicar `border: 2px solid var(--outline)` e `box-shadow: var(--shadow-hq)` nos cartões principais dessas três páginas para manter unidade visual com a Home, o `FlashCard` e o `/treinar`.

- [ ] **Step 4: Rodar checagem completa e testes**

Run: `cd frontend; npm run check; if ($LASTEXITCODE -eq 0) { npm test }`
Expected: PASS com 0 erros de TypeScript e todos os testes verdes.

- [ ] **Step 5: Conferir ao vivo em `http://localhost:5174` e mostrar ao usuário**

Subir o frontend (e backend se necessário) localmente, verificar `HomePage`, `/treinar/:deck`, `/treinar/rua`, `/progresso` e `/cultura` em diferentes cidades (`pt-hr`, `pt-es`, `pt-ja`, `hr-pt`) no claro e no escuro, e aguardar aprovação do usuário antes de qualquer commit.
