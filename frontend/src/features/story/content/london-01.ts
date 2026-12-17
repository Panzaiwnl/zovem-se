import autumn from '../../../assets/scenes/inglaterra-outono.webp'
import walk from '../../../assets/scenes/london-passeio.webp'
import type { Episode } from '../types'
import { ask, note, say } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const aCuppaInLondon: Episode = {
  id: 'london-01',
  number: 2,
  title: { 'pt-BR': 'Alright, mate?' },
  place: 'Westminster',
  // The faces are near the top of these tall drawings.
  picture: { image: walk, from: 6 },
  ending: { image: autumn, from: 6 },
  situation: 'cumprimentos',
  vocabulary: {
    'pt-en': [
      'Alright?',
      'Alright, mate?',
      'Excuse me',
      'Sorry',
      "How's it going?",
      'Pardon?',
      'Not bad, you?',
      "Can't complain",
      'Where are you from?',
      "I'm from Brazil",
      'Nice to meet you',
      'Cheers',
    ],
  },
  steps: [
    {
      type: 'narration',
      id: 'arrival',
      text: {
        'pt-BR': 'Na saída do metrô, ao pé do Big Ben, Julian gira o mapa no celular para todos os lados. Já não sabe para que lado fica o rio.',
      },
    },
    {
      type: 'narration',
      id: 'sees-archie',
      text: {
        'pt-BR': 'Ao lado de uma cabine telefônica vermelha está um rapaz de boina, sobretudo e cachecol vinho, tão bem vestido que parece saído de outro século.',
      },
    },
    {
      type: 'line',
      id: 'excuse-me',
      speaker: 'julian',
      text: { 'en-GB': 'Excuse me, sorry… is the river this way?', 'pt-BR': 'Com licença, desculpa… o rio é por aqui?' },
    },
    {
      type: 'line',
      id: 'alright',
      speaker: 'archie',
      text: {
        'en-GB': "Alright, mate? It's just round the corner. I'm heading there myself.",
        'pt-BR': 'Tudo bem, amigo? É logo ali na esquina. Eu mesmo tô indo pra lá.',
      },
    },
    {
      type: 'choice',
      id: 'what-alright-is',
      speaker: 'archie',
      text: { 'en-GB': 'Alright, mate?', 'pt-BR': 'Tudo bem, amigo?' },
      prompt: { 'pt-BR': 'O que o Archie quis dizer com “Alright, mate?”?' },
      answerIn: 'base',
      options: [
        {
          text: { 'pt-BR': 'Você está machucado?', 'en-GB': 'Are you hurt?' },
          why: { 'pt-BR': 'Não é preocupação: em Londres, “Alright?” é só um cumprimento.' },
        },
        { text: { 'pt-BR': 'Tudo bem, amigo?', 'en-GB': 'Alright, mate?' }, right: true },
        {
          text: { 'pt-BR': 'Pode ir embora, amigo.', 'en-GB': 'Off you go, mate.' },
          why: { 'pt-BR': 'Ele não mandou ninguém embora. É o jeito de dizer oi por lá.' },
        },
      ],
      cards: { 'pt-en': ['Alright, mate?'] },
    },
    {
      type: 'note',
      id: 'alright-note',
      text: {
        'pt-BR': 'Em Londres, “Alright?” é um oi, não uma pergunta de verdade. A resposta mais natural é outro “Alright?”, ou “Not bad, you?”.',
      },
    },
    say('hows-it-going', 'archie', "How's it going, then? First time in London?", 'E aí, como vão as coisas? Primeira vez em Londres?'),
    say('pardon', 'julian', 'Pardon? Sorry, your accent…', 'Como? Desculpa, o seu sotaque…'),
    note(
      'pardon-note',
      '“Pardon?” é o jeito educado de pedir para repetir. Um “what?” seco soa grosseiro para um londrino, ainda mais para um como o Archie.',
    ),
    ask('reply-going', {
      speaker: 'archie',
      said: ["How's it going?", 'Como vão as coisas?'],
      prompt: 'Como o Julian responde do jeito de Londres?',
      answerIn: 'target',
      options: [
        ["I'm going to the river.", 'Eu estou indo para o rio.', '“How’s it going?” não pergunta aonde ele vai: é “como vão as coisas?”.'],
        ['It goes.', 'Vai indo.', 'Ao pé da letra não funciona. A resposta natural é “Not bad, you?”.'],
        ['Not bad, you?', 'Nada mal, e você?'],
      ],
      cards: ["How's it going?", 'Not bad, you?'],
    }),
    say('cant-complain', 'archie', "Can't complain, mate. Well, apart from the weather.", 'Não posso reclamar, amigo. Bom, tirando o tempo.'),
    {
      type: 'line',
      id: 'where-from',
      speaker: 'archie',
      text: {
        'en-GB': "Lovely accent, if you don't mind me saying. Where are you from?",
        'pt-BR': 'Que sotaque bonito, se me permite dizer. De onde você é?',
      },
    },
    {
      type: 'choice',
      id: 'from-brazil',
      speaker: 'archie',
      text: { 'en-GB': 'Where are you from?', 'pt-BR': 'De onde você é?' },
      prompt: { 'pt-BR': 'Ajude o Julian a dizer que ele é do Brasil.' },
      answerIn: 'target',
      options: [
        {
          text: { 'en-GB': "I'm going to Brazil.", 'pt-BR': 'Eu vou para o Brasil.' },
          why: { 'pt-BR': 'Isso diz para onde ele vai. O Archie quer saber de onde ele vem.' },
        },
        { text: { 'en-GB': "I'm from Brazil.", 'pt-BR': 'Eu sou do Brasil.' }, right: true },
        {
          text: { 'en-GB': 'My name is Brazil.', 'pt-BR': 'Meu nome é Brasil.' },
          why: { 'pt-BR': 'Aí ele estaria dizendo que se chama Brasil!' },
        },
      ],
      cards: { 'pt-en': ['Where are you from?', "I'm from Brazil"] },
    },
    {
      type: 'line',
      id: 'archie',
      speaker: 'archie',
      text: {
        'en-GB': "Brilliant! I'm Archie. Nice to meet you.",
        'pt-BR': 'Que demais! Eu sou o Archie. Prazer em conhecer.',
      },
    },
    {
      type: 'line',
      id: 'julian',
      speaker: 'julian',
      text: { 'en-GB': "I'm Julian. Nice to meet you too!", 'pt-BR': 'Eu sou o Julian. Prazer também!' },
    },
    {
      type: 'narration',
      id: 'autumn',
      picture: { image: autumn, from: 6 },
      text: {
        'pt-BR': 'O Archie leva o Julian pelo caminho mais bonito, entre folhas de outono, até um pub antigo. Na porta, ele faz questão de deixar o Julian entrar primeiro.',
      },
    },
    {
      type: 'line',
      id: 'cuppa',
      speaker: 'archie',
      text: {
        'en-GB': 'Fancy a cuppa before the river? My shout.',
        'pt-BR': 'Que tal um chazinho antes do rio? Eu pago.',
      },
    },
    {
      type: 'choice',
      id: 'thanks',
      speaker: 'archie',
      text: { 'en-GB': 'My shout.', 'pt-BR': 'Eu pago.' },
      prompt: { 'pt-BR': 'Como o Julian agradece do jeito de Londres?' },
      answerIn: 'target',
      options: [
        { text: { 'en-GB': 'Cheers, mate!', 'pt-BR': 'Valeu, amigo!' }, right: true },
        {
          text: { 'en-GB': 'Goodnight!', 'pt-BR': 'Boa noite!' },
          why: { 'pt-BR': '“Goodnight” é para quando alguém vai dormir. Ainda é de tarde!' },
        },
        {
          text: { 'en-GB': 'Pardon?', 'pt-BR': 'Como?' },
          why: { 'pt-BR': '“Pardon?” pede para repetir. Ele entendeu muito bem o convite.' },
        },
      ],
      cards: { 'pt-en': ['Cheers'] },
    },
    {
      type: 'line',
      id: 'pleasure',
      speaker: 'archie',
      text: {
        'en-GB': "Not at all, it's a pleasure. Welcome to London, Julian.",
        'pt-BR': 'Imagina, é um prazer. Bem-vindo a Londres, Julian.',
      },
    },
  ],
}
