import scene from '../../../assets/scenes/rio-verbos.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './rio-steps'

/** A draft: a native speaker still has to review the Croatian and the Portuguese. */
export const verbEndings: Episode = {
  id: 'rio-verbos',
  number: 2,
  title: { hr: 'Tko što govori' },
  picture: { image: scene },
  place: 'Copacabana',
  situation: 'verbos',
  vocabulary: {
    'hr-pt': [
      'Eu moro em Zagreb',
      'Você mora aqui?',
      'A gente fala croata',
      'Eu não como carne',
      'Você fala inglês?',
      'Eles moram aqui',
      'Eu tenho tempo',
      'A gente tem tempo',
    ],
  },
  steps: [
    tell('walk', 'Sljedećeg jutra Kat i Julian šeću promenadom Copacabane. Kat zna puno glagola, ali sve u infinitivu: morar, falar, ter.'),
    say('five-minutes', 'julian', 'Você tem cinco minutos? Bora treinar!', 'Imaš pet minuta? Idemo vježbati!'),
    say('time', 'kat', 'Eu tenho tempo!', 'Imam vremena!'),
    note('endings', 'Uz „eu” glagol obično završava na „-o”: falo, moro. Za „você”, „ele” i „ela” oblik je isti: fala, mora. Zato se „eu” i „você” često izgovaraju.'),
    tell('seller', 'Prodavačica kokosa čuje Katin naglasak i nešto upita.'),
    ask('live', {
      speaker: 'julian',
      said: ['Ela quer saber: você mora aqui?', 'Želi znati: živiš li ovdje?'],
      prompt: 'Kat živi u Zagrebu. Što odgovara?',
      answerIn: 'target',
      options: [
        ['Eu mora em Zagreb.', 'Živim u Zagrebu.', '„Mora” ide uz „você” i „ela”. Uz „eu” je „moro”.'],
        ['Eu moro em Zagreb.', 'Živim u Zagrebu.'],
        ['Você mora em Zagreb.', 'Ti živiš u Zagrebu.', 'Tako govoriš o drugome. Kat govori o sebi: „eu moro”.'],
      ],
      cards: ['Você mora aqui?', 'Eu moro em Zagreb'],
    }),
    tell('bench', 'Na klupi pokraj njih netko se smije na hrvatskom! To je bračni par iz Splita koji već deset godina živi u Riju.'),
    say('they', 'kat', 'Julian! Eles moram aqui!', 'Julian! Oni žive ovdje!'),
    say('croatian', 'kat', 'A gente fala croata!', 'Govorimo hrvatski!'),
    note('a-gente', '„A gente” znači „mi”, ali glagol ostaje u jednini: „a gente fala”, kao „ela fala”.'),
    ask('time-for-coconut', {
      speaker: 'julian',
      said: ['Vocês têm tempo pra uma água de coco?', 'Imate li vremena za kokosovu vodu?'],
      prompt: 'Kat odgovara za sve. Što kaže?',
      answerIn: 'target',
      options: [
        ['A gente temos tempo!', 'Imamo vremena!', '„Temos” ide uz „nós”. „A gente” traži jedninu: „tem”.'],
        ['A gente tenho tempo!', 'Imamo vremena!', '„Tenho” je samo za „eu”. Uz „a gente” ide „tem”.'],
        ['A gente tem tempo!', 'Imamo vremena!'],
      ],
      cards: ['A gente tem tempo'],
    }),
    say('barbecue', 'julian', 'E depois, um churrasco?', 'A poslije, roštilj?'),
    say('no-meat', 'kat', 'Eu não como carne. Mas como pão de queijo!', 'Ne jedem meso. Ali jedem pão de queijo!'),
    ask('tourist', {
      speaker: 'julian',
      said: ['Oi! Você fala inglês?', 'Bok! Govoriš li engleski?'],
      prompt: 'Prilazi im izgubljeni turist. Što ga Julian pita?',
      answerIn: 'base',
      options: [
        ['Você fala inglês?', 'Govori li engleski.'],
        ['Você mora aqui?', 'Živi li ovdje.', '„Živjeti” je „morar”. Julian je rekao „fala”, od „falar”.'],
        ['Você tem tempo?', 'Ima li vremena.', '„Imati” je „ter”. Julian je rekao „fala”, od „falar”.'],
      ],
      cards: ['Você fala inglês?'],
    }),
    say('easy', 'kat', 'Eu falo, você fala, a gente fala. Fácil!', 'Ja govorim, ti govoriš, mi govorimo. Lako!'),
  ],
}
