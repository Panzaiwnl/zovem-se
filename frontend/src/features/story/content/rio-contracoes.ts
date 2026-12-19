import scene from '../../../assets/scenes/rio-contracoes.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './rio-steps'

/** A draft: a native speaker still has to review the Croatian and the Portuguese. */
export const whereAreYou: Episode = {
  id: 'rio-contracoes',
  number: 8,
  title: { hr: 'Gdje si? No, na, do, da' },
  picture: { image: scene },
  place: 'Centro',
  situation: 'contracoes',
  vocabulary: {
    'hr-pt': [
      'Tô no ônibus',
      'Tô na praia',
      'Vou pra praia',
      'Vou pro Centro',
      'Tô vindo do hotel',
      'Sou da Croácia',
      'A loja fica na esquina',
      'Vou pra casa',
    ],
  },
  steps: [
    tell('phone', 'Kat je sama u gradu i ponosna na to. Julian je prati telefonom.'),
    say('where', 'julian', 'Onde você tá?', 'Gdje si?'),
    say('on-the-bus', 'kat', 'Tô no ônibus! Vou pro Centro.', 'U autobusu! Idem u centar.'),
    note('joined', 'Prijedlog i član spajaju se u jednu riječ. „Em” i „o” daju „no”, „em” i „a” daju „na”. U govoru „para o” postaje „pro”, a „para a” postaje „pra”.'),
    ask('on-the-beach', {
      speaker: 'kat',
      said: ['E você?', 'A ti?'],
      prompt: 'Julian već leži na plaži. Plaža je „a praia”. Što odgovara?',
      answerIn: 'target',
      options: [
        ['Tô em praia.', 'Na plaži sam.', 'Uz „a praia” se „em” i „a” spajaju: „na”.'],
        ['Tô no praia.', 'Na plaži sam.', '„No” je za muški rod. „Praia” je ženska: „na”.'],
        ['Tô na praia.', 'Na plaži sam.'],
      ],
      cards: ['Tô na praia'],
    }),
    say('change', 'kat', 'Ah, não! Então vou pra praia também!', 'Ma ne! Onda i ja idem na plažu!'),
    note('going', 'U hrvatskom smjer pokazuje nastavak: „na plaži”, „na plažu”. U portugalskom ga pokazuje prijedlog: „na praia”, „pra praia”.'),
    ask('shop', {
      speaker: 'julian',
      said: ['Traz água! A loja fica na esquina.', 'Donesi vode! Trgovina je na uglu.'],
      prompt: 'Gdje je trgovina?',
      answerIn: 'base',
      options: [
        ['Na esquina.', 'Na uglu.'],
        ['Na praia.', 'Na plaži.', 'Na plaži je Julian. „Esquina” je ugao.'],
        ['No hotel.', 'U hotelu.', '„U hotelu” bi bilo „no hotel”. „Esquina” je ugao.'],
      ],
      cards: ['A loja fica na esquina'],
    }),
    tell('seller', 'U trgovini prodavač čuje Katin naglasak. Julian je još na vezi.'),
    ask('croatia', {
      speaker: 'julian',
      said: ['Ele quer saber de onde você é.', 'Želi znati odakle si.'],
      prompt: 'Hrvatska je „a Croácia”. Što Kat odgovara?',
      answerIn: 'target',
      options: [
        ['Sou de Croácia.', 'Iz Hrvatske sam.', 'Uz zemlju ide član, a „de” i „a” daju „da”.'],
        ['Sou da Croácia.', 'Iz Hrvatske sam.'],
        ['Sou na Croácia.', 'U Hrvatskoj sam.', '„Na” kaže gdje si. Za podrijetlo treba „de”: „da”.'],
      ],
      cards: ['Sou da Croácia'],
    }),
    tell('beach', 'Pola sata poslije Kat napokon stiže na plažu, s vodom i s novim prijateljem iz trgovine na uglu.'),
    say('beto', 'julian', 'O Beto já melhorou! Escreveu: “Tô vindo do hotel!”', 'Beto je ozdravio! Piše: „Dolazim iz hotela!”'),
    tell('evening', 'Navečer, crvena od sunca, Kat skuplja stvari.'),
    say('home', 'kat', 'Agora eu vou pra casa. Tchau!', 'Sad idem kući. Bok!'),
    note('casa', 'Tvoj dom nema člana: „vou pra casa”, „tô em casa”. Tuđi ga ima: „na casa da Bia”.'),
  ],
}
