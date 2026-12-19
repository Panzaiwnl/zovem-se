import scene from '../../../assets/scenes/rio-ser-estar.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './rio-steps'

/** A draft: a native speaker still has to review the Croatian and the Portuguese. */
export const twoVerbsToBe: Episode = {
  id: 'rio-ser-estar',
  number: 3,
  title: { hr: 'Uvijek ili samo danas?' },
  picture: { image: scene },
  place: 'Arpoador',
  situation: 'ser_estar',
  vocabulary: {
    'hr-pt': [
      'Eu sou croata',
      'Tô cansada',
      'O Rio é lindo',
      'A praia tá cheia',
      'Ele é médico',
      'Ele tá doente',
      'Onde você tá?',
      'Hoje tá quente',
    ],
  },
  steps: [
    tell('rock', 'Popodne su na stijeni Arpoador, između Copacabane i Ipaneme. Kat hoda od jutra.'),
    say('think', 'julian', 'E aí, o que você achou?', 'I, što kažeš?'),
    say('beautiful', 'kat', 'O Rio é lindo!', 'Rio je prekrasan!'),
    note('two-verbs', 'Hrvatski ima jedno „biti”, a portugalski dva. „Ser” je za ono što traje: sou, é. „Estar” je za ono kako je sada: tô, tá.'),
    ask('tired', {
      speaker: 'julian',
      said: ['E você, tá bem?', 'A ti, jesi dobro?'],
      prompt: 'Kat je umorna od hodanja. Što kaže?',
      answerIn: 'target',
      options: [
        ['Tô cansada.', 'Umorna sam.'],
        ['Sou cansada.', 'Umorna sam.', 'Uz „sou” bi bila umorna po prirodi, uvijek. Ovo prolazi: „tô”.'],
        ['Tô cansado.', 'Umoran sam.', 'Tako govori muškarac. Kat kaže „cansada”.'],
      ],
      cards: ['Tô cansada'],
    }),
    say('hot', 'julian', 'Hoje tá quente, e a praia tá cheia!', 'Danas je vruće, a plaža je puna!'),
    tell('phone', 'Julianu zvoni telefon. To je njegov prijatelj Beto, koji je trebao doći s njima.'),
    say('where', 'julian', 'Beto! Onde você tá?', 'Beto! Gdje si?'),
    say('sick', 'julian', 'Ih, Kat… Ele tá doente.', 'Joj, Kat… Bolestan je.'),
    ask('doctor', {
      speaker: 'kat',
      said: ['Mas ele é médico! E tá doente?', 'Ali on je liječnik! I bolestan je?'],
      prompt: 'Zašto Kat kaže „é médico”, a „tá doente”?',
      answerIn: 'base',
      options: [
        ['Médico é formal.', 'Jer je „é” pristojnije.', 'Nije stvar pristojnosti, nego trajanja: „tá doente” kažeš i liječniku.'],
        ['Médico é sempre, doente é agora.', 'Jer je liječnik uvijek, a bolestan samo sada.'],
        ['É a mesma coisa.', 'Nema razlike.', 'Ima: „ele tá médico” nitko ne bi rekao.'],
      ],
      cards: ['Ele é médico', 'Ele tá doente'],
    }),
    note('place', 'Za osobu koju tražiš uvijek je „estar”: „onde você tá?”. Ljudi se miču!'),
    tell('couple', 'Djevojka pokraj njih čuje Katin naglasak.'),
    ask('croatian', {
      speaker: 'julian',
      said: ['Ela perguntou se você é brasileira!', 'Pitala je jesi li Brazilka!'],
      prompt: 'Što Kat odgovara?',
      answerIn: 'target',
      options: [
        ['Eu tô croata!', 'Danas sam Hrvatica!', 'Odakle si ne mijenja se od danas do sutra: „sou”.'],
        ['Eu é croata!', 'Ja sam iz Hrvatske!', '„É” ide uz „ele” i „ela”. Uz „eu” je „sou”.'],
        ['Eu sou croata!', 'Ja sam iz Hrvatske!'],
      ],
      cards: ['Eu sou croata'],
    }),
    say('carioca', 'kat', 'Eu sou croata… mas hoje tô carioca!', 'Ja sam Hrvatica… ali danas sam Kariokinja!'),
    tell('applause', 'Sunce zađe iza brda, a cijela stijena plješće. Tako se u Riju pozdravlja zalazak sunca.'),
  ],
}
