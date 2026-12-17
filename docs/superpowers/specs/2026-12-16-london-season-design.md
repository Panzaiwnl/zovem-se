# Temporada de Londres completa (pt-en)

Data: 2026-12-16. Status: aguardando aprovação.

## Por quê

O curso `pt-en` tem 18 baralhos, mas a história de Londres só tem 3 episódios. Com a trava por capítulos (cada episódio só abre depois do anterior), a história precisa acompanhar o caminho inteiro, como já acontece em Zagreb e Buenos Aires. O usuário quer o Archie como protagonista desta temporada e **vai haver mais temporadas**: a de Londres não pode terminar em despedida.

## Objetivos

- 18 episódios, um por baralho, na ordem do caminho, com o Julian e o Archie.
- Cada episódio diz pelo menos 10 frentes do seu baralho (ou todas, se o baralho tiver menos), palavra por palavra, como `story.test.ts` exige.
- O fio da temporada: o Julian chega achando que sabe inglês e descobre que Londres fala outra língua. O humor vem do contraste entre o Archie, educadíssimo e de outro século, e o Julian, de moletom, tentando acompanhar.
- O último episódio deixa um gancho: os dois combinam a próxima viagem.

## Fora do escopo

- Som ao terminar e exercícios novos dentro das histórias (pedido separado, vem depois).
- Novas temporadas de `es-pt` e `en-pt`.
- Gravações novas: as falas da história usam a voz das fichas que já existem.

## O que não pode acontecer

- Despedida, adeus ou sensação de fim da amizade.
- Romance entre o Julian e o Archie. No episódio de paquera, quem paquera é o Archie, com outra pessoa, e o Julian ajuda.
- Perder o progresso de quem já começou: os `id` de `london-01`, `-02` e `-03` e os `id` dos passos deles ficam como estão.
- Palavrão de nível 2 ou 3 fora de passo com `profanity: true`.

## Caminhos considerados

1. **Escolhido: igual a Buenos Aires.** São 18 episódios na ordem do caminho. Os 3 existentes mantêm o `id` e ganham o número da posição. É o maior trabalho de uma vez, mas deixa o curso coerente e coberto pelo teste.
2. Manter os 3 e somar 15 no fim. Descartado: a ordem da história ficaria diferente da do caminho, e a trava prenderia a pessoa em episódios de baralhos que ela ainda não viu.
3. Igual ao 1, em lotes de 5 com revisão entre eles. Mesmo resultado, mais lento. O usuário escolheu o 1.

## Episódios

| Nº | Baralho (`situation`) | Arquivo | Cena (`picture`) | Ideia |
| --- | --- | --- | --- | --- |
| 1 | `alfabeto` (Sons de Londres) | novo `london-sons` | — | O Julian sozinho, de Heathrow até o centro: avisos do metrô, sotaques, o T que some ("wa'er"). É narrado e termina quando ele sai do metrô perto do Big Ben. O Archie ainda não aparece. |
| 2 | `cumprimentos` | `london-01` (era 1) | passeio, final no outono (como hoje) | O encontro no Big Ben. Ajustar as narrações para não repetir a chegada, que agora acontece no episódio 1, e completar as frentes que faltam. |
| 3 | `basicos` | novo `london-basicos` | `london-cha` | Chá da tarde: o Archie ensina "sorry", "please" e as perguntas básicas, servindo o chá. |
| 4 | `girias` | novo `london-girias` | `london-chuva` | O Julian sai sem guarda-chuva ("brolly"). Falar do tempo é o esporte nacional: "Blimey!", "Innit", "Knackered", "Gutted", "Sorted". |
| 5 | `bar` (No pub) | `london-03` (era 3) | `london-pub` | A noite no pub, como hoje, completando as frentes. |
| 6 | `comida` | novo `london-comida` | `london-borough` | Borough Market: fish and chips, pie and mash e "I'm starving". |
| 7 | `whatsapp` | novo `london-whatsapp` | — | As mensagens do Archie, formal até no WhatsApp, e o Julian ensinando a ele "omw", "brb" e "ngl". Inverte os papéis. |
| 8 | `futebol` | novo `london-futebol` | `london-futebol` | O jogo no pub. O Archie torce para um time, e o Julian escolhe o rival só para provocar: "Get in!", "He dived", "Offside". Sem nome de clube real. |
| 9 | `balada` | novo `london-balada` | — | Uma noite fora: pre-drinks, fila, night bus. No dia seguinte: "I'm hanging". |
| 10 | `paquera` | novo `london-paquera` | — | O Archie, tímido, quer chamar alguém para sair, e o Julian dá coragem. Os dois são só amigos. |
| 11 | `xingamentos` | novo `london-xingamentos` | — | Alguém fura a fila e o Archie perde a compostura com toda a educação: "Bloody hell!", "Muppet". Os de nível 2 e 3 vão em passos com `profanity: true`. |
| 12 | `transporte` | `london-02` (era 2) | `london-metro` (já ligada) | O metrô até Camden, como hoje. |
| 13 | `compras` | novo `london-compras` | `london-camden` | Camden: o Julian se apaixona por uma camiseta psicodélica, e o Archie diz "não" sem dizer não ("It's… very you"). |
| 14 | `saude` | novo `london-saude` | — | O Julian torce o pé na escada do Tube: chemist, "I feel a bit poorly", "It hurts here". |
| 15 | `hospedagem` | novo `london-hospedagem` | — | O Julian troca de hostel: check-in, wifi, chuveiro que não funciona. |
| 16 | `emergencia` | novo `london-emergencia` | — | Em Camden, alguém tenta levar o celular do Julian ("Someone's nicked my phone"). O Archie ajuda, e acaba bem. |
| 17 | `trabalho` | novo `london-trabalho` | — | O Julian visita o trabalho do Archie: "What do you do?", "I'll drop you an email". Revela algo do Archie (qual trabalho fica para quem escrever, desde que combine com ele). |
| 18 | `numeros` | novo `london-numeros` | `london-tamisa` | No Tâmisa, ao pôr do sol, os dois fazem as contas de uma viagem juntos: horário do trem, preço, troco. Termina num aperto de mão, "Fechado!", e no gancho da próxima temporada. |

Os novos `id` seguem o padrão de Buenos Aires (`london-<situação>`). Cada `id` de passo é único no episódio e não muda depois de publicado.

## Decisões de implementação

- Ajudantes iguais aos de `buenos-aires-steps.ts` (`tell`, `note`, `say`, `ask`), num novo `london-steps.ts`, com língua `en-GB`, os falantes `julian` e `archie` e as fichas do curso `pt-en`.
- `london.ts` lista os 18 na ordem do caminho e muda o `number` dos 3 existentes.
- `story.test.ts`: acrescentar `pt-en` à lista `complete`.
- Imagens: renomear `london-despedida.webp` para `london-tamisa.webp`, porque a cena não é uma despedida. Ela ainda não foi para o git, então o nome pode mudar.
- `CLAUDE.md`: a tabela passa a dizer `pt-en` "18 episódios (um por baralho)", e a seção de cenas cita as novas.
- No episódio de sons (baralho de letras), as frentes são conferidas pela coluna de texto para a voz, como no `alfabeto` dos outros cursos.
- Todo episódio é rascunho, sem revisão por nativo, e a interface já avisa isso.

## O que fica com quem escrever

- Os diálogos, o humor e as perguntas de cada episódio, seguindo a ideia da tabela e o jeito de Buenos Aires: 3 a 5 perguntas por episódio, com resposta errada explicada.
- O emprego do Archie (episódio 17) e o destino da viagem do gancho (episódio 18), desde que caibam no personagem e não fechem a porta para outras temporadas.

## Cuidados

- As cenas novas mostram o Archie com cachecol xadrez vinho e azul. Ainda não está decidido se isso fica ou se as cenas serão refeitas com o cachecol vinho liso. Os episódios funcionam com qualquer das duas.
- Rodar `npm run check` e `npm test` no fim. Mostrar em http://localhost:5174 antes de qualquer commit.
