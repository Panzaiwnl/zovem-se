# Aulas para iniciantes: plano

> **Para agentes:** usar superpowers:executing-plans, tarefa por tarefa.

**Objetivo:** dividir as aulas em partes de até 6 frases, cada frase apresentada antes de ser cobrada.

**Arquitetura:** `lesson.ts` (puro) ordena, divide e monta cada parte com as peças de `exercises.ts`. `learned.ts` guarda no aparelho as fichas aprendidas. `PracticePage` percorre as partes e só na última chama o servidor.

**Tecnologias:** React, TypeScript, Vitest. Sem dependência nova.

**Desenho:** `docs/superpowers/specs/2026-12-19-aulas-para-iniciantes-design.md`

## Restrições

- Nenhum commit, push ou mudança no backend. Cada tarefa termina com `npm run check` e `npm test` passando.
- Partes de até 6 fichas, menos nos pontos difíceis, que ficam em uma só.
- Textos novos nos seis arquivos de `i18n`.

## Atenção na revisão

1. `localStorage` corrompido ou cheio: a aula funciona assim mesmo.
2. Baralho com 1 ou 2 fichas: sem opções erradas suficientes, cai em escrever.
3. Todas as fichas aprendidas, mas o servidor falhou: volta à última parte.
4. Duas fichas com a mesma tradução: nunca são opção uma da outra, e qualquer uma vale ao escrever.
5. Ficha nova no baralho no meio da aula: aparece numa parte ainda não feita.

### Tarefa 1: montar as partes

**Arquivos:** criar `features/practice/lesson.ts` e `lesson.test.ts`; alterar `exercises.ts` (exportar `make`, `choosing`, `inflecting`, `shuffle`; tipos `meet` e `pick`).

**Produz:**
- `lessonOrder(cards: Card[], vocabulary: string[], said: string[]): Card[]`
- `partsOf(cards: Card[], drills): Card[][]`
- `currentPart(parts: Card[][], learned: string[]): number`
- `buildPart(options: { part; earlier; deck; known?; canSpeak?; dialogues?; drills?; random? }): Exercise[]`
- `sameMeaning(card: Card, cards: Card[]): Card[]`

- [x] Testes, com as fichas reais dos 11 cursos: partes cobrem tudo uma vez e têm no máximo 6; 33 → 6 partes, 21 → 4, 12 → 2; conhecer vem antes de qualquer pergunta; cada frase passa por conhecer, reconhecer, montar e lembrar; opções nunca têm a mesma tradução; `known` só tem perguntas de lembrar; a parte 2 revê até 3 frases da 1; baralho de 1 ficha funciona.
- [x] Ver falhar, implementar, ver passar.

### Tarefa 2: guardar o que foi aprendido

**Arquivos:** criar `features/practice/learned.ts` e `learned.test.ts`.

**Produz:** `learnedIn(user, deck): string[]`, `learn(user, deck, ids)`, `forgetLesson(user, deck)`; chave `zovemse.lesson.<user>`.

- [x] Testes: junta sem repetir; contas separadas; JSON corrompido vira vazio; falha ao gravar não derruba.
- [x] Ver falhar, implementar, ver passar.

### Tarefa 3: a tela

**Arquivos:** alterar `PracticePage.tsx`, `PracticePage.module.css`, `Vocabulary.tsx` (título opcional), `i18n/*.ts`, `croatia-01.ts` ("Zovem se Pedro" no vocabulário), `App.test.tsx`.

- [x] Testes em `App.test.tsx`: a aula começa apresentando; "Já conheço estas frases" leva a escrever; com 7 fichas, terminar a parte 1 não chama `/lesson` e "Próxima parte" abre a 2; ao reabrir, continua na 2; a última parte chama `/lesson`; escrever "Kako si?" vale quando a ficha é "Kak si?"; letras têm botão de ouvir o exemplo.
- [x] Ver falhar, implementar, adaptar os testes antigos da aula, ver passar.

### Tarefa 4: conferir e documentar

- [x] Atualizar `CLAUDE.md` (Exercícios e Aulas).
- [x] Rodar a aula no navegador, claro e escuro, celular e computador.
- [ ] Deixar em localhost:5174 e pedir o teste do usuário.

### Etapa 2: voz na história

Só depois do teste da etapa 1. Terá o seu próprio plano.
