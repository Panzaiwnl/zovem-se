import scene from '../../../assets/scenes/zagreb-lugar.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const whereAreYou: Episode = {
  id: 'croatia-lugar',
  number: 16,
  title: { 'pt-BR': 'Indo ou já lá?' },
  picture: { image: scene },
  place: 'Trg bana Jelačića',
  situation: 'lugar',
  vocabulary: {
    'pt-hr': [
      'Idem u grad',
      'U gradu sam',
      'Idemo na more',
      'Na moru smo',
      'Idem na plažu',
      'Na plaži sam',
      'Živim u Zagrebu',
      'Putujem u Split',
    ],
  },
  steps: [
    tell('phone', 'Julian e Kat marcaram no centro. Pelo telefone, uma letra no fim da palavra decide se alguém já chegou.'),
    say('where', 'kat', 'Gdje si?', 'Cadê você?'),
    say('going', 'julian', 'Idem u grad!', 'Estou indo pro centro!'),
    say('here', 'kat', 'Ja već čekam. U gradu sam.', 'Eu já estou esperando. Estou no centro.'),
    note('two-forms', 'Indo: “u grad”. Já lá: “u gradu”. A preposição é a mesma, e quem avisa se você está a caminho ou parado é o final.'),
    ask('arrived', {
      speaker: 'kat',
      said: ['I? Gdje si sad?', 'E aí? Onde você está agora?'],
      prompt: 'Julian acabou de descer do bonde na praça central. Como ele avisa que já chegou?',
      answerIn: 'target',
      options: [
        ['Idem u grad!', 'Estou indo pro centro!', 'Isso era antes, no bonde. Agora ele já está lá: “u gradu”.'],
        ['U grad sam!', 'Estou no centro!', 'Com “sam”, ele está parado no lugar: “u gradu”.'],
        ['U gradu sam!', 'Estou no centro!'],
      ],
      cards: ['U gradu sam', 'Idem u grad'],
    }),
    tell('clock', 'Os dois se acham embaixo do relógio da praça, onde Zagreb inteira marca encontro. O celular da Kat apita: uma foto dos pais dela.'),
    ask('parents', {
      speaker: 'kat',
      said: ['Moji starci pišu: „Na moru smo!”', 'Meus coroas escreveram: “Na moru smo!”'],
      prompt: 'Os pais da Kat já chegaram ao litoral?',
      answerIn: 'base',
      options: [
        ['Da, već su tamo.', 'Já chegaram.'],
        ['Ne, tek putuju.', 'Ainda estão viajando.', 'Indo seria “na more”. “Na moru” é já estando lá.'],
        ['Ne, vraćaju se.', 'Estão voltando.', '“Na moru smo” é “estamos no litoral”.'],
      ],
      cards: ['Na moru smo'],
    }),
    say('lets-go', 'julian', 'Super! Idemo na more i mi!', 'Que ótimo! Vamos pro litoral também!'),
    say('write-me', 'kat', 'Kad budeš tamo, piši mi: „Idem na plažu!”', 'Quando você estiver lá, me escreve: “Estou indo pra praia!”'),
    say('on-the-beach', 'julian', 'Ne! Pisat ću: „Na plaži sam!”', 'Não! Vou escrever: “Estou na praia!”'),
    note('plaza', 'Palavra em “-a”: indo, “na plažu”; já lá, “na plaži”. O “-u” é o mesmo de “volim kavu”.'),
    ask('live', {
      speaker: 'kat',
      said: ['Mama pita gdje živiš.', 'Minha mãe quer saber onde você mora.'],
      prompt: 'Julian brinca que já mora em Zagreb. O que ele diz?',
      answerIn: 'target',
      options: [
        ['Živim u Zagreb.', 'Moro em Zagreb.', 'Quem mora está lá, não está indo: “u Zagrebu”.'],
        ['Živim u Zagrebu.', 'Moro em Zagreb.'],
        ['Putujem u Zagreb.', 'Estou viajando para Zagreb.', 'Isso é estar a caminho. Morar é “živim”, e o lugar muda: “u Zagrebu”.'],
      ],
      cards: ['Živim u Zagrebu'],
    }),
    say('split', 'julian', 'Ali uskoro putujem u Split!', 'Mas logo eu viajo pra Split!'),
  ],
}
