# Aulas para quem começa do zero

Estado: aprovado em 2026-12-19. Etapas 1 e 2 construídas, à espera do teste em localhost.

## Intenção

Verificar se o começo do app ajuda quem não sabe nada da língua e aplicar o que os métodos de ensino recomendam.

Meta (proposta minha, aceita na conversa): depois do alfabeto e das primeiras partes de "Cumprimentos", a pessoa dá conta de uma conversa de um minuto. Ela cumprimenta, diz como está, o nome e de onde é, agradece e se despede, entendendo de ouvido e falando em voz alta.

## O problema hoje

Medido nas 5 primeiras aulas de cada curso:

- "Cumprimentos" de `pt-hr` tem 33 frases numa aula só. Só 14 aparecem nas conversas do episódio.
- Dos 34 exercícios dela, cerca de 14 pedem para escrever. Uns 9 são de frases que não apareceram na conversa.
- Cada frase cai em um exercício, dois no máximo, e só volta na aula se a pessoa errar.
- Fora de Turim, quase nenhuma fala da história pode ser ouvida: o botão só aparece quando a fala é igual a uma ficha.
- A aula do alfabeto lista as letras sem som.
- `es-pt` e `en-pt` não têm história. `it-pt` e `pt-it` só têm a partir do quarto baralho.

## Objetivos

1. Nenhuma frase é cobrada antes de ser apresentada com som e tradução.
2. Poucas frases novas por vez, e várias passagens por cada uma.
3. Escrever e falar de memória vêm por último, mas continuam existindo.
4. As falas dos três primeiros episódios de croata podem ser ouvidas.

## Fora deste trabalho

- Escrever fichas, baralhos ou histórias novas, ou mudar a ordem do caminho.
- Gravar as histórias dos outros cursos: só depois de o croata ser aprovado.
- Dividir hiragana e katakana (46 e 45 letras) em partes. É o próximo passo mais útil para o japonês.
- Mudar a revisão diária ou as suas notas.

O que seria um fracasso: perder o progresso de alguém, obrigar quem já sabe a passar por tudo, ou deixar a aula tão longa que a pessoa desista.

## Caminhos considerados

1. **Mudar só a aula.** Vale para todos os cursos, mas as histórias seguem quase mudas.
2. **Mudar a aula e dar voz às histórias. Escolhido.** Dá mais trabalho, mas ouvir é o que mais falta a um iniciante.
3. **Curso novo para iniciantes.** Controle total da ordem, com muito conteúdo novo sem revisão de nativos e frases repetidas.

## Etapa 1: a aula em partes

### Partes

- Vale para todo baralho oficial de frases com a aula pela frente, nos 11 cursos.
- As fichas são divididas em partes de até 6, de tamanho parecido: 33 fichas dão 6 partes, 21 dão 4, 12 dão 2.
- Ordem: primeiro as de `vocabulary` do episódio, depois as outras que aparecem nas conversas, depois a ordem do baralho.
- "Zovem se Pedro" entra no `vocabulary` do primeiro encontro, logo depois de "Kako se zoveš?", porque a meta inclui dizer o nome. "Kak si?" vai para o fim da lista, como na história: ao lado de "Kako si?", as duas se confundem.
- Fichas escondidas por palavrão não contam.

### O que acontece numa parte

```
Cumprimentos · parte 2 de 6

Conhecer      3 frases: som, texto, pronúncia, tradução e nota. Sem pergunta.
Reconhecer    as mesmas 3: ouvir e escolher o sentido
Conhecer      as outras 3
Reconhecer    as outras 3
Rever         até 3 frases de partes anteriores
Montar        as 6, misturadas: ordenar, arrastar ou escolher a palavra
Lembrar       as 6, misturadas: falar, completar ou escrever
Erros         o que a pessoa errou volta no fim, como hoje
```

- Em "Reconhecer", as opções erradas vêm das frases já apresentadas e nunca têm a mesma tradução da certa. Se faltarem, completam-se com outras do baralho.
- Frase de uma palavra não dá para montar: a pergunta vira "qual destas quer dizer…?", com opções na língua estudada. É o único tipo novo de pergunta, além da tela de apresentação.
- "Responder na cena", "tom" e "gíria" podem ocupar o lugar de "Montar" quando a ficha permite. As opções também só usam frases já apresentadas.
- "Lembrar" alterna falar e escrever onde o navegador reconhece voz. Falar continua podendo ser pulado.
- Quando duas fichas do baralho têm a mesma tradução ("Kako si?" e "Kak si?"), escrever qualquer uma vale como certo.

### Quem já sabe alguma coisa

No começo de cada parte há o botão **"Já conheço estas frases"**. Ele leva direto a "Lembrar". A frase que a pessoa errar volta no fim da parte.

### Entre as partes

- Ao terminar uma parte, a tela mostra as frases aprendidas, com som, e dois botões: "Próxima parte" e "Parar por hoje".
- O aparelho guarda, por conta, quais fichas já foram aprendidas, como já faz com a história. Trocar de aparelho recomeça a aula do baralho, mas não afeta a revisão.
- Guardam-se fichas, não números de parte, para que uma ficha nova no baralho não estrague o progresso.
- Sair no meio de uma parte recomeça só aquela parte.
- Na última parte, o site conclui a aula como hoje (`POST /api/decks/{id}/lesson`), e as fichas entram na revisão. Não há mudança no backend, migração nem SQL.

### O que não muda

- Aula já concluída continua concluída. O treino rápido de 8 perguntas, `/treinar/erros` e `/treinar/rua` ficam como estão.
- "Refazer a aula completa" passa pelas partes novas desde a primeira.
- Pontos difíceis (16 baralhos) mantêm a ordem atual: escolher a forma e depois escrever. Ganham antes a apresentação das frases e ficam em uma parte só, porque têm cerca de 8 fichas.

### Letras

A lista da aula ganha o botão de ouvir ao lado do exemplo de cada letra, nunca ao lado da letra, como já é regra nas fichas.

## Etapa 2: voz na história

Começa depois de a etapa 1 ser vista em localhost.

- Episódios: `croatia-letras`, `croatia-01` e `croatia-basicos`.
- Gravam-se as falas em croata de Kat e Julian e as falas mostradas nas perguntas, com as vozes atuais de `tools/voice` e a mesma conferência pelo reconhecedor.
- Os arquivos ficam no frontend, em `assets/voices/story`, e só são baixados quando tocam. Assim o backend não muda.
- Uma lista gerada dos episódios diz personagem, texto e arquivo de cada fala. Um teste falha se uma fala desses episódios mudar e a gravação não.
- Com a leitura automática ligada, a fala toca ao aparecer. O botão de ouvir e a velocidade lenta seguem as configurações atuais.
- Fala sem gravação continua como hoje.

## Textos e documentação

Textos novos nos seis arquivos de `i18n`. `CLAUDE.md` e `tools/voice/README.md` são atualizados junto.

## Como saber que funcionou

Testes automáticos, em todos os cursos:

- Nenhuma ficha aparece numa pergunta antes de ser apresentada, salvo com "Já conheço estas frases" ou como opção de reserva.
- As partes cobrem todas as fichas uma vez, com no máximo 6 em cada, fora os pontos difíceis.
- Cada frase nova passa por conhecer, reconhecer, montar e lembrar, nessa ordem.
- A aula só é concluída na última parte.
- O progresso de uma conta não aparece em outra.

Teste seu, em localhost: fazer as duas primeiras partes de "Cumprimentos" como se não soubesse nada. Uma pessoa que nunca viu croata seria um teste ainda melhor.

## Decisões minhas, para você conferir

1. Até 6 frases por parte.
2. Progresso das partes guardado no aparelho, não na conta.
3. Fichas só entram na revisão no fim do baralho, como hoje. Fazer entrar a cada parte seria melhor para a memória, mas exige mudar o banco.
4. "Já conheço estas frases" em cada parte.
5. Vozes guardadas no frontend.

Fica para o plano: nomes de arquivos, divisão do código e o visual exato, seguindo as telas atuais.
