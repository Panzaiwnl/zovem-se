import thames from '../../../assets/scenes/london-tamisa.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const theTrip: Episode = {
  id: 'london-numeros',
  number: 18,
  title: { 'pt-BR': 'Fechado!' },
  place: 'South Bank',
  picture: { image: thames, from: 8 },
  situation: 'numeros',
  vocabulary: {
    'pt-en': [
      'One, two, three',
      'Ten',
      'Twenty',
      'A hundred',
      "What's the time?",
      "It's three o'clock.",
      'At half eight',
      'Today, tomorrow, yesterday',
      'Have you got any change?',
      'A tenner',
    ],
  },
  steps: [
    tell(
      'bench',
      'Um banco na beira do Tâmisa, no South Bank. Archie trouxe o horário dos trens impresso, um lápis e um caderninho. Julian trouxe dois cafés e a ideia: ir a Edimburgo, juntos.',
    ),
    ask('time', {
      speaker: 'julian',
      said: ['The sun is already going down…', 'O sol já está se pondo…'],
      prompt: 'Julian quer saber que horas são. O que ele pergunta?',
      answerIn: 'target',
      options: [
        ["What's the time?", 'Que horas são?'],
        ['How much is this?', 'Quanto custa isso?', 'Isso pergunta o preço.'],
        ["What's the score?", 'Quanto está o jogo?', 'Isso é placar de futebol.'],
      ],
      cards: ["What's the time?"],
    }),
    say(
      'three',
      'archie',
      "It's three o'clock. In December the sun sets before four, so we have an hour of light.",
      'São três horas. Em dezembro o sol se põe antes das quatro, então temos uma hora de luz.',
    ),
    note('time-note', '“What’s the time?” soa mais britânico do que “What time is it?”.'),
    say(
      'train',
      'archie',
      "There is a train from King's Cross at half eight. We would be in Edinburgh for lunch.",
      'Tem um trem de King’s Cross às oito e meia. Estaríamos em Edimburgo para o almoço.',
    ),
    ask('half-eight', {
      speaker: 'archie',
      said: ['At half eight.', 'Às oito e meia.'],
      prompt: 'A que horas sai o trem?',
      answerIn: 'base',
      options: [
        ['At half eight', 'Às 8h30.'],
        ['At half seven', 'Às 7h30.', 'No Reino Unido, “half eight” é oito e meia, não sete e meia.'],
        ['At eight', 'Às 8h em ponto.', 'O “half” quer dizer “e meia”: 8h30.'],
      ],
      cards: ['At half eight'],
    }),
    note('half-note', '“Half eight” é “half past eight”, 8h30. Em alemão e holandês, “meio oito” é 7h30, e muito estrangeiro erra o trem por isso.'),
    say(
      'price',
      'archie',
      'A return is a hundred and twenty pounds each. With a railcard, about eighty.',
      'Ida e volta custa cento e vinte libras cada. Com cartão de desconto, umas oitenta.',
    ),
    say('a-hundred', 'julian', 'Eighty I can do. A hundred and twenty, ouch.', 'Oitenta dá. Cento e vinte, ai.'),
    say(
      'when',
      'archie',
      'Book early and it is cheaper. Prices go up every day.',
      'Comprando cedo sai mais barato. O preço sobe todo dia.',
    ),
    say(
      'days',
      'julian',
      'Today, tomorrow, yesterday… which one is cheapest?',
      'Hoje, amanhã, ontem… qual é o mais barato?',
    ),
    say('yesterday', 'archie', 'Yesterday, naturally. Which is why we book today.', 'Ontem, naturalmente. Por isso a gente compra hoje.'),
    ask('which-day', {
      speaker: 'archie',
      said: ['Which is why we book today.', 'Por isso a gente compra hoje.'],
      prompt: 'Quando eles compram as passagens?',
      answerIn: 'base',
      options: [
        ['Today', 'Hoje.'],
        ['Tomorrow', 'Amanhã.', '“Tomorrow” é amanhã. O Archie disse “today”: hoje.'],
        ['Yesterday', 'Ontem.', 'Ontem seria mais barato, mas já passou.'],
      ],
      cards: ['Today, tomorrow, yesterday'],
    }),
    tell(
      'busker',
      'Perto do banco, um músico de rua toca uma música dos Beatles no violino. Julian quer deixar umas moedas, mas os bolsos dele estão vazios.',
    ),
    ask('change', {
      speaker: 'julian',
      said: ['Archie…', 'Archie…'],
      prompt: 'Julian quer moedas emprestadas. O que ele pergunta?',
      answerIn: 'target',
      options: [
        ['Have you got any change?', 'Tem trocado?'],
        ['Have you got anything for a cold?', 'Tem alguma coisa pra resfriado?', 'Isso é na farmácia.'],
        ['Can I leave my bags here?', 'Posso deixar as malas aqui?', 'Isso é no hotel.'],
      ],
      cards: ['Have you got any change?'],
    }),
    say('tenner', 'archie', 'Only a tenner, I am afraid.', 'Só uma nota de dez, infelizmente.'),
    note('tenner-note', '“A tenner” é uma nota de dez libras, e “a fiver”, de cinco. Libra, na rua, é “quid”.'),
    tell(
      'tenner-given',
      'O Archie pensa um segundo e coloca a nota de dez no estojo do violino. O músico, agradecido, começa outra música.',
    ),
    say('ten', 'julian', 'Ten quid for a busker? Archie, you are a gentleman.', 'Dez libras para um músico de rua? Archie, você é um cavalheiro.'),
    say(
      'sums',
      'archie',
      'Twenty for the busker would have been showing off. Now, the sums.',
      'Vinte para o músico seria exibicionismo. Agora, as contas.',
    ),
    tell(
      'counting',
      'Archie escreve no caderninho: o trem, um hostel barato perto do castelo, e “haggis, por obrigação”. Julian conta os dias nos dedos.',
    ),
    say('count', 'julian', 'One, two, three… three days?', 'Um, dois, três… três dias?'),
    say(
      'free',
      'archie',
      "You said \"free\". You sound like a Londoner now. In Edinburgh, they'll say it rather differently.",
      'Você disse “free”. Já fala como um londrino. Em Edimburgo, eles falam bem diferente.',
    ),
    note(
      'next-accent',
      'Em Londres, o “th” de “three” vira “f”: “free”. Na Escócia, o “r” vibra, e muita palavra muda. O Julian vai ter que aprender tudo de novo.',
    ),
    tell(
      'sunset',
      'O sol se põe atrás do Parlamento, e o Tâmisa fica laranja. Archie fecha o caderninho e estende a mão.',
    ),
    say('deal', 'archie', 'Edinburgh, then. Three days. Deal?', 'Edimburgo, então. Três dias. Fechado?'),
    say('fechado', 'julian', 'Deal!', 'Fechado!'),
    tell(
      'handshake',
      'Os dois apertam as mãos. Em King’s Cross, um trem vai esperar por eles às oito e meia. E a avó do Archie já avisou que vai mandar sanduíches para a viagem.',
    ),
    say(
      'hook',
      'archie',
      'Mind you, Julian: in Scotland, nobody will understand your English. Or mine.',
      'Mas olha, Julian: na Escócia, ninguém vai entender o seu inglês. Nem o meu.',
    ),
  ],
}
