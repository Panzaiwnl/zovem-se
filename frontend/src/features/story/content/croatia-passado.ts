import scene from '../../../assets/scenes/zagreb-passado.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const byTheLake: Episode = {
  id: 'croatia-passado',
  number: 23,
  title: { 'pt-BR': 'O trem que foi embora' },
  picture: { image: scene },
  place: 'Jarun',
  situation: 'passado',
  vocabulary: {
    'pt-hr': [
      'Bio sam na moru',
      'Bila sam na moru',
      'Što si radio?',
      'Jučer sam radila',
      'Kupili smo karte',
      'Ana je došla',
      'Vlak je otišao',
      'Nisam spavao',
    ],
  },
  steps: [
    tell('lake', 'Para esquecer o susto do celular, os dois sentam na beira do lago Jarun. É hora de contar histórias.'),
    say('brazil', 'kat', 'Što si radio u Brazilu?', 'O que você fazia no Brasil?'),
    say('sea', 'julian', 'Bio sam na moru svaki vikend!', 'Eu ia pro litoral todo fim de semana!'),
    note('past', 'O passado tem duas peças: “sam, si, je” e o verbo em “-o” ou “-la”. Homem diz “bio sam”, mulher diz “bila sam”.'),
    ask('kat-summer', {
      speaker: 'julian',
      said: ['A ti? Gdje si bila ljetos?', 'E você? Onde esteve no verão?'],
      prompt: 'Kat também esteve no litoral. O que ela responde?',
      answerIn: 'target',
      options: [
        ['Bio sam na moru.', 'Estive no litoral.', 'Assim fala um homem. A Kat diz “bila”.'],
        ['Bila sam na moru.', 'Estive no litoral.'],
        ['Ja sam na moru.', 'Estou no litoral.', 'Isso é agora. No passado entra o “bila”.'],
      ],
      cards: ['Bila sam na moru'],
    }),
    say('worked', 'kat', 'Kratko! Jučer sam radila, danas radim…', 'Foi curtinho! Ontem trabalhei, hoje trabalho…'),
    tell('story', 'Kat lembra de uma viagem que deu errado logo no começo.'),
    say('tickets', 'kat', 'Luka, Ana i ja… Kupili smo karte za Split.', 'O Luka, a Ana e eu… A gente comprou passagens para Split.'),
    note('group', 'Para um grupo, o verbo termina em “-li”: “kupili smo”. Só de mulheres, “-le”: “kupile smo”.'),
    say('ana', 'kat', 'Vlak ide u osam. Ana je došla… u devet!', 'O trem sai às oito. A Ana chegou… às nove!'),
    ask('train', {
      speaker: 'kat',
      said: ['Pogodi što je bilo!', 'Adivinha o que aconteceu!'],
      prompt: '“Vlak”, o trem, é masculino. Como Julian diz que o trem foi embora?',
      answerIn: 'target',
      options: [
        ['Vlak je otišao!', 'O trem foi embora!'],
        ['Vlak je otišla!', 'O trem foi embora!', '“Otišla” é para ela: “Ana je otišla”. Trem é masculino.'],
        ['Vlak je došao!', 'O trem chegou!', '“Došao” é “chegou”. O trem não esperou: “otišao”.'],
      ],
      cards: ['Vlak je otišao'],
    }),
    say('all-night', 'kat', 'Da! Čekali smo cijelu noć.', 'Isso! Esperamos a noite toda.'),
    ask('plane', {
      speaker: 'kat',
      said: ['A ti? Jesi li spavao u avionu?', 'E você? Dormiu no avião?'],
      prompt: 'No voo para a Croácia, Julian não pregou o olho. O que ele responde?',
      answerIn: 'target',
      options: [
        ['Ne spavam.', 'Eu não durmo.', 'Isso é agora, ou sempre. No passado, “nisam” e o verbo em “-o”.'],
        ['Nisam spavala.', 'Não dormi.', 'Assim fala uma mulher. O Julian diz “spavao”.'],
        ['Nisam spavao.', 'Não dormi.'],
      ],
      cards: ['Nisam spavao'],
    }),
    say('why', 'kat', 'Zašto?', 'Por quê?'),
    say('verbs', 'julian', 'Učio sam hrvatske glagole!', 'Fiquei estudando os verbos croatas!'),
  ],
}
