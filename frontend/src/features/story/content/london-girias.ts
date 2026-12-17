import rain from '../../../assets/scenes/london-chuva.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const slang: Episode = {
  id: 'london-girias',
  number: 4,
  title: { 'pt-BR': 'Cadê o seu brolly?' },
  place: 'Covent Garden',
  // The faces are near the top of this tall drawing.
  picture: { image: rain, from: 8 },
  situation: 'girias',
  vocabulary: {
    'pt-en': ['Blimey!', 'Mate', 'Brolly', 'Rubbish', 'Proper', 'Innit', 'Bloke', 'Quid', 'Skint', 'Bruv', 'Dodgy', 'Knackered', 'Gutted', 'Sorted', 'Chuffed'],
  },
  steps: [
    tell(
      'sun',
      'Segunda de manhã, céu azul. Julian sai do hostel de camiseta e sem guarda-chuva. Archie tinha avisado, mas ele riu.',
    ),
    tell(
      'storm',
      'Dez minutos depois, cai um temporal. Julian corre até um ponto de ônibus, onde Archie espera, seco, debaixo de um guarda-chuva preto impecável.',
    ),
    say('blimey', 'archie', "Blimey! You're soaked, mate. Where's your brolly?", 'Caramba! Você tá encharcado, amigo. Cadê o seu guarda-chuva?'),
    note(
      'blimey-note',
      '“Blimey!” é o “caramba!” de Londres. E “brolly” é o guarda-chuva, que todo londrino carrega, até com sol.',
    ),
    ask('what-brolly', {
      speaker: 'archie',
      said: ["Where's your brolly?", 'Cadê o seu guarda-chuva?'],
      prompt: 'O que o Archie perguntou?',
      answerIn: 'base',
      options: [
        ["Where's your brother?", 'Cadê o seu irmão?', 'Parece, mas não: “brolly” é o guarda-chuva.'],
        ["Where's your brolly?", 'Cadê o seu guarda-chuva?'],
        ["Where's your jacket?", 'Cadê o seu casaco?', '“Jacket” seria casaco. “Brolly” é o guarda-chuva.'],
      ],
      cards: ['Brolly'],
    }),
    say('rubbish', 'julian', 'It was sunny! This weather is rubbish.', 'Estava sol! Esse tempo é uma porcaria.'),
    say('innit', 'archie', 'Proper rubbish, innit? A typical Monday.', 'Uma porcaria mesmo, né? Segunda típica.'),
    note(
      'weather',
      'Falar do tempo é o esporte nacional: serve para puxar conversa com qualquer um. O “innit” no fim pede que o outro concorde, como o nosso “né?”, e “proper” é “de verdade”, “muito”.',
    ),
    tell('seller', 'Do outro lado da rua, um cara aparece do nada com uma sacola cheia de guarda-chuvas.'),
    say('quid', 'archie', "That bloke's selling brollies. Ten quid, I reckon.", 'Aquele cara tá vendendo guarda-chuva. Dez libras, aposto.'),
    note('quid-note', '“Quid” é libra e não vai para o plural: “ten quid”, nunca “ten quids”. E “bloke” é “cara”, um homem qualquer.'),
    say('skint', 'julian', "Ten quid? I'm skint, bruv. I spent everything on tea.", 'Dez libras? Tô duro, irmão. Gastei tudo em chá.'),
    say(
      'bruv',
      'archie',
      'Bruv? Where did you learn that? Never mind. That brolly looks a bit dodgy anyway.',
      'Irmão? Onde você aprendeu isso? Deixa pra lá. Aquele guarda-chuva parece meio suspeito, de qualquer jeito.',
    ),
    ask('what-skint', {
      speaker: 'julian',
      said: ["I'm skint.", 'Tô duro.'],
      prompt: 'O que o Julian quis dizer?',
      answerIn: 'base',
      options: [
        ["I'm sick.", 'Que está doente.', '“Sick” seria doente. “Skint” é sem um tostão.'],
        ["I'm soaked.", 'Que está encharcado.', 'Encharcado ele está, mas “skint” é estar duro, sem dinheiro.'],
        ["I'm skint.", 'Que está sem dinheiro.'],
      ],
      cards: ['Skint'],
    }),
    tell('bus', 'Chega o ônibus vermelho. Os dois sobem para o andar de cima, a melhor vista de Londres, mesmo embaçada de chuva.'),
    say('knackered', 'julian', "I'm knackered. I ran all the way down the road in the rain.", 'Tô morto. Corri a rua inteira na chuva.'),
    say('gutted', 'archie', "And I'm gutted. My shoes are wet, and they're Italian.", 'E eu tô arrasado. Meu sapato molhou, e é italiano.'),
    note(
      'feelings',
      '“Knackered” é exausto, “gutted” é arrasado com alguma coisa, e “chuffed” é o contrário de “gutted”: todo contente. Tudo dito com a maior calma do mundo.',
    ),
    ask('which-tired', {
      speaker: 'julian',
      said: ["I'm knackered.", 'Tô morto.'],
      prompt: 'O que o Julian quis dizer com “knackered”?',
      answerIn: 'base',
      options: [
        ['Knackered', 'Que está exausto'],
        ['Gutted', 'Que está arrasado', '“Gutted” é arrasado, decepcionado. Foi o Archie, por causa do sapato.'],
        ['Chuffed', 'Que está todo contente', '“Chuffed” é feliz da vida, não cansado.'],
      ],
      cards: ['Knackered', 'Gutted'],
    }),
    tell('sun-again', 'Na terceira parada, a chuva para de repente e o sol volta, como se nada tivesse acontecido.'),
    say(
      'sorted',
      'archie',
      "Right, sorted. I'll buy you a brolly at the next shop. A proper one.",
      'Pronto, resolvido. Te compro um guarda-chuva na próxima loja. Um de verdade.',
    ),
    say('chuffed', 'julian', "Cheers, mate! I'm chuffed.", 'Valeu, amigo! Tô todo feliz.'),
    ask('what-sorted', {
      speaker: 'archie',
      said: ['Right, sorted.', 'Pronto, resolvido.'],
      prompt: 'O que o Archie quis dizer com “sorted”?',
      answerIn: 'base',
      options: [
        ['Sorted.', 'Resolvido, tá tudo certo.'],
        ['Sorry.', 'Desculpa.', 'Parece, mas “sorry” é desculpa. “Sorted” é coisa resolvida.'],
        ['Sort of.', 'Mais ou menos.', '“Sort of” é “mais ou menos”. “Sorted” é resolvido.'],
      ],
      cards: ['Sorted'],
    }),
    tell('shop', 'Na loja, Archie escolhe para o Julian um guarda-chuva preto igual ao dele. Lá fora, o céu já está cinza de novo.'),
  ],
}
