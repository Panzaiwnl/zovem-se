import place from '../../../assets/scenes/marseille-mercado.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const numeros: Episode = {
  id: 'marseille-04',
  number: 4,
  title: { 'pt-BR': 'Quanto custa?', 'fr-FR': "C'est combien ?" },
  place: 'Noailles',
  picture: { image: place },
  situation: 'numeros',
  vocabulary: {
    'pt-fr': [
      "Je voudrais des tomates, s'il vous plaît.",
      'Ça coûte combien ?',
      'Trois euros le kilo.',
      "Deux kilos, s'il vous plaît.",
      'un peu de persil',
      'dix, vingt, trente',
      'quarante, cinquante',
      "C'est trop cher !",
      'Vous faites un prix ?',
      'En espèces.',
      'par carte',
      'Voilà !',
    ],
    'fr-pt': [
      'Eu queria uns tomates, por favor.',
      'Quanto custa?',
      'Três euros o quilo.',
      'Dois quilos, por favor.',
      'um pouco de salsinha',
      'dez, vinte, trinta',
      'quarenta, cinquenta',
      'Tá muito caro!',
      'Faz um desconto?',
      'Em dinheiro.',
      'no cartão',
      'Aqui está!',
    ],
  },
  steps: [
    tell(
      'stall',
      'O Rémy cruzou os braços e deu um passo para trás. Era a minha vez de comprar sozinho. O feirante me olhou, esperando.',
      "J'ai laissé Julian acheter tout seul. Ensuite, il a joué au marchand de Rio pour que je m'entraîne à mon tour.",
    ),
    say('go', 'remy', "Vas-y, c'est à toi !", 'Vai lá, é a sua vez!'),
    say('tomatoes', 'julian', "Bonjour, je voudrais des tomates, s'il vous plaît.", 'Bom dia, eu queria uns tomates, por favor.'),
    note(
      'polite',
      "“Je voudrais” é “eu queria”: bem mais educado do que “je veux”. Com desconhecidos, é “s'il vous plaît”; com amigos, “s'il te plaît”.",
      '« Eu queria » est poli, comme « je voudrais ». « Por favor » marche avec tout le monde, car le portugais de Rio ne fait pas la différence entre tu et vous.',
    ),
    ask('price', 'pt-fr', {
      speaker: 'remy',
      said: ['Demande le prix !', 'Pergunta o preço!'],
      prompt: 'Como se pergunta quanto custa?',
      options: [
        ["Qu'est-ce que c'est ?", 'O que é isso?', 'Isso pergunta o que é. Você quer saber o preço.'],
        ['Ça coûte combien ?', 'Quanto custa?'],
        ["C'est trop cher !", 'Tá muito caro!', 'Calma, você ainda nem sabe o preço!'],
      ],
      cards: ['Ça coûte combien ?'],
    }),
    ask('price-pt', 'fr-pt', {
      speaker: 'julian',
      said: ['Demande le prix en portugais !', 'Pergunta o preço em português!'],
      prompt: 'Comment demande-t-on le prix ?',
      options: [
        ["Qu'est-ce que c'est ?", 'O que é isso?', "Ça, c'est pour demander ce que c'est."],
        ["C'est trop cher !", 'Tá muito caro!', 'Attends de connaître le prix avant de te plaindre !'],
        ['Combien ça coûte ?', 'Quanto custa?'],
      ],
      cards: ['Quanto custa?'],
    }),
    say('kilo', 'remy', 'Trois euros le kilo. Tu en veux combien ?', 'Três euros o quilo. Você quer quantos?'),
    say('two', 'julian', "Deux kilos, s'il vous plaît. Et un peu de persil.", 'Dois quilos, por favor. E um pouco de salsinha.'),
    say('numbers', 'remy', 'Dix, vingt, trente : répète !', 'Dez, vinte, trinta: repete!', 'pt-fr'),
    say('numbers-try', 'julian', 'Dix, vingt, trente, quarante, cinquante !', 'Dez, vinte, trinta, quarenta, cinquenta!', 'pt-fr'),
    say('numbers-pt', 'julian', 'Dix, vingt, trente : répète !', 'Dez, vinte, trinta: repete!', 'fr-pt'),
    say('numbers-pt-try', 'remy', 'Dix, vingt, trente, quarante, cinquante !', 'Dez, vinte, trinta, quarenta, cinquenta!', 'fr-pt'),
    say('olives', 'remy', 'Et les olives ? Huit euros !', 'E as azeitonas? Oito euros!'),
    say('expensive', 'julian', "C'est trop cher ! Vous faites un prix ?", 'Tá muito caro! Faz um desconto?'),
    tell(
      'laugh',
      'O feirante riu, colocou um punhado de azeitonas a mais e me chamou de “mon grand”. O Rémy bateu palmas como se fosse gol.',
      "J'ai ri si fort que le marchand nous a donné une poignée d'olives en plus. Avec un « faz um desconto? » bien placé, j'étais prêt pour les marchés de Rio.",
    ),
    say('card', 'remy', 'Tu paies en espèces ou par carte ?', 'Vai pagar em dinheiro ou no cartão?'),
    say('cash', 'julian', 'En espèces. Voilà !', 'Em dinheiro. Aqui está!'),
    note(
      'seventy',
      'Guarde os números estranhos: 70 é “soixante-dix”, ou seja, sessenta e dez. 80 é “quatre-vingts”, quatro vintes.',
      'Bonne nouvelle : en portugais, 70, 80 et 90 sont simples, « setenta », « oitenta », « noventa ». Pas de soixante-dix ni de quatre-vingt-dix !',
    ),
  ],
}
