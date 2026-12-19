import scene from '../../../assets/scenes/zagreb-verbos.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const verbEndings: Episode = {
  id: 'croatia-verbos',
  number: 4,
  title: { 'pt-BR': 'Quem faz o quê' },
  picture: { image: scene },
  place: 'Zrinjevac',
  situation: 'verbos',
  vocabulary: {
    'pt-hr': [
      'Imam vremena',
      'Imaš pet minuta?',
      'Kat ima pravo',
      'Radim sutra',
      'Radiš sutra?',
      'Govorimo portugalski',
      'Govorite li engleski?',
      'Oni ne znaju',
    ],
  },
  steps: [
    tell('bench', 'No parque Zrinjevac, Kat folheia o caderno do Julian. Só tem verbo no infinitivo: imati, raditi, govoriti.'),
    say('five-minutes', 'kat', 'Imaš pet minuta?', 'Tem cinco minutinhos?'),
    say('time', 'julian', 'Imam vremena!', 'Tenho tempo!'),
    note('m-and-sh', 'Olhe o final. “Imam” é “eu tenho”, “imaš” é “você tem”. O “-m” é sempre “eu”, e o “-š” é sempre “você”.'),
    say('table', 'kat', 'Ja imam, ti imaš, on ima. Lako!', 'Eu tenho, você tem, ele tem. Fácil!'),
    ask('work', {
      speaker: 'julian',
      said: ['A ti? Radiš sutra?', 'E você? Trabalha amanhã?'],
      prompt: 'Kat trabalha amanhã. Como ela responde?',
      answerIn: 'target',
      options: [
        ['Radiš sutra.', 'Você trabalha amanhã.', 'O “-š” é “você”. Ela fala de si mesma: “-m”.'],
        ['Radim sutra.', 'Trabalho amanhã.'],
        ['Radi sutra.', 'Ele trabalha amanhã.', 'Sem nada no fim, é “ele” ou “ela”. Para “eu”, “-m”.'],
      ],
      cards: ['Radiš sutra?', 'Radim sutra'],
    }),
    tell('couple', 'Um casal mais velho se aproxima, com um mapa aberto de cabeça para baixo.'),
    ask('english', {
      speaker: 'kat',
      said: ['Pitaj ih!', 'Pergunta pra eles!'],
      prompt: 'Como Julian pergunta ao casal, com educação, se falam inglês?',
      answerIn: 'target',
      options: [
        ['Govoriš li engleski?', 'Você fala inglês?', 'O “-š” é para um amigo só. Para um casal mais velho, “-te”.'],
        ['Govorim engleski.', 'Eu falo inglês.', 'O “-m” é “eu”. Ele quer perguntar a eles: “-te”.'],
        ['Govorite li engleski?', 'Vocês falam inglês?'],
      ],
      cards: ['Govorite li engleski?'],
    }),
    tell('recife', 'Os dois se olham e caem na risada. Eles são do Recife!'),
    say('portuguese', 'julian', 'Kat, govorimo portugalski!', 'Kat, a gente fala português!'),
    note('mo', '“Nós” termina em “-mo”: govorimo. Parece o nosso “falamos”, e isso ajuda a lembrar.'),
    ask('they', {
      speaker: 'kat',
      said: ['Traže katedralu. Oni ne znaju gdje je.', 'Estão procurando a catedral. Eles não sabem onde fica.'],
      prompt: 'Quem não sabe onde fica a catedral?',
      answerIn: 'base',
      options: [
        ['Oni ne znaju.', 'O casal.'],
        ['Mi ne znamo.', 'Julian e Kat.', '“Nós não sabemos” seria “ne znamo”, com “-mo”.'],
        ['Ja ne znam.', 'Só a Kat.', '“Eu não sei” seria “ne znam”, com “-m”.'],
      ],
      cards: ['Oni ne znaju'],
    }),
    say('all-in-the-end', 'kat', 'Vidiš? Sve je na kraju riječi.', 'Viu? Está tudo no final da palavra.'),
    say('right', 'julian', 'Kat ima pravo!', 'A Kat tem razão!'),
  ],
}
