import scene from '../../../assets/scenes/zagreb-dativo.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const openAirCinema: Episode = {
  id: 'croatia-dativo',
  number: 13,
  title: { 'pt-BR': 'Cinema debaixo das árvores' },
  picture: { image: scene },
  place: 'Tuškanac',
  situation: 'dativo',
  vocabulary: {
    'pt-hr': [
      'Treba mi pomoć',
      'Hladno mi je',
      'Sviđa mi se Zagreb',
      'Sviđa li ti se film?',
      'Vruće mu je',
      'Dosadno joj je',
      'Javi Ani',
      'Pomozi bratu',
    ],
  },
  steps: [
    tell('cinema', 'Cinema ao ar livre em Tuškanac, no meio do bosque. Julian, Kat, Ana e Luka estendem uma manta. O sol se pôs, e esfriou.'),
    ask('cold', {
      speaker: 'kat',
      said: ['Hladno ti je?', 'Está com frio?'],
      prompt: 'Julian está tremendo. O que ele responde?',
      answerIn: 'target',
      options: [
        ['Ja sam hladan.', 'Eu sou frio.', 'Isso fala do jeito da pessoa, frio com os outros. A sensação chega “para mim”: “mi”.'],
        ['Hladno mi je.', 'Estou com frio.'],
        ['Hladno ja je.', 'Estou com frio.', '“Ja” é quem faz. Aqui o frio chega “para mim”: “mi”.'],
      ],
      cards: ['Hladno mi je'],
    }),
    note('to-me', 'Em croata, o que a gente sente chega até a gente. “Para mim” é “mi”, “para você” é “ti”, “para ele” é “mu” e “para ela” é “joj”.'),
    say('luka', 'julian', 'A Luka? Vruće mu je!', 'E o Luka? Ele está com calor!'),
    tell('shirt', 'Luka, de camiseta, se abana com o programa. O filme começa.'),
    ask('film', {
      speaker: 'kat',
      said: ['Sviđa li ti se film?', 'Está gostando do filme?'],
      prompt: 'O que a Kat quer saber?',
      answerIn: 'base',
      options: [
        ['Sviđa li ti se film?', 'Se o filme agrada ao Julian.'],
        ['Sviđam li ti se?', 'Se ela agrada ao Julian.', 'Aí o verbo seria “sviđam”, com o “-m” de “eu”.'],
        ['Sviđa li joj se film?', 'Se o filme agrada à Ana.', '“Para ela” seria “joj”. Ela disse “ti”, “para você”.'],
      ],
      cards: ['Sviđa li ti se film?'],
    }),
    say('zagreb', 'julian', 'Da! I sviđa mi se Zagreb!', 'Sim! E eu gosto de Zagreb!'),
    note('svida', 'Quem agrada manda no verbo. Com uma coisa, “sviđa mi se”. Com várias, “sviđaju mi se”.'),
    tell('yawn', 'Ana boceja pela terceira vez e sai para esticar as pernas.'),
    say('bored', 'kat', 'Dosadno joj je. Javi Ani gdje smo!', 'Ela está entediada. Avisa a Ana onde a gente está!'),
    ask('help-brother', {
      speaker: 'julian',
      said: ['Tko nosi sve te kokice?', 'Quem está carregando essa pipoca toda?'],
      prompt: 'É o Luka, sozinho. Como a Kat pede ao Julian para ajudar o irmão dela?',
      answerIn: 'target',
      options: [
        ['Pomozi brat!', 'Ajuda o meu irmão!', 'A ajuda vai “para o irmão”, e isso aparece no final: “bratu”.'],
        ['Pomozi brata!', 'Ajuda o meu irmão!', '“Vidim brata”, mas “pomozi bratu”: em croata se ajuda “a” alguém.'],
        ['Pomozi bratu!', 'Ajuda o meu irmão!'],
      ],
      cards: ['Pomozi bratu'],
    }),
    tell('popcorn', 'Julian corre, tropeça na manta e fica com três baldes de pipoca equilibrados nos braços.'),
    say('help', 'julian', 'Kat! Treba mi pomoć!', 'Kat! Preciso de ajuda!'),
    say('better', 'kat', 'Ovo je bolje od filma!', 'Isso está melhor que o filme!'),
  ],
}
