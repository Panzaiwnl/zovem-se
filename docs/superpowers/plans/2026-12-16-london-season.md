# Temporada de Londres completa: plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIO: use superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans para executar este plano tarefa por tarefa. Os passos usam caixas (`- [ ]`) para acompanhar o andamento.

**Objetivo:** 18 episódios de Londres para o `pt-en`, um por baralho, na ordem do caminho, com o Julian e o Archie.

**Arquitetura:** é conteúdo em TypeScript, em `frontend/src/features/story/content`, escrito com ajudantes curtos iguais aos de Buenos Aires. O teste de `story.test.ts` (lista `complete`) confere a ordem, a numeração, as frentes das fichas e os palavrões. Não muda nada no backend.

**Tecnologias:** React 18 + TypeScript, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-16-london-season-design.md`

## Regras gerais

- Nada de commit ou push sem o usuário mandar (CLAUDE.md). Os passos de "commit" deste plano viram "mostrar em http://localhost:5174 e esperar".
- Os `id` `london-01`, `london-02` e `london-03`, e os `id` dos passos deles, não mudam.
- Episódios novos: `id` `london-<situação do arquivo de fichas>`. Exemplo: `london-basicos`.
- Nenhuma despedida, e nenhum romance entre o Julian e o Archie.
- Palavrão de nível 2 ou 3 só em passo com `profanity: true`.
- Frases da história contêm a frente da ficha palavra por palavra (`says`), e cada pergunta só pratica fichas já ditas antes ou nela mesma.
- Textos para a pessoa em `pt-BR`. As falas em inglês ficam em `en-GB`. Comentários de código em inglês.
- Cada episódio novo leva o comentário `/** A draft: a native speaker still has to review the English. */`.

## O que revisar com atenção

1. **Contrações e apóstrofos:** "Where's the loo?" ou "I'm starving" precisam aparecer exatamente assim na fala. Testar `says` com apóstrofo reto (`'`) e não com o curvo (`’`).
2. **Frentes com barra ou vírgula:** "He / She" e "Today, tomorrow, yesterday" têm que ser ditas inteiras numa fala.
3. **Episódio de sons:** o baralho `alfabeto` é conferido pela coluna de texto para a voz, não pela frente ("T no meio").
4. **Renumeração:** os 3 episódios antigos mudam de `number` sem mudar o `id`. O progresso salvo continua valendo.
5. **Imagem renomeada:** depois de trocar `london-despedida.webp` por `london-tamisa.webp`, não pode sobrar nenhum `import` do nome antigo (o `tsc` acusa).

---

### Task 1: Ajudantes, imagem renomeada e o teste em vermelho

**Arquivos:**
- Criar: `frontend/src/features/story/content/london-steps.ts`
- Renomear: `frontend/src/assets/scenes/london-despedida.webp` para `london-tamisa.webp`
- Modificar: `frontend/src/features/study/postcards.ts` (import da imagem renomeada)
- Modificar: `frontend/src/features/story/story.test.ts:36`

**Interfaces:**
- Produz: `tell(id, pt, more?)`, `note(id, pt, more?)`, `say(id, speaker: 'julian' | 'archie', en, pt, more?)` e `ask(id, { speaker, said: [en, pt], prompt, answerIn, options: Answer[], cards, ...more })`, com `Answer = [en, pt, why?]`. Mesma forma dos de `buenos-aires-steps.ts`, trocando `es-AR` por `en-GB` e `pt-es` por `pt-en`.

- [ ] **Passo 1:** em `story.test.ts`, trocar a linha 36 por `const complete = ['pt-hr', 'pt-es', 'pt-en', 'pt-ja', 'hr-ja', 'ja-pt']`.
- [ ] **Passo 2:** rodar `cd frontend && npx vitest run src/features/story`. Esperado: FALHA nos testes do `pt-en` (faltam episódios e números).
- [ ] **Passo 3:** criar `london-steps.ts` com as interfaces acima, renomear a imagem e ajustar o import em `postcards.ts`.
- [ ] **Passo 4:** rodar `npm run check`. Esperado: sem erros.

### Task 2: Episódios 1 a 6

**Arquivos:**
- Criar: `london-sons.ts` (1, `alfabeto`), `london-basicos.ts` (3, imagem `london-cha`), `london-girias.ts` (4, `london-chuva`) e `london-comida.ts` (6, `london-borough`)
- Modificar: `london-01.ts` (passa a ser o 2: narrações sem repetir a chegada, mais frentes de Cumprimentos) e `london-03.ts` (passa a ser o 5: mais frentes de No pub)
- Modificar: `london.ts` (lista em ordem)

**Interfaces:**
- Consome: os ajudantes da Tarefa 1.
- Produz: os episódios exportados e listados em `london.ts`, na ordem do caminho.

- [ ] **Passo 1:** escrever os episódios conforme a tabela da spec: 3 a 5 perguntas cada, resposta errada com explicação e `vocabulary` com as frentes ditas.
- [ ] **Passo 2:** rodar `npx vitest run src/features/story -t "london"`. Esperado: os testes "is complete" dos episódios 1 a 6 passam. O de numeração continua falhando até a Tarefa 4.

### Task 3: Episódios 7 a 11

**Arquivos:**
- Criar: `london-whatsapp.ts` (7), `london-futebol.ts` (8, `london-futebol`), `london-balada.ts` (9), `london-paquera.ts` (10) e `london-xingamentos.ts` (11, com `profanity: true` nos passos de nível 2 e 3)
- Modificar: `london.ts`

- [ ] **Passo 1:** escrever os episódios. Na paquera, o Archie paquera outra pessoa e o Julian só ajuda. No futebol, sem nome de clube real.
- [ ] **Passo 2:** rodar `npx vitest run src/features/story -t "london"`. Esperado: os episódios 7 a 11 passam, inclusive o teste de palavrões.

### Task 4: Episódios 12 a 18 e a temporada fechada

**Arquivos:**
- Modificar: `london-02.ts` (passa a ser o 12)
- Criar: `london-compras.ts` (13, `london-camden`), `london-saude.ts` (14), `london-hospedagem.ts` (15), `london-emergencia.ts` (16), `london-trabalho.ts` (17) e `london-numeros.ts` (18, imagem `london-tamisa`, terminando com o gancho da viagem e sem despedida)
- Modificar: `london.ts` (os 18 em ordem) e `CLAUDE.md` (tabela: `pt-en` "18 episódios (um por baralho)"; a seção de cenas cita as novas)

- [ ] **Passo 1:** escrever os episódios.
- [ ] **Passo 2:** rodar `cd frontend && npm run check && npm test`. Esperado: tudo passa, inclusive "one episode per deck, in path order, numbered 1 to 18" do `pt-en`.
- [ ] **Passo 3:** abrir um episódio novo em http://localhost:5174 (API falsa com `pt-en.txt` e `pt-en`) e conferir as imagens e o fim do episódio 18.
- [ ] **Passo 4:** mostrar ao usuário e esperar a ordem de commit.
