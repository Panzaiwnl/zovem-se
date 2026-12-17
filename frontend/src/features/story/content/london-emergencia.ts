import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const nicked: Episode = {
  id: 'london-emergencia',
  number: 16,
  title: { 'pt-BR': 'Someone’s nicked my phone!' },
  place: 'Camden Lock',
  situation: 'emergencia',
  vocabulary: {
    'pt-en': [
      'Help!',
      'Call the police!',
      'Call an ambulance!',
      "I've lost my passport.",
      "Someone's nicked my phone.",
      "Where's the hospital?",
      "It's an emergency.",
      'Leave me alone!',
    ],
  },
  steps: [
    tell(
      'canal',
      'Fim de tarde em Camden Lock. Julian, de camiseta psicodélica, estica o braço para tirar uma foto do canal. Archie, ao lado, ajeita o cachecol.',
    ),
    tell('grab', 'Um rapaz de bicicleta passa raspando e arranca o celular da mão do Julian. Julian segura a manga dele e leva um empurrão.'),
    say('leave-me', 'julian', 'Oi! Leave me alone!', 'Ei! Me deixa em paz!'),
    tell('gone', 'O rapaz se solta e pedala em direção à ponte, com o celular.'),
    ask('shout', {
      speaker: 'julian',
      said: ['Archie!', 'Archie!'],
      prompt: 'O que o Julian grita para as pessoas em volta?',
      answerIn: 'target',
      options: [
        ["Help! Someone's nicked my phone!", 'Socorro! Roubaram meu celular!'],
        ["I'm just looking, thanks!", 'Só estou olhando, obrigado!', 'Não é hora de educação de loja. Ele foi roubado.'],
        ['Cheers, mate!', 'Valeu, amigo!', 'Ninguém agradece um ladrão.'],
      ],
      cards: ['Help!', "Someone's nicked my phone."],
    }),
    note('nicked-note', '“Nick” é gíria britânica para roubar. “Someone’s nicked my phone” é “roubaram meu celular”.'),
    tell(
      'brolly',
      'O Archie não corre. Ele dá um passo para a frente e, com toda a calma, estica o guarda-chuva fechado no caminho da bicicleta. O rapaz se assusta, desvia, bambeia e solta o celular, que cai numa barraca de flores. A bicicleta some na ponte.',
    ),
    say('brolly-said', 'archie', 'Never leave home without a brolly, Julian.', 'Nunca saia de casa sem guarda-chuva, Julian.'),
    tell('crowd', 'Junta gente. A florista devolve o celular, sem um arranhão, e uma senhora pergunta o que aconteceu.'),
    say('police', 'julian', 'Call the police!', 'Chame a polícia!'),
    note(
      'police-note',
      'No Reino Unido, o número de emergência é 999. Para algo que já passou e não é urgente, como um roubo sem feridos, é o 101.',
    ),
    ask('which-number', {
      speaker: 'archie',
      said: ['The phone is back, and no one is hurt.', 'O celular voltou, e ninguém se machucou.'],
      prompt: 'Para que número o Archie liga para registrar o caso?',
      answerIn: 'base',
      options: [
        ['101', 'O 101: não é urgente.'],
        ['999', 'O 999.', 'O 999 é para quando é uma emergência de verdade. Agora já passou.'],
        ['190', 'O 190.', 'Esse é o número do Brasil.'],
      ],
      cards: ['Call the police!'],
    }),
    tell('pockets', 'Enquanto o Archie liga, Julian apalpa os bolsos e fica branco.'),
    say('passport', 'julian', "I've lost my passport.", 'Perdi meu passaporte.'),
    say(
      'hostel-safe',
      'archie',
      'Julian. Where did you put it this morning?',
      'Julian. Onde você guardou hoje de manhã?',
    ),
    say('safe', 'julian', "In the safe at the hostel. Right. I haven't lost it.", 'No cofre do hostel. É mesmo. Não perdi.'),
    ask('what-passport', {
      speaker: 'julian',
      said: ["I've lost my passport.", 'Perdi meu passaporte.'],
      prompt: 'Com o que o Julian se assustou?',
      answerIn: 'base',
      options: [
        ["I've lost my passport.", 'De achar que tinha perdido o passaporte.'],
        ["I've lost my phone.", 'De ter perdido o celular.', 'O celular já voltou. Era o passaporte.'],
        ["I've lost my brolly.", 'De ter perdido o guarda-chuva.', 'O guarda-chuva é do Archie, e está com ele.'],
      ],
      cards: ["I've lost my passport."],
    }),
    tell('sit', 'Depois de tudo, o Archie se senta devagar na mureta do canal, respira fundo e fecha os olhos.'),
    say(
      'ambulance',
      'julian',
      "Archie? Archie! Call an ambulance! Where's the hospital? It's an emergency!",
      'Archie? Archie! Chamem uma ambulância! Onde fica o hospital? É uma emergência!',
    ),
    say(
      'scuffed',
      'archie',
      'Julian, I am perfectly well. The only emergency is that I have scuffed my Italian shoes.',
      'Julian, eu estou ótimo. A única emergência é que eu arranhei meu sapato italiano.',
    ),
    ask('real-emergency', {
      speaker: 'archie',
      said: ['I merely need a sit-down. And a cup of tea.', 'Só preciso sentar um pouco. E de uma xícara de chá.'],
      prompt: 'Quando o Julian deveria dizer “It’s an emergency”?',
      answerIn: 'base',
      options: [
        ["It's an emergency.", 'Quando alguém está ferido ou em perigo, e precisa de ajuda já.'],
        ['A scuffed shoe.', 'Quando um sapato arranha.', 'Para o Archie, quase. Mas não é caso de ambulância.'],
        ['No tea.', 'Quando acaba o chá.', 'Seria uma tragédia britânica, mas não uma emergência.'],
      ],
      cards: ["It's an emergency."],
    }),
    tell('ok', 'Os dois riem. A senhora que viu tudo traz dois chás de uma barraca e não aceita dinheiro.'),
    say('thank-you', 'julian', 'Thank you, Archie. Seriously.', 'Obrigado, Archie. De verdade.'),
    say('nothing', 'archie', 'It was nothing. Though I may tell my nan it was rather heroic.', 'Não foi nada. Se bem que vou contar para a minha avó que foi bem heroico.'),
  ],
}
