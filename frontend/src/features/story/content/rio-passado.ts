import scene from '../../../assets/scenes/rio-passado.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './rio-steps'

/** A draft: a native speaker still has to review the Croatian and the Portuguese. */
export const yesterday: Episode = {
  id: 'rio-passado',
  number: 10,
  title: { hr: 'Što si radila jučer?' },
  picture: { image: scene },
  place: 'Confeitaria Colombo',
  situation: 'passado',
  vocabulary: {
    'hr-pt': [
      'Ontem eu fui pra praia',
      'Eu comi demais',
      'Eu já paguei',
      'Você gostou?',
      'A gente perdeu o ônibus',
      'O que você fez ontem?',
      'Eles foram embora',
      'Foi muito bom',
    ],
  },
  steps: [
    tell('breakfast', 'Doručak u Confeitariji Colombo, staroj slastičarnici punoj ogledala. Julian jučer nije bio s Kat i želi čuti sve.'),
    say('what', 'julian', 'E aí, o que você fez ontem?', 'I, što si radila jučer?'),
    say('beach', 'kat', 'Ontem eu fui pra praia. Depois, jantar na casa da Bia.', 'Jučer sam išla na plažu. Poslije, večera kod Bije.'),
    note('past', 'U prošlosti nema „sam” ni „si”: sve je u jednoj riječi. Muškarac i žena govore isto: „eu fui”, „eu comi”.'),
    ask('ate', {
      speaker: 'julian',
      said: ['E o jantar?', 'A večera?'],
      prompt: 'Bia je skuhala za deset ljudi. Kako Kat kaže da je previše jela?',
      answerIn: 'target',
      options: [
        ['Eu comeu demais!', 'Previše sam jela!', '„Comeu” ide uz „você” i „ela”. Uz „eu” je „comi”.'],
        ['Eu como demais!', 'Previše jedem!', 'To je sada ili uvijek. Za jučer je „comi”.'],
        ['Eu comi demais!', 'Previše sam jela!'],
      ],
      cards: ['Eu comi demais'],
    }),
    say('liked', 'julian', 'Você gostou?', 'Svidjelo ti se?'),
    say('good', 'kat', 'Foi muito bom!', 'Bilo je jako dobro!'),
    note('ei-ou', 'Glagoli na „-ar”: „eu gostei”, „você gostou”. Na „-er”: „eu comi”, „você comeu”.'),
    say('left', 'kat', 'Os amigos da Bia tinham carro. Eles foram embora cedo.', 'Bijini prijatelji imali su auto. Otišli su rano.'),
    ask('bus', {
      speaker: 'kat',
      said: ['E eu e o Beto… a gente perdeu o ônibus!', 'A Beto i ja… pobjegao nam je autobus!'],
      prompt: 'Što se dogodilo Kat i Betu?',
      answerIn: 'base',
      options: [
        ['O ônibus foi embora sem eles.', 'Autobus je otišao bez njih.'],
        ['Eles perderam dinheiro no ônibus.', 'Izgubili su novac u autobusu.', '„Perder” je i izgubiti, ali „perder o ônibus” znači zakasniti na njega.'],
        ['Eles pegaram o ônibus.', 'Ušli su u autobus.', '„Ući u autobus” je „pegar o ônibus”. „Perder” je suprotno.'],
      ],
      cards: ['A gente perdeu o ônibus'],
    }),
    say('walked', 'kat', 'Fomos a pé. E cantamos o caminho todo!', 'Išli smo pješice. I pjevali cijelim putem!'),
    ask('paid', {
      speaker: 'julian',
      said: ['Que história! Deixa que eu pago a conta.', 'Kakva priča! Pusti, ja plaćam račun.'],
      prompt: 'Kat je već platila. Što kaže?',
      answerIn: 'target',
      options: [
        ['Eu já pagou.', 'Već sam platila.', '„Pagou” ide uz „você” i „ele”. Uz „eu” je „paguei”.'],
        ['Eu já paguei.', 'Već sam platila.'],
        ['Eu já pago.', 'Odmah plaćam.', '„Pago” je sada. Račun je već plaćen: „paguei”.'],
      ],
      cards: ['Eu já paguei'],
    }),
    say('next', 'julian', 'Tá bom. Mas o próximo jantar é comigo!', 'Dobro. Ali sljedeća večera ide na mene!'),
  ],
}
