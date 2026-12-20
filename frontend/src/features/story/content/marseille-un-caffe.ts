import place from '../../../assets/scenes/marseille-bistro.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const unCaffe: Episode = {
  id: 'marseille-05',
  number: 5,
  title: { 'pt-BR': 'Um café, por favor', 'fr-FR': "Un café, s'il vous plaît" },
  place: 'O bistrô do Rémy',
  picture: { image: place },
  situation: 'un_caffe',
  vocabulary: {
    'pt-fr': [
      'Vous désirez ?',
      "Un café, s'il vous plaît.",
      'autre chose',
      'Je vais prendre un croissant.',
      'Sur place ou à emporter ?',
      "un verre d'eau",
      "C'est bon !",
      "C'est délicieux !",
      'Où sont les toilettes ?',
      'Au fond, à droite.',
      "Plus lentement, s'il te plaît.",
    ],
    'fr-pt': [
      'O que vai querer?',
      'Um café, por favor.',
      'mais alguma coisa',
      'Vou querer um pão de queijo.',
      'Pra comer aqui ou pra viagem?',
      "um copo d'água",
      'Tá gostoso!',
      'Tá uma delícia!',
      'Onde fica o banheiro?',
      'No fundo, à direita.',
      'Mais devagar, por favor.',
    ],
  },
  steps: [
    tell(
      'first-time',
      'O bistrô do Rémy tem seis mesas, um balcão azul e cheiro de café. Ele tirou o meu pedido do jeito mais difícil possível: fingindo que não me conhecia.',
      "J'ai fait asseoir Julian au comptoir et j'ai joué au serveur qui ne le connaît pas. Après son café, on a échangé les rôles : lui au comptoir d'un bar de Rio, moi client.",
    ),
    say('welcome', 'remy', 'Bonjour, monsieur ! Vous désirez ?', 'Bom dia, senhor! O que vai querer?'),
    say('coffee', 'julian', "Un café, s'il vous plaît.", 'Um café, por favor.'),
    note(
      'coffee-note',
      'Se você pedir “un café”, vem um expresso pequeno. Para café com leite, peça “un café crème” ou “un crème”.',
      "À Rio, « um café » est petit et souvent déjà sucré. Le petit noir du comptoir s'appelle « cafezinho », et on en offre partout.",
    ),
    say('else', 'remy', 'Vous désirez autre chose ?', 'Vai querer mais alguma coisa?'),
    ask('croissant', 'pt-fr', {
      speaker: 'remy',
      said: ['Vous désirez autre chose ?', 'Vai querer mais alguma coisa?'],
      prompt: 'Você quer um croissant. Como pede?',
      options: [
        ["L'addition, s'il vous plaît.", 'A conta, por favor.', 'Isso pede a conta. Você ainda não comeu!'],
        ['Je suis un croissant.', 'Eu sou um croissant.', 'Cuidado: isso é “eu sou um croissant”.'],
        ['Je vais prendre un croissant.', 'Vou querer um croissant.'],
      ],
      cards: ['Je vais prendre un croissant.'],
    }),
    ask('bread', 'fr-pt', {
      speaker: 'julian',
      said: ['Vous désirez autre chose ?', 'Vai querer mais alguma coisa?'],
      prompt: 'Tu veux un pain au fromage, la spécialité du comptoir. Que dis-tu ?',
      options: [
        ['Je vais prendre un pain au fromage.', 'Vou querer um pão de queijo.'],
        ["L'addition, s'il vous plaît.", 'A conta, por favor.', "Déjà ? Tu viens d'arriver !"],
        ['Je suis un pain au fromage.', 'Eu sou um pão de queijo.', 'Attention : ça veut dire « je suis un pain au fromage ».'],
      ],
      cards: ['Vou querer um pão de queijo.'],
    }),
    say('takeaway', 'remy', 'Sur place ou à emporter ?', 'Pra comer aqui ou pra viagem?'),
    say('here', 'julian', "Sur place. Et un verre d'eau, s'il vous plaît.", "Pra comer aqui. E um copo d'água, por favor."),
    tell(
      'silence',
      'O croissant quebrou em mil pedaços na minha camisa. O Rémy continuou sério por uns dez segundos. Depois não aguentou.',
      "Julian avait des miettes partout. J'ai essayé de rester sérieux, mais un vrai serveur marseillais finit toujours par rire avec ses clients.",
    ),
    say('good', 'remy', "Alors, c'est bon ?", 'E aí, tá gostoso?'),
    say('delicious', 'julian', "C'est délicieux ! Où sont les toilettes ?", 'Tá uma delícia! Onde fica o banheiro?'),
    say('toilets', 'remy', 'Au fond, à droite.', 'No fundo, à direita.'),
    say('sorry', 'julian', "Pardon ? Plus lentement, s'il te plaît.", 'Como? Mais devagar, por favor.'),
    say('repeat', 'remy', 'Au fond... à droite !', 'No fundo... à direita!'),
    tell(
      'next',
      '“Plus lentement” virou a minha frase preferida. Com ela, dá para sobreviver em qualquer lugar. Só faltava aprender a pagar.',
      "« Mais devagar » : voilà la phrase qui va me sauver la vie à Rio. Il ne me manquait plus qu'à savoir demander l'addition.",
    ),
  ],
}
