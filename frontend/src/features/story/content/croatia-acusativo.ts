import scene from '../../../assets/scenes/zagreb-acusativo.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const ordering: Episode = {
  id: 'croatia-acusativo',
  number: 7,
  title: { 'pt-BR': 'A mesa está esperando' },
  picture: { image: scene },
  place: 'Bogovićeva',
  situation: 'acusativo',
  vocabulary: {
    'pt-hr': [
      'Volim kavu',
      'Pijem vodu',
      'Čekam Anu',
      'Vidim tramvaj',
      'Čekam brata',
      'Jedno pivo i jednu vodu',
      'Želim crnu kavu',
      'Poznaješ moju sestru?',
    ],
  },
  steps: [
    tell('chairs', 'Num café da rua Bogovićeva, Kat guarda duas cadeiras vazias. O irmão dela, o Luka, vem vindo, e uma amiga também.'),
    say('waiting', 'kat', 'Čekam brata i čekam Anu.', 'Estou esperando meu irmão e estou esperando a Ana.'),
    note('who-changes', 'Os nomes são “brat” e “Ana”. Viraram “brata” e “Anu” porque são quem a Kat espera. Em croata, o final mostra quem recebe a ação.'),
    say('sister', 'julian', 'A ti, poznaješ moju sestru? Evo slike!', 'E você, conhece a minha irmã? Olha a foto!'),
    say('pleased', 'kat', 'Ha! Drago mi je!', 'Haha! Muito prazer!'),
    ask('water', {
      speaker: 'kat',
      said: ['Što piješ?', 'O que você está bebendo?'],
      prompt: 'Julian está bebendo água. “Água” é “voda”. O que ele responde?',
      answerIn: 'target',
      options: [
        ['Pijem voda.', 'Estou bebendo água.', '“Voda” é a palavra no dicionário. Quando é o que você bebe, o “-a” vira “-u”.'],
        ['Pijem vodu.', 'Estou bebendo água.'],
        ['Pijem vodi.', 'Estou bebendo água.', 'Para o que você bebe, o “-a” vira “-u”, não “-i”.'],
      ],
      cards: ['Pijem vodu'],
    }),
    say('love-coffee', 'kat', 'Ja volim kavu. Previše!', 'Eu gosto de café. Até demais!'),
    note('no-de', 'Em português, a gente gosta “de” café. Em croata não tem esse “de”: quem faz o trabalho é o “-u” de “kavu”.'),
    ask('black-coffee', {
      speaker: 'kat',
      said: ['Konobar ide. Ti naruči!', 'O garçom está vindo. Pede você!'],
      prompt: 'Café preto é “crna kava”. Como Julian pede um?',
      answerIn: 'target',
      options: [
        ['Želim crna kava.', 'Quero um café preto.', 'É o que ele quer, então as duas palavras mudam: “crnu kavu”.'],
        ['Želim crna kavu.', 'Quero um café preto.', 'Quase! O adjetivo também muda: “crnu”.'],
        ['Želim crnu kavu.', 'Quero um café preto.'],
      ],
      cards: ['Želim crnu kavu'],
    }),
    say('order', 'kat', 'I jedno pivo i jednu vodu, molim.', 'E uma cerveja e uma água, por favor.'),
    note('pivo', '“Pivo” ficou igual. Palavras em “-o” e coisas masculinas não mudam aqui. O trabalho todo é com as em “-a”.'),
    say('tram', 'julian', 'Vidim tramvaj! Je li brat unutra?', 'Estou vendo o bonde! Será que o seu irmão está nele?'),
    ask('brother', {
      speaker: 'kat',
      said: ['Da! Vidim brata!', 'Sim! Estou vendo meu irmão!'],
      prompt: '“Tramvaj” ficou igual, mas “brat” virou “brata”. Por quê?',
      answerIn: 'base',
      options: [
        ['Brat je osoba.', 'Porque irmão é gente, e bonde é coisa.'],
        ['Brat je ženska riječ.', 'Porque “brat” é feminino.', 'É masculino. Entre os masculinos, só gente e bicho mudam aqui.'],
        ['Tramvaj je strana riječ.', 'Porque “tramvaj” vem de fora.', 'A origem não importa: “grad” e “vlak” também ficam iguais.'],
      ],
      cards: ['Vidim tramvaj', 'Čekam brata'],
    }),
    tell('ana-later', 'Luka chega e pega a cerveja. A Ana manda mensagem: hoje não vai dar. Julian vai conhecê-la outro dia.'),
    say('cheers', 'julian', 'Nema frke. Živjeli!', 'Tranquilo. Saúde!'),
  ],
}
