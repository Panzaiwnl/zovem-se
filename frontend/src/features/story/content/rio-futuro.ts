import scene from '../../../assets/scenes/rio-futuro.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './rio-steps'

/** A draft: a native speaker still has to review the Croatian and the Portuguese. */
export const plans: Episode = {
  id: 'rio-futuro',
  number: 11,
  title: { hr: 'Što ćeš sutra?' },
  picture: { image: scene },
  place: 'Urca',
  situation: 'futuro',
  vocabulary: {
    'hr-pt': [
      'Vou viajar amanhã',
      'O que você vai fazer?',
      'Vou te ligar',
      'A gente vai voltar',
      'Vai dar certo',
      'Vai chover hoje',
      'Eles vão chegar tarde',
      'Não vou esquecer',
    ],
  },
  steps: [
    tell('wall', 'Na zidiću u Urci ljudi sjede iznad mora i čekaju zalazak sunca. Ovo je Katina zadnja večer u Riju.'),
    say('trip', 'kat', 'Nem acredito. Vou viajar amanhã!', 'Ne mogu vjerovati. Sutra putujem!'),
    say('what', 'julian', 'E o que você vai fazer em Zagreb?', 'A što ćeš raditi u Zagrebu?'),
    say('train', 'kat', 'Trabalhar… e ensinar samba pro Luka!', 'Raditi… i učiti Luku sambu!'),
    note('vou', 'Budućnost je najlakši dio: „vou”, „vai”, „vão” i infinitiv. Mijenja se samo prva riječ.'),
    ask('call', {
      speaker: 'julian',
      said: ['Você vai me ligar?', 'Hoćeš li me zvati?'],
      prompt: 'Kat obećava da će ga zvati. Što kaže?',
      answerIn: 'target',
      options: [
        ['Vou te ligo!', 'Nazvat ću te!', 'Iza „vou” glagol ostaje u infinitivu: „ligar”.'],
        ['Vou te ligar!', 'Nazvat ću te!'],
        ['Vai te ligar!', 'Nazvat će te!', '„Vai” ide uz „ele” i „ela”. Kat govori o sebi: „vou”.'],
      ],
      cards: ['Vou te ligar'],
    }),
    tell('clouds', 'Bia i Beto trebali bi svaki čas donijeti večeru. A iznad Šećerne glave skupljaju se crni oblaci.'),
    say('rain', 'julian', 'Ih… Vai chover hoje.', 'Joj… Danas će padati kiša.'),
    say('late', 'julian', 'E tem trânsito. Eles vão chegar tarde.', 'A i gužva je. Oni će stići kasno.'),
    ask('comfort', {
      speaker: 'kat',
      said: ['Minha última noite… e tudo dá errado!', 'Moja zadnja večer… i sve ide krivo!'],
      prompt: 'Kako je Julian tješi?',
      answerIn: 'target',
      options: [
        ['Vai dar certo!', 'Bit će sve u redu!'],
        ['Vai dá certo!', 'Bit će sve u redu!', 'Zvuči gotovo isto, ali iza „vai” ide infinitiv: „dar”.'],
        ['Vai chover!', 'Padat će kiša!', 'To je istina, ali nije baš utjeha.'],
      ],
      cards: ['Vai dar certo'],
    }),
    tell('friends', 'Padne pet kapi, i oblaci odu. Bia i Beto dotrče s vrećicama punim hrane i s gitarom.'),
    ask('forget', {
      speaker: 'julian',
      said: ['Não esquece a gente, hein?', 'Nemoj nas zaboraviti, ha?'],
      prompt: 'Što Kat odgovara?',
      answerIn: 'target',
      options: [
        ['Não vai esquecer!', 'Neće zaboraviti!', '„Vai” je „on će” ili „ona će”. Za sebe Kat kaže „vou”.'],
        ['Não vou esqueço!', 'Neću zaboraviti!', 'Iza „vou” ide infinitiv: „esquecer”.'],
        ['Não vou esquecer!', 'Neću zaboraviti!'],
      ],
      cards: ['Não vou esquecer'],
    }),
    say('back', 'julian', 'A gente vai voltar aqui, né?', 'Vratit ćemo se ovamo, zar ne?'),
    say('sure', 'kat', 'Com certeza!', 'Sigurno!'),
    tell('end', 'Svjetla grada pale se preko zaljeva. Sutra je čeka avion, a portugalski ide s njom.'),
  ],
}
