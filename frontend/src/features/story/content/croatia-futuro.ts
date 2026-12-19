import scene from '../../../assets/scenes/zagreb-futuro.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const plans: Episode = {
  id: 'croatia-futuro',
  number: 25,
  title: { 'pt-BR': 'O que vem depois' },
  picture: { image: scene },
  place: 'Strossmayerovo šetalište',
  situation: 'futuro',
  vocabulary: {
    'pt-hr': [
      'Vidjet ćemo',
      'Zvat ću te sutra',
      'Doći ću kasnije',
      'Što ćeš raditi?',
      'Neću zakasniti',
      'Hoćeš li doći?',
      'Bit će super',
      'Vratit ćemo se',
    ],
  },
  steps: [
    tell('sunset', 'Depois do expediente, pôr do sol no mirante da Cidade Alta. Faltam poucos dias para o Julian seguir viagem.'),
    say('split', 'kat', 'Što ćeš raditi u Splitu?', 'O que você vai fazer em Split?'),
    say('see', 'julian', 'Još ne znam. Vidjet ćemo!', 'Ainda não sei. Vamos ver!'),
    note('cu', 'O futuro é uma palavrinha: “ću” (eu vou), “ćeš” (você vai), “će” (ele vai), “ćemo” (nós vamos). Os finais são os de sempre: “-š” é você, “-mo” é nós.'),
    ask('call', {
      speaker: 'kat',
      said: ['Hoćeš li me zvati?', 'Você vai me ligar?'],
      prompt: 'Julian promete ligar amanhã. O verbo é “zvati”. O que ele diz?',
      answerIn: 'target',
      options: [
        ['Zvati ću te sutra!', 'Vou te ligar amanhã!', 'Quase! Antes de “ću”, o “-ti” perde o “i”: “zvat”.'],
        ['Zvat ću te sutra!', 'Vou te ligar amanhã!'],
        ['Zvat ćeš me sutra!', 'Você vai me ligar amanhã!', '“Ćeš” é “você vai”. A promessa é dele: “ću”.'],
      ],
      cards: ['Zvat ću te sutra'],
    }),
    tell('dinner', 'Luka manda mensagem: vai ter jantar de despedida na casa dele, com a turma toda.'),
    ask('later', {
      speaker: 'kat',
      said: ['Večera je u sedam. Hoćeš li doći?', 'O jantar é às sete. Você vai vir?'],
      prompt: 'Julian vai, mas só mais tarde. O verbo é “doći”. O que ele responde?',
      answerIn: 'target',
      options: [
        ['Doć ću kasnije.', 'Vou chegar mais tarde.', 'Só o “-ti” perde o “i”. Verbo em “-ći” fica inteiro: “doći”.'],
        ['Neću doći.', 'Não vou.', 'Isso é recusar. Ele vai, só que mais tarde.'],
        ['Doći ću kasnije.', 'Vou chegar mais tarde.'],
      ],
      cards: ['Hoćeš li doći?', 'Doći ću kasnije'],
    }),
    say('promise', 'kat', 'Ali nemoj zakasniti na vlak!', 'Mas não vai se atrasar pro trem!'),
    say('not-late', 'julian', 'Neću zakasniti. Ja nisam Ana!', 'Não vou me atrasar. Eu não sou a Ana!'),
    note('necu', 'No “não”, as duas palavras grudam: “neću”, “nećeš”, “neće”, “nećemo”.'),
    say('great', 'kat', 'Ha! Bit će super.', 'Haha! Vai ser ótimo.'),
    tell('lights', 'Lá embaixo, as luzes da cidade se acendem uma a uma.'),
    ask('come-back', {
      speaker: 'julian',
      said: ['Vratit ćemo se ovamo, zar ne?', 'A gente vai voltar aqui, né?'],
      prompt: 'Quem vai voltar ao mirante?',
      answerIn: 'base',
      options: [
        ['On će se vratiti.', 'Só o Julian.', 'Só ele seria “vratit ću se”. “Ćemo” é “nós vamos”.'],
        ['Oni će se vratiti.', 'Os dois.'],
        ['Ona će se vratiti.', 'Só a Kat.', 'Só ela, falando com ela, seria “vratit ćeš se”.'],
      ],
      cards: ['Vratit ćemo se'],
    }),
    say('of-course', 'kat', 'Naravno!', 'Claro!'),
  ],
}
