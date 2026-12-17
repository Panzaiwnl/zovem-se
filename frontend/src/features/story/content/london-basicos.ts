import tea from '../../../assets/scenes/london-cha.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const basics: Episode = {
  id: 'london-basicos',
  number: 3,
  title: { 'pt-BR': 'Chá da tarde com o Archie' },
  place: 'Mayfair',
  // The faces are near the top of this tall drawing.
  picture: { image: tea, from: 8 },
  situation: 'basicos',
  vocabulary: {
    'pt-en': ['I', 'You', 'We', 'Can', 'What?', 'Who?', 'Where?', 'Why?', 'How much?', 'And', 'But', 'Because', 'Innit?'],
  },
  steps: [
    tell(
      'invite',
      'Domingo à tarde. Archie leva Julian para um chá da tarde de verdade, numa casa de chá antiga, com toalhas brancas e bolinhos em três andares.',
    ),
    say('menu', 'archie', 'What would you like? Earl Grey, Assam… or we could share a pot.', 'O que você quer? Earl Grey, Assam… ou a gente pode dividir um bule.', {
      interaction: 'coffee',
    }),
    say('coffee', 'julian', 'I want a coffee.', 'Eu quero um café.'),
    tell('silence', 'A mesa do lado fica em silêncio. Archie pousa a xícara bem devagar no pires.'),
    say(
      'please',
      'archie',
      'Sorry, Julian… here we say: “Can I have a tea, please?” And never a coffee. Not in this room.',
      'Desculpa, Julian… aqui a gente diz: “Pode me trazer um chá, por favor?” E nunca café. Não nesta sala.',
    ),
    note(
      'please-note',
      'Para um inglês, “I want” seco soa mandão. Peça com “Can I have…, please?” e, na dúvida, comece com “sorry”: eles pedem desculpa até quando a culpa é do outro.',
    ),
    ask('how-ask', {
      speaker: 'archie',
      said: ['Try again, Julian.', 'Tenta de novo, Julian.'],
      prompt: 'Como o Julian pede o chá do jeito educado?',
      answerIn: 'target',
      options: [
        ['I want tea. Now.', 'Eu quero chá. Agora.', 'Sem “please” e com “now”, o garçom vai fingir que não ouviu.'],
        ['Can I have a tea, please?', 'Pode me trazer um chá, por favor?'],
        ['Give me tea.', 'Me dá chá.', 'Ordem direta soa grosseira em Londres. Peça com “Can I have…, please?”.'],
      ],
      cards: ['I', 'Can'],
    }),
    tell('scones', 'Chegam os scones, ainda quentes. Julian corta um ao meio e para, com a faca no ar: primeiro a geleia ou o creme?'),
    say('first', 'julian', 'What goes first? The jam or the cream?', 'O que vai primeiro? A geleia ou o creme?'),
    say(
      'depends',
      'archie',
      'Depends who you ask. In Cornwall, jam and then cream. In Devon, cream and then jam. But never say that to my nan.',
      'Depende de quem você pergunta. Na Cornualha, geleia e depois creme. Em Devon, creme e depois geleia. Mas nunca fale isso pra minha avó.',
      { interaction: 'coffee' },
    ),
    note(
      'wh',
      'As perguntas básicas começam quase todas com “wh”: “what?” (o quê?), “who?” (quem?), “where?” (onde?), “when?” (quando?) e “why?” (por quê?). Em “who”, só o “h” soa.',
    ),
    ask('what-depends', {
      speaker: 'archie',
      said: ['Depends who you ask.', 'Depende de quem você pergunta.'],
      prompt: 'O que o Archie disse?',
      answerIn: 'base',
      options: [
        ['Depends when you ask.', 'Depende de quando você pergunta.', '“When” é “quando”. Ele disse “who”: “quem”.'],
        ['Depends where you ask.', 'Depende de onde você pergunta.', '“Where” é “onde”. Ele disse “who”: “quem”.'],
        ['Depends who you ask.', 'Depende de quem você pergunta.'],
      ],
      cards: ['Who?'],
    }),
    say('why', 'julian', 'Why? Where is she from?', 'Por quê? De onde ela é?'),
    say(
      'because',
      'archie',
      "Because she's from Cornwall, and she's very serious about her scones.",
      'Porque ela é da Cornualha, e leva os scones muito a sério.',
    ),
    ask('which-because', {
      speaker: 'julian',
      said: ['Why?', 'Por quê?'],
      prompt: 'Com que palavra o Archie começa a responder?',
      answerIn: 'target',
      options: [
        ['Because', 'Porque'],
        ['Why', 'Por quê', '“Why?” é a pergunta. A resposta começa com “because”.'],
        ['But', 'Mas', '“But” é “mas”. Para explicar o motivo, “because”.'],
      ],
      cards: ['Why?', 'Because'],
    }),
    tell('price', 'No fim, Julian vê o preço no cardápio e quase engasga com o chá.'),
    say('how-much', 'julian', 'How much? Forty pounds?!', 'Quanto? Quarenta libras?!'),
    say(
      'worth',
      'archie',
      "It's worth it, innit? We only come here to celebrate something.",
      'Vale a pena, né? A gente só vem aqui para comemorar alguma coisa.',
      { interaction: 'coffee' },
    ),
    say('celebrate', 'julian', 'And what are we celebrating?', 'E o que a gente está comemorando?'),
    say(
      'you',
      'archie',
      'You, Julian. Your first week in London. And you can pour the next cup.',
      'Você, Julian. Sua primeira semana em Londres. E você pode servir a próxima xícara.',
    ),
    ask('who-pours', {
      speaker: 'archie',
      said: ['You can pour the next cup.', 'Você pode servir a próxima xícara.'],
      prompt: 'O que o Archie pediu?',
      answerIn: 'base',
      options: [
        ['You can pay the bill.', 'Que o Julian pague a conta.', '“Pour” é servir, não pagar. Hoje quem paga é o Archie.'],
        ['You can go now.', 'Que o Julian vá embora.', 'Ninguém mandou ninguém embora. “Pour” é servir.'],
        ['You can pour the next cup.', 'Que o Julian sirva a próxima xícara.'],
      ],
      cards: ['You', 'Can'],
    }),
    tell('pour', 'Julian serve o chá com as duas mãos, bem devagar. Archie aprova com um aceno solene. A mesa do lado também.'),
  ],
}
