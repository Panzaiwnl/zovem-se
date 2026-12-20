import cafe from '../../../assets/scenes/zagreb-cafe.webp'
import celebration from '../../../assets/scenes/zagreb-comemoracao.webp'
import meeting from '../../../assets/scenes/zagreb-encontro.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const firstMeeting: Episode = {
  id: 'croatia-01',
  number: 2,
  title: { 'pt-BR': 'O primeiro encontro' },
  picture: { image: meeting },
  ending: { image: celebration },
  situation: 'cumprimentos',
  vocabulary: {
    'pt-hr': [
      'Bok',
      'Kako si?',
      'Dobro sam',
      'A ti?',
      'Kako se zoveš?',
      'Zovem se Pedro',
      'Drago mi je',
      'Odakle si?',
      'Ja sam iz Brazila',
      'Hvala',
      'Nema na čemu',
      'Molim',
      'Kak si?',
      'Ajde, vidimo se',
    ],
  },
  steps: [
    {
      type: 'narration',
      id: 'arrival',
      text: { 'pt-BR': 'No dia seguinte, Julian sai para conhecer o centro de Zagreb. Ele ainda sabe pouco croata, mas adora puxar conversa.' },
    },
    {
      type: 'narration',
      id: 'sees-kat',
      text: { 'pt-BR': 'Na praça, ele reconhece a moça com a bandeira da Croácia na bolsa, a que o ajudou com as letras. Desta vez, ele vai puxar conversa.' },
    },
    {
      type: 'line',
      id: 'hello',
      speaker: 'julian',
      text: { hr: 'Bok! Kako si?', 'pt-BR': 'Oi! Como você está?' },
    },
    {
      type: 'line',
      id: 'fine',
      speaker: 'kat',
      text: { hr: 'Bok! Dobro sam, a ti?', 'pt-BR': 'Oi! Estou bem, e você?' },
    },
    {
      type: 'choice',
      id: 'what-kat-said',
      speaker: 'kat',
      text: { hr: 'Dobro sam, a ti?', 'pt-BR': 'Estou bem, e você?' },
      prompt: { 'pt-BR': 'O que a Kat respondeu?' },
      answerIn: 'base',
      options: [
        {
          text: { 'pt-BR': 'Boa noite!', hr: 'Laku noć!' },
          why: { 'pt-BR': 'Boa noite é “laku noć”. A Kat disse que está “dobro”, ou seja, bem.' },
        },
        { text: { 'pt-BR': 'Estou bem, e você?', hr: 'Dobro sam, a ti?' }, right: true },
        {
          text: { 'pt-BR': 'Não sei.', hr: 'Ne znam.' },
          why: { 'pt-BR': 'Não sei é “ne znam”. Repare em “dobro”, que quer dizer bem.' },
        },
      ],
      cards: { 'pt-hr': ['Dobro sam', 'A ti?'] },
    },
    {
      type: 'note',
      id: 'bok',
      text: { 'pt-BR': '“Bok” serve para chegar e para ir embora, como um “oi” e um “tchau” na mesma palavra.' },
    },
    {
      type: 'line',
      id: 'name',
      speaker: 'julian',
      text: { hr: 'Super! Zovem se Julian. Kako se zoveš?', 'pt-BR': 'Ótimo! Me chamo Julian. Como você se chama?' },
    },
    {
      type: 'choice',
      id: 'answer-name',
      speaker: 'julian',
      text: { hr: 'Kako se zoveš?', 'pt-BR': 'Como você se chama?' },
      prompt: { 'pt-BR': 'Ajude a Kat a responder.' },
      answerIn: 'target',
      options: [
        { text: { hr: 'Zovem se Kat.', 'pt-BR': 'Me chamo Kat.' }, right: true },
        {
          text: { hr: 'Hvala!', 'pt-BR': 'Obrigada!' },
          why: { 'pt-BR': '“Hvala” é para agradecer. O Julian perguntou o nome dela.' },
        },
        {
          text: { hr: 'Vidimo se!', 'pt-BR': 'A gente se vê!' },
          why: { 'pt-BR': '“Vidimo se” é para se despedir. O Julian perguntou o nome dela.' },
        },
      ],
      cards: { 'pt-hr': ['Kako se zoveš?'] },
    },
    {
      type: 'line',
      id: 'kat',
      speaker: 'kat',
      text: { hr: 'Zovem se Kat. Drago mi je!', 'pt-BR': 'Me chamo Kat. Prazer!' },
    },
    {
      type: 'choice',
      id: 'nice-to-meet',
      speaker: 'kat',
      text: { hr: 'Drago mi je!', 'pt-BR': 'Prazer!' },
      prompt: { 'pt-BR': 'O que quer dizer?' },
      answerIn: 'base',
      options: [
        {
          text: { 'pt-BR': 'Desculpa!', hr: 'Oprosti!' },
          why: { 'pt-BR': 'Desculpa é “oprosti”. Pense no que se diz ao conhecer alguém.' },
        },
        {
          text: { 'pt-BR': 'A gente se vê!', hr: 'Vidimo se!' },
          why: { 'pt-BR': 'Isso é “vidimo se”. Os dois acabaram de se conhecer.' },
        },
        { text: { 'pt-BR': 'Prazer!', hr: 'Drago mi je!' }, right: true },
      ],
      cards: { 'pt-hr': ['Drago mi je'] },
    },
    {
      type: 'line',
      id: 'me-too',
      speaker: 'julian',
      text: { hr: 'I meni!', 'pt-BR': 'Prazer também!' },
    },
    {
      type: 'narration',
      id: 'later',
      picture: { image: cafe },
      text: { 'pt-BR': 'Mais tarde, os dois se encontram de novo, num café. Desta vez é a Kat quem puxa conversa, do jeito que se fala em Zagreb.' },
    },
    {
      type: 'choice',
      id: 'kak-si',
      speaker: 'kat',
      text: { hr: 'Bok! Kak si?', 'pt-BR': 'Oi! Como cê tá?' },
      prompt: { 'pt-BR': 'Ajude o Julian a responder.' },
      answerIn: 'target',
      options: [
        {
          text: { hr: 'Laku noć!', 'pt-BR': 'Boa noite!' },
          why: { 'pt-BR': '“Laku noć” é boa noite, para a hora de dormir. A Kat perguntou como ele está.' },
        },
        { text: { hr: 'Dobro sam, a ti?', 'pt-BR': 'Estou bem, e você?' }, right: true },
        {
          text: { hr: 'Ne znam.', 'pt-BR': 'Não sei.' },
          why: { 'pt-BR': '“Ne znam” é não sei. A Kat perguntou como ele está.' },
        },
      ],
      cards: { 'pt-hr': ['Kak si?'] },
    },
    {
      type: 'note',
      id: 'kak',
      text: { 'pt-BR': 'Em Zagreb, “kako” costuma virar “kak”. “Kak si?” é o “Kako si?” de todo dia, entre amigos.' },
    },
    ask('from', {
      speaker: 'kat',
      said: ['Odakle si?', 'De onde você é?'],
      prompt: 'Ajude o Julian a responder.',
      answerIn: 'target',
      options: [
        ['Zovem se Julian.', 'Me chamo Julian.', 'Isso é o nome. A Kat perguntou de onde ele é: “odakle”.'],
        ['Ja sam iz Brazila.', 'Eu sou do Brasil.'],
        ['Dobro sam.', 'Estou bem.', 'Isso responde “kako si?”. “Odakle si?” pergunta de onde ele é.'],
      ],
      cards: ['Odakle si?', 'Ja sam iz Brazila'],
    }),
    say('from-zagreb', 'kat', 'Iz Brazila? Super! Ja sam iz Zagreba.', 'Do Brasil? Que legal! Eu sou de Zagreb.'),
    tell('paid', 'Na hora de ir embora, a Kat já pagou os dois cafés antes que ele percebesse.'),
    say('thanks', 'julian', 'Hvala!', 'Obrigado!'),
    say('welcome', 'kat', 'Nema na čemu.', 'Não há de quê.'),
    note(
      'hvala',
      '“Hvala” é o obrigado de sempre. A resposta mais comum é “nema na čemu”; “molim” também serve, e ainda quer dizer “por favor”.',
    ),
    ask('goodbye', {
      speaker: 'kat',
      said: ['Ajde, vidimo se!', 'Valeu, a gente se vê!'],
      prompt: 'O que a Kat quis dizer?',
      answerIn: 'base',
      options: [
        ['Ajde, vidimo se!', 'Valeu, a gente se vê!'],
        ['Dobar tek!', 'Bom apetite!', '“Dobar tek” se diz antes de comer. “Vidimo se” é “a gente se vê”.'],
        ['Nema na čemu!', 'De nada!', '“Nema na čemu” responde a um obrigado. A Kat está se despedindo.'],
      ],
      cards: ['Ajde, vidimo se', 'Vidimo se'],
    }),
    note('ajde', '“Ajde” serve para tudo: para chamar (“bora”), para apressar e, no fim da conversa, para se despedir.'),
    say('bye-kat', 'julian', 'Bok, Kat! Vidimo se!', 'Tchau, Kat! A gente se vê!'),
  ],
}
