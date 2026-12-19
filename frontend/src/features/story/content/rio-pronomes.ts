import scene from '../../../assets/scenes/rio-pronomes.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './rio-steps'

/** A draft: a native speaker still has to review the Croatian and the Portuguese. */
export const toMeAndWithMe: Episode = {
  id: 'rio-pronomes',
  number: 9,
  title: { hr: 'Meni, tebi, sa mnom' },
  picture: { image: scene },
  place: 'Ipanema',
  situation: 'pronomes',
  vocabulary: {
    'hr-pt': [
      'Me ajuda?',
      'Te ligo amanhã',
      'Vem comigo',
      'Vou com você',
      'É pra mim?',
      'Ele me ligou',
      'Fala com ela',
      'A gente se encontra lá',
    ],
  },
  steps: [
    tell('fair', 'Nedjelja na uličnom sajmu u Ipanemi. Kat kupuje darove za cijelu obitelj i više nema slobodnih ruku.'),
    say('help', 'kat', 'Julian! Me ajuda?', 'Julian! Hoćeš li mi pomoći?'),
    say('come', 'julian', 'Claro! Vem comigo, tem sombra ali.', 'Naravno! Dođi sa mnom, ondje je hlad.'),
    note('me-te', '„Me” znači i „mene” i „meni”, a „te” i „tebe” i „tebi”. U Brazilu stoje ispred glagola, čak i na početku rečenice.'),
    ask('with-you', {
      speaker: 'julian',
      said: ['Você vem?', 'Ideš li?'],
      prompt: 'Kat ide s njim. Što odgovara?',
      answerIn: 'target',
      options: [
        ['Vou com você!', 'Idem s tobom!'],
        ['Vou com te!', 'Idem s tobom!', '„Te” stoji samo uz glagol. Iza „com” ide „você”.'],
        ['Vou comigo!', 'Idem sa sobom!', '„Comigo” je „sa mnom”. „S tobom” je „com você”.'],
      ],
      cards: ['Vou com você'],
    }),
    tell('gift', 'U hladu Julian iz ruksaka izvadi mali paket s mašnom.'),
    ask('for-me', {
      speaker: 'julian',
      said: ['Comprei um presente…', 'Kupio sam jedan dar…'],
      prompt: 'Kat se nada da je za nju. Što pita?',
      answerIn: 'target',
      options: [
        ['É pra eu?', 'Je li to za mene?', 'Iza „pra” se „eu” mijenja: „mim”.'],
        ['É pra me?', 'Je li to za mene?', '„Me” stoji uz glagol. Iza prijedloga je „mim”.'],
        ['É pra mim?', 'Je li to za mene?'],
      ],
      cards: ['É pra mim?'],
    }),
    say('for-you', 'julian', 'É pra você! Uma canga com o calçadão.', 'Za tebe je! Marama s uzorkom promenade.'),
    tell('missed-call', 'Telefon je cijelo vrijeme zvonio na dnu torbe. Tri propuštena poziva od brata Luke.'),
    say('called', 'kat', 'Meu irmão! Ele me ligou três vezes!', 'Moj brat! Zvao me je tri puta!'),
    say('talk', 'julian', 'Liga pra ele! E a tua mãe? Fala com ela também.', 'Nazovi ga! A mama? Razgovaraj i s njom.'),
    note('after-com', 'Samo „eu” ima poseban oblik uz „com”: „comigo”. Ostali ostaju isti: com você, com ele, com ela.'),
    say('tomorrow', 'kat', 'Agora não dá. Vou escrever: “Te ligo amanhã!”', 'Sad ne mogu. Napisat ću: „Zovem te sutra!”'),
    ask('meet', {
      speaker: 'julian',
      said: ['Amanhã, praia! A gente se encontra lá.', 'Sutra na plažu! Nalazimo se tamo.'],
      prompt: 'Što Julian predlaže?',
      answerIn: 'base',
      options: [
        ['Ele vai sozinho.', 'Da on ide sam.', '„A gente se encontra” uključuje oboje: „nalazimo se”.'],
        ['Eles se encontram na praia.', 'Da se nađu na plaži.'],
        ['Eles se falam por telefone.', 'Da se čuju telefonom.', 'To bi bilo „a gente se fala”. „Se encontra” je uživo.'],
      ],
      cards: ['A gente se encontra lá'],
    }),
    say('deal', 'kat', 'Fechado!', 'Dogovoreno!'),
  ],
}
