import camden from '../../../assets/scenes/london-camden.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const shopping: Episode = {
  id: 'london-compras',
  number: 13,
  title: { 'pt-BR': 'It’s… very you' },
  place: 'Camden Market',
  picture: { image: camden, from: 8 },
  situation: 'compras',
  vocabulary: {
    'pt-en': [
      'How much is this?',
      'Can I pay by card?',
      'Have you got a smaller size?',
      "I'm just looking, thanks.",
      'Can I try it on?',
      "That's a bit pricey.",
      'Do you need a bag?',
      "Where's the nearest supermarket?",
    ],
  },
  steps: [
    tell(
      'saturday',
      'Sábado. Julian cumpriu a promessa e voltou a Camden, agora com tempo, algum dinheiro e o Archie, que veio “só para supervisionar”.',
    ),
    tell('seller', 'Na primeira barraca, um vendedor já vem para cima deles com três camisetas na mão.'),
    ask('just-looking', {
      speaker: 'julian',
      said: ['Hmm…', 'Hmm…'],
      prompt: 'Julian ainda não quer comprar nada. Como ele diz isso com educação?',
      answerIn: 'target',
      options: [
        ["I'm just looking, thanks.", 'Só estou olhando, obrigado.'],
        ['Leave me alone!', 'Me deixa em paz!', 'Grosso demais para um vendedor que só quer ajudar.'],
        ['Can I pay by card?', 'Posso pagar com cartão?', 'Isso é para quem já vai comprar.'],
      ],
      cards: ["I'm just looking, thanks."],
    }),
    say('approves', 'archie', 'Very good. Firm, but polite.', 'Muito bem. Firme, mas educado.'),
    tell(
      'love-at-first-sight',
      'Duas barracas depois, Julian para. Na arara, uma camiseta psicodélica: espirais roxas, laranja e verde-limão, e um gato de óculos escuros no meio. É amor à primeira vista.',
    ),
    say('how-much', 'julian', 'Excuse me, how much is this?', 'Com licença, quanto custa isso?'),
    tell('price', 'A vendedora diz que custa trinta libras. Julian faz uma careta.'),
    say('pricey', 'julian', "Thirty quid? That's a bit pricey.", 'Trinta libras? Está meio caro.'),
    note(
      'pricey-note',
      'O britânico suaviza tudo. “A bit pricey” pode querer dizer “um pouco caro” ou “um absurdo”. Com o mesmo tom, a vendedora baixa para vinte e cinco.',
    ),
    ask('what-pricey', {
      speaker: 'julian',
      said: ["That's a bit pricey.", 'Está meio caro.'],
      prompt: 'O que o Julian disse sobre o preço?',
      answerIn: 'base',
      options: [
        ["That's a bit pricey.", 'Que está meio caro.'],
        ["That's a bargain.", 'Que está barato.', 'Ao contrário: “pricey” é caro.'],
        ["That's a bit small.", 'Que é meio pequena.', '“Pricey” fala do preço, não do tamanho.'],
      ],
      cards: ["That's a bit pricey."],
    }),
    say('try-on', 'julian', 'Can I try it on?', 'Posso provar?'),
    tell('too-big', 'Julian sai do provador de trás de uma cortina. A camiseta vai até os joelhos.'),
    say('smaller', 'julian', 'Have you got a smaller size?', 'Tem um tamanho menor?'),
    note('have-you-got-note', '“Have you got…?” é o jeito bem britânico de perguntar se a pessoa tem algo.'),
    tell('smaller-one', 'Tem. Julian veste a menor e se vira para o Archie, de braços abertos.'),
    say('what-do-you-think', 'julian', 'Well? What do you think?', 'E aí? O que você acha?'),
    say('very-you', 'archie', "It's… very you.", 'É… a sua cara.'),
    note(
      'very-you-note',
      'Quando um britânico não gosta de algo, ele raramente diz “não”. “It’s very you”, “it’s interesting” e “it’s brave” costumam querer dizer: eu nunca usaria isso.',
    ),
    ask('what-archie-meant', {
      speaker: 'archie',
      said: ["It's… very you.", 'É… a sua cara.'],
      prompt: 'O que o Archie quis dizer de verdade?',
      answerIn: 'base',
      options: [
        ["It's perfect.", 'Que ficou perfeita.', 'Era o que o Julian queria ouvir. Mas a pausa diz outra coisa.'],
        ["I'd never wear it.", 'Que ele nunca usaria aquilo.'],
        ["It's too big.", 'Que ficou grande.', 'Essa já é a menor, e serviu.'],
      ],
      cards: [],
    }),
    say('taking-it', 'julian', "Thanks, mate! I'm taking it. Can I pay by card?", 'Valeu, cara! Vou levar. Posso pagar com cartão?'),
    tell('card', 'Pode. A vendedora passa o cartão e pergunta mais uma coisa. Julian olha para o Archie.'),
    ask('bag', {
      speaker: 'archie',
      said: ['She asked: "Do you need a bag?"', 'Ela perguntou: “Vai querer sacola?”'],
      prompt: 'Julian vai sair vestindo a camiseta. O que ele responde?',
      answerIn: 'target',
      options: [
        ["No, thanks. I'm wearing it.", 'Não, obrigado. Já vou com ela.'],
        ['Yes, a smaller size.', 'Sim, um tamanho menor.', 'Ela perguntou da sacola, não do tamanho.'],
        ["I'm lost.", 'Estou perdido.', 'Isso é “estou perdido”. Ela perguntou se ele quer sacola.'],
      ],
      cards: ['Do you need a bag?'],
    }),
    note('bag-note', '“Do you need a bag?” é pergunta certa em toda loja: a sacola costuma ser cobrada.'),
    tell(
      'waistcoat',
      'Na barraca ao lado, o Archie para diante de um colete de tweed antigo, marrom, com botões de osso. Ele passa a mão no tecido devagar.',
    ),
    say('very-you-back', 'julian', "Go on, Archie. It's… very you.", 'Vai, Archie. É… a sua cara.'),
    say('sincerely', 'archie', 'Do you mean that sincerely?', 'Você está falando sério?'),
    say('yes', 'julian', 'Completely. For you, that is a compliment.', 'Totalmente. Para você, isso é um elogio.'),
    tell('hungry', 'Os dois saem com as compras: Julian de camiseta psicodélica, Archie com o colete dobrado no braço. E com fome.'),
    ask('supermarket', {
      speaker: 'julian',
      said: ["I'm starving, and I'm skint now.", 'Tô morrendo de fome, e agora tô duro.'],
      prompt: 'Julian quer comprar um sanduíche barato. O que ele pergunta?',
      answerIn: 'target',
      options: [
        ["Where's the nearest supermarket?", 'Onde fica o mercado mais perto?'],
        ["Where's the nearest Tube station?", 'Onde fica a estação de metrô mais perto?', 'Ele quer comida, não metrô.'],
        ['Have you got a smaller size?', 'Tem um tamanho menor?', 'Isso é para roupa.'],
      ],
      cards: ["Where's the nearest supermarket?"],
    }),
    say(
      'meal-deal',
      'archie',
      'Round the corner. A sarnie, crisps and a drink, all for a few quid. The meal deal: a British institution.',
      'Ali na esquina. Sanduíche, batatinha e bebida por umas poucas libras. O “meal deal”: uma instituição britânica.',
    ),
  ],
}
