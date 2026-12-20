# Fichas oficiais

Um arquivo por curso. O nome diz a direção: `pt-hr` ensina croata a quem fala português; `hr-pt` ensina português do Rio a quem fala croata.

Depois de editar, rode `make migrate`. A ficha é reconhecida pela frente: mudar qualquer outra coluna mantém o progresso de quem já estudou. **Mudar a frente ou apagar a linha apaga a ficha e o progresso dela.**

```
@ código | idioma de quem estuda | idioma ensinado | nome do curso | lugar | ficha de exemplo
# endereço | situação | Nome do baralho
frente | pronúncia | tradução | na rua | etiquetas | nota | texto para a voz
```

- **Pronúncia:** escrita para quem estuda, sem alfabeto fonético, com acento na sílaba forte. No japonês, é o som escrito do jeito de quem estuda ("konnitchiwa"); no treino, a resposta pode ser escrita assim, sem teclado japonês.
- **Japonês:** a frente vai com kanji como se escreve de verdade, e o texto para a voz em kana, para a voz não errar a leitura do kanji.
- **Francês:** antes de `?`, `!`, `:` e `»`, e depois de `«`, vai um espaço que não quebra a linha (U+00A0), não um espaço comum. `story.test.ts` confere.
- **Etiquetas:** registro (`rua`, `neutro` ou `formal`), região e, se for o caso, o nível de palavrão.
- **Região:** `padrao` quando se usa no país todo. Senão `zagreb`, `dalmacia`, `eslavonia`, `buenos-aires`, `rio`, `kyoto` ou `marselha`.
- **Palavrão:** 1 é informal, 2 é palavrão e 3 é ofensivo. Os níveis 2 e 3 ficam escondidos até a pessoa ligar, e precisam de uma nota dizendo quando não usar.
- **Nota:** no máximo duas frases. As últimas colunas podem ficar de fora.

Todas as fichas entram como não revisadas por nativo.

`pt-it` e `it-pt` têm as falas da temporada de Turim, um baralho por episódio. A coluna de situação liga o baralho ao episódio em `frontend/src/features/story/content/torino-maggie.story.json`.
