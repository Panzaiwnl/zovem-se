import scene from '../../../assets/scenes/zagreb-instrumental.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const tripToSamobor: Episode = {
  id: 'croatia-instrumental',
  number: 20,
  title: { 'pt-BR': 'Um doce em Samobor' },
  picture: { image: scene },
  place: 'Samobor',
  situation: 'instrumental',
  vocabulary: {
    'pt-hr': [
      'Idem tramvajem',
      'Putujemo autobusom',
      'Kava s mlijekom',
      'Idem s Anom',
      'S prijateljem sam',
      'Plaćam karticom',
      'Ideš sa mnom?',
      'Sendvič sa sirom',
    ],
  },
  steps: [
    tell('better', 'Julian já está bom, e a Kat tem um plano: Samobor, uma cidadezinha perto de Zagreb, famosa pela kremšnita, um doce alto de creme.'),
    ask('with-me', {
      speaker: 'kat',
      said: ['Idem u Samobor. Ideš sa mnom?', 'Vou a Samobor. Você vem comigo?'],
      prompt: 'O que a Kat perguntou?',
      answerIn: 'base',
      options: [
        ['Ideš li s njom?', 'Se Julian vai com ela.'],
        ['Ideš li sam?', 'Se Julian vai sozinho.', 'Sozinho seria “sam”. “Sa mnom” é “comigo”.'],
        ['Ideš li s Anom?', 'Se Julian vai com a Ana.', 'Com a Ana seria “s Anom”. “Sa mnom” é “comigo”.'],
      ],
      cards: ['Ideš sa mnom?'],
    }),
    say('yes', 'julian', 'Može! Idem tramvajem do tebe.', 'Bora! Vou de bonde até você.'),
    say('bus', 'kat', 'A onda putujemo autobusom.', 'E depois a gente vai de ônibus.'),
    note('by-means', '“De bonde”, “de ônibus”: o “de” está no final da palavra. É “-om” quase sempre, e “-em” depois de “j”, “lj”, “nj”, “č”: “tramvajem”.'),
    tell('call', 'No ônibus, o telefone do Julian toca. É o Luka, querendo saber com quem ele está.'),
    say('friend', 'julian', 'S prijateljem sam… ne, s prijateljicom!', 'Estou com um amigo… não, com uma amiga!'),
    ask('tomorrow', {
      speaker: 'kat',
      said: ['A sutra? S kim ideš u kino?', 'E amanhã? Com quem você vai ao cinema?'],
      prompt: 'Julian vai com a Ana. O que ele responde?',
      answerIn: 'target',
      options: [
        ['Idem s Anu.', 'Vou com a Ana.', '“Čekam Anu”, mas “idem s Anom”. Companhia pede “-om”.'],
        ['Idem s Ana.', 'Vou com a Ana.', 'Depois de “s”, o nome muda: “Anom”.'],
        ['Idem s Anom.', 'Vou com a Ana.'],
      ],
      cards: ['Idem s Anom'],
    }),
    tell('square', 'Na praça de Samobor, as mesas ficam ao lado de um riacho. Em todas tem uma kremšnita.'),
    say('kat-order', 'kat', 'Za mene kava s mlijekom i kremšnita.', 'Pra mim, café com leite e uma kremšnita.'),
    say('julian-order', 'julian', 'A za mene sendvič sa sirom… i dvije kremšnite!', 'E pra mim um sanduíche de queijo… e duas kremšnitas!'),
    note('s-or-sa', '“S” e “sa” são o mesmo “com”. Antes de “s”, “š”, “z” e “ž”, diga “sa”, que a língua agradece.'),
    ask('card', {
      speaker: 'kat',
      said: ['Konobar pita: gotovina ili kartica?', 'O garçom quer saber: dinheiro ou cartão?'],
      prompt: 'Julian vai pagar com cartão. O que ele diz?',
      answerIn: 'target',
      options: [
        ['Plaćam s karticom.', 'Vou pagar com cartão.', 'Quase! O cartão é a ferramenta, não a companhia. Ferramenta vai sem “s”.'],
        ['Plaćam karticom.', 'Vou pagar com cartão.'],
        ['Plaćam karticu.', 'Vou pagar o cartão.', 'Com “-u”, o cartão seria o que ele compra.'],
      ],
      cards: ['Plaćam karticom'],
    }),
    say('good', 'kat', 'I? Kremšnita ili film?', 'E aí? Kremšnita ou cinema?'),
    say('both', 'julian', 'Kremšnita s filmom!', 'Kremšnita com filme!'),
  ],
}
