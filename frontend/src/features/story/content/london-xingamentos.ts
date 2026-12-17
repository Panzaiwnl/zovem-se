import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** Only for who chose to see swearing. */
const strong = { profanity: true }

/** A draft: a native speaker still has to review the English. */
export const queueJumper: Episode = {
  id: 'london-xingamentos',
  number: 11,
  title: { 'pt-BR': 'Quem fura a fila' },
  place: 'Columbia Road',
  situation: 'xingamentos',
  vocabulary: {
    'pt-en': [
      'Bloody hell!',
      'Gobsmacked',
      'Muppet',
      'Git',
      'Pillock',
      'Plonker',
      'Taking the piss',
      'Sod off',
      'Bollocks',
      'Wanker',
      'Twat',
    ],
  },
  steps: [
    tell(
      'sunday',
      'Domingo de manhã, na feira de flores de Columbia Road. Julian e Archie estão há quarenta minutos na fila da padaria que, segundo o Archie, faz o melhor pão doce de Londres.',
    ),
    say('worth-it', 'archie', 'Patience, Julian. It is worth every minute.', 'Paciência, Julian. Vale cada minuto.'),
    tell('jumper', 'Faltando duas pessoas para eles, um homem de colete acolchoado passa a fila inteira e para na frente do balcão, mexendo no celular.'),
    say(
      'excuse-me',
      'archie',
      "Excuse me. I'm terribly sorry, but I believe the queue starts back there.",
      'Com licença. Mil desculpas, mas acredito que a fila começa lá atrás.',
    ),
    tell('ignore', 'O homem nem olha para ele.'),
    say('bloody-hell', 'archie', 'Bloody hell!', 'Caramba!'),
    say('gobsmacked', 'julian', "I'm gobsmacked. Archie, you swore!", 'Tô passado. Archie, você falou palavrão!'),
    say(
      'hardly',
      'archie',
      "\"Bloody\" is hardly swearing, Julian. Though my nan wouldn't agree.",
      '“Bloody” não é bem palavrão, Julian. Se bem que minha avó discordaria.',
    ),
    note(
      'bloody-note',
      '“Bloody hell!” é o “caramba!” britânico, mais forte ou mais fraco conforme o tom. Hoje quase ninguém se ofende. E “gobsmacked” é ficar de queixo caído.',
    ),
    ask('what-bloody', {
      speaker: 'archie',
      said: ['Bloody hell!', 'Caramba!'],
      prompt: 'O que o Archie expressou?',
      answerIn: 'base',
      options: [
        ['Bloody hell!', 'Indignação: “caramba!”.'],
        ['Hello!', 'Um cumprimento.', '“Hell” não é “hello”: ele está indignado.'],
        ['Help!', 'Um pedido de ajuda.', 'Ele não pediu ajuda. “Bloody hell!” é “caramba!”.'],
      ],
      cards: ['Bloody hell!'],
    }),
    say('piss', 'julian', 'Is he taking the piss?', 'Ele tá de sacanagem?', strong),
    note(
      'piss-note',
      '“Taking the piss” é tirar sarro, zoar, ou fazer pouco caso, como esse homem. Entre amigos é comum. Com desconhecidos, soa mal.',
      strong,
    ),
    tell('again', 'Archie toca de leve no ombro do homem, que finalmente olha para ele.'),
    say('second-try', 'archie', 'Sir, with the greatest respect: the queue.', 'Senhor, com todo o respeito: a fila.'),
    tell('sod', 'O homem responde com duas palavras e volta para o celular.', strong),
    say('sod-off', 'archie', 'He told me to sod off. Me!', 'Ele mandou eu vazar. Eu!', strong),
    say(
      'bollocks',
      'archie',
      'I beg your pardon, sir, but that is utter bollocks.',
      'Perdão, senhor, mas isso é uma tremenda besteira.',
      strong,
    ),
    note(
      'bollocks-note',
      '“Sod off” é “vaza”, grosseiro. “Bollocks” é besteira, papo furado, e é palavrão: evite em situações formais. O Archie consegue dizer com toda a educação.',
      strong,
    ),
    say('muppet', 'archie', 'What a muppet.', 'Que pateta.'),
    say('more', 'julian', 'Come on, Archie. Git? Pillock? Plonker?', 'Vai, Archie. Mané? Otário? Idiota?'),
    say(
      'choice',
      'archie',
      'A gentleman chooses his words, Julian. He is a pillock. Possibly a plonker. Certainly a git.',
      'Um cavalheiro escolhe as palavras, Julian. Ele é um otário. Talvez um idiota. Com certeza um mané.',
    ),
    note(
      'soft-note',
      '“Muppet”, “git”, “pillock” e “plonker” são xingamentos leves, quase carinhosos entre amigos: bobão, mané, otário. Dá para usar sem arrumar briga.',
    ),
    ask('which-soft', {
      speaker: 'julian',
      said: ['What a…', 'Que…'],
      prompt: 'Julian quer xingar o homem sem pegar pesado. O que ele diz?',
      answerIn: 'target',
      options: [
        ['What a gentleman!', 'Que cavalheiro!', 'Isso seria um elogio, e o homem não merece.'],
        ['What a muppet!', 'Que pateta!'],
        ['What a lovely day!', 'Que dia lindo!', 'Bonito, mas não xinga ninguém.'],
      ],
      cards: ['Muppet'],
    }),
    tell('lady', 'Atrás deles, uma senhora de uns oitenta anos, de chapéu e carrinho de feira, solta dois palavrões em voz alta.', strong),
    say('wanker', 'julian', 'Did that old lady just call him a wanker?', 'Aquela senhora acabou de chamar ele de babaca?', strong),
    say(
      'twat',
      'archie',
      'She did. And a twat. I could not possibly comment.',
      'Chamou. E de otário também. Eu não poderia comentar.',
      strong,
    ),
    note(
      'wanker-note',
      '“Wanker” e “twat” ofendem de verdade: são para reconhecer, não para dizer. Dessa vez, quem falou foi a senhora, e a fila inteira concordou em silêncio.',
      strong,
    ),
    tell(
      'baker',
      'A padeira, que viu tudo, cruza os braços e manda o homem para o fim da fila. Ele vai, vermelho. A fila aplaude, discretamente, como manda a tradição.',
    ),
    ask('what-gobsmacked', {
      speaker: 'julian',
      said: ["I'm gobsmacked.", 'Tô passado.'],
      prompt: 'Como o Julian ficou quando o Archie perdeu a paciência?',
      answerIn: 'base',
      options: [
        ['Gobsmacked.', 'De queixo caído.'],
        ['Hungry.', 'Com fome.', 'Também, depois de quarenta minutos. Mas “gobsmacked” é de queixo caído.'],
        ['Angry.', 'Com raiva.', 'Quem ficou bravo foi o Archie. “Gobsmacked” é boquiaberto.'],
      ],
      cards: ['Gobsmacked'],
    }),
    say('justice', 'archie', 'Justice. And buns. Two each.', 'Justiça. E pão doce. Dois para cada.'),
    say('plonker', 'julian', 'You were brilliant, you plonker.', 'Você foi demais, seu mané.'),
    say('thank-you', 'archie', 'Thank you, Julian. I think.', 'Obrigado, Julian. Eu acho.'),
  ],
}
