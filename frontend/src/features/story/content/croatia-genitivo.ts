import scene from '../../../assets/scenes/zagreb-genitivo.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const emptyKitchen: Episode = {
  id: 'croatia-genitivo',
  number: 18,
  title: { 'pt-BR': 'A cozinha vazia' },
  picture: { image: scene },
  place: 'Medveščak',
  situation: 'genitivo',
  vocabulary: {
    'pt-hr': [
      'Nema kave',
      'Nemam vremena',
      'Čaša vode',
      'Kava bez šećera',
      'Ja sam iz Rija',
      'Pet eura',
      'Blizu trga',
      'Dvije kave, molim',
    ],
  },
  steps: [
    tell('cupboard', 'Domingo de manhã, na cozinha da Kat. Ela abre o armário, fecha e abre de novo, para ter certeza.'),
    say('no-coffee', 'kat', 'Ne! Nema kave!', 'Não! Não tem café!'),
    note('nema', 'Tem café: “ima kave”. Não tem: “nema kave”. Quantidade e falta pedem o mesmo final: kava vira “kave”.'),
    ask('glass', {
      speaker: 'julian',
      said: ['Nema frke. Što imaš?', 'Tranquilo. O que você tem?'],
      prompt: 'Só tem água. Como a Kat oferece um copo de água?',
      answerIn: 'target',
      options: [
        ['Čaša vode?', 'Um copo de água?'],
        ['Čaša voda?', 'Um copo água?', 'Falta o “de”. Em croata ele está no final da palavra: “vode”.'],
        ['Čaša vodu?', 'Um copo água?', '“Vodu” é para “pijem vodu”. O “de água” é “vode”.'],
      ],
      cards: ['Čaša vode'],
    }),
    say('cafe', 'julian', 'Hvala, ali… ima li kafić u blizini?', 'Obrigado, mas… tem algum café aqui perto?'),
    say('near', 'kat', 'Ima, blizu trga. Brzo, nemam vremena!', 'Tem, perto da praça. Rápido, que eu não tenho tempo!'),
    note('after-these', '“Blizu” (perto de), “bez” (sem), “iz” (de) e “nema” (não tem) pedem este final: “-a” vira “-e”, e masculino ganha “-a”.'),
    ask('from-rio', {
      speaker: 'kat',
      said: ['Konobarica pita odakle si.', 'A garçonete quer saber de onde você é.'],
      prompt: 'O que Julian responde?',
      answerIn: 'target',
      options: [
        ['Ja sam iz Rio.', 'Eu sou do Rio.', 'Depois de “iz”, a cidade também muda: “Rija”.'],
        ['Ja sam u Riju.', 'Estou no Rio.', 'Isso diz onde ele está. Origem é “iz Rija”.'],
        ['Ja sam iz Rija.', 'Eu sou do Rio.'],
      ],
      cards: ['Ja sam iz Rija'],
    }),
    ask('two-coffees', {
      speaker: 'kat',
      said: ['Naruči za nas dvoje!', 'Pede pra nós dois!'],
      prompt: 'Como Julian pede dois cafés?',
      answerIn: 'target',
      options: [
        ['Dvije kavu, molim.', 'Dois cafés, por favor.', '“Jednu kavu”, mas “dvije kave”. Com dois, três e quatro, o final é “-e”.'],
        ['Dvije kave, molim.', 'Dois cafés, por favor.'],
        ['Dvije kava, molim.', 'Dois cafés, por favor.', 'Depois de “dvije”, kava vira “kave”.'],
      ],
      cards: ['Dvije kave, molim'],
    }),
    say('no-sugar', 'kat', 'Za mene kava bez šećera.', 'Pra mim, café sem açúcar.'),
    say('how-much', 'julian', 'Koliko je to?', 'Quanto deu?'),
    say('five', 'kat', 'Pet eura. Ja častim!', 'Cinco euros. É por minha conta!'),
    note('euro', '“Jedan euro”, mas “dva eura”, “pet eura”, “sto eura”. Você vai ouvir “eura” o dia inteiro.'),
    tell('list', 'Na volta, Kat cola um bilhete no armário, em letras enormes: KUPITI KAVU. Comprar café.'),
  ],
}
