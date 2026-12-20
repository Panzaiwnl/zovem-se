import place from '../../../assets/scenes/marseille-passeio.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const lugar: Episode = {
  id: 'marseille-10',
  number: 10,
  title: { 'pt-BR': 'As ruas do Le Panier', 'fr-FR': 'Les rues du Panier' },
  place: 'Le Panier',
  picture: { image: place },
  situation: 'lugar',
  vocabulary: {
    'pt-fr': [
      'Tu habites où ?',
      "J'habite près d'ici.",
      'Où est le chat ?',
      'sur le mur',
      'en bas',
      "derrière l'église",
      'Il y a une boulangerie ?',
      'en face de la place',
      'à côté du café',
      "C'est magnifique !",
      'le vieux quartier',
    ],
    'fr-pt': [
      'Onde você mora?',
      'Eu moro aqui perto.',
      'Cadê o gato?',
      'em cima do muro',
      'lá embaixo',
      'atrás da igreja',
      'Tem uma padaria?',
      'em frente à praça',
      'do lado do café',
      'É lindo!',
      'o bairro antigo',
    ],
  },
  steps: [
    tell(
      'hill',
      'Domingo, o bistrô fecha. O Rémy me levou ao Le Panier, o bairro mais antigo da cidade: ladeiras, escadas, roupa no varal e gatos em todas as janelas.',
      "Le dimanche, le bistrot est fermé. J'ai emmené Julian au Panier, le plus vieux quartier de la ville. J'y ai appris à marcher, et j'allais y apprendre à dire où sont les choses.",
    ),
    say('here', 'remy', 'On est dans le Panier, le vieux quartier.', 'A gente tá no Panier, o bairro antigo.'),
    say('pretty', 'julian', "C'est magnifique ! Où est la mer ?", 'É lindo! Onde tá o mar?'),
    say('below', 'remy', "En bas, derrière l'église.", 'Lá embaixo, atrás da igreja.'),
    note(
      'places-f',
      'Guarde em pares: “devant” é na frente e “derrière”, atrás; “sur” é em cima e “sous”, embaixo. “À côté de” é do lado de.',
      "En portugais, « em » se colle à l'article : « em » + « o » = « no », « em » + « a » = « na ». Donc « no bairro », « na rua ». C'est pareil avec « de » : « do », « da ».",
    ),
    say('live', 'julian', 'Tu habites où ?', 'Onde você mora?'),
    say('near', 'remy', "J'habite près d'ici, au-dessus de la boulangerie.", 'Eu moro aqui perto, em cima da padaria.'),
    ask('cat', 'pt-fr', {
      speaker: 'remy',
      said: ['Où est le chat ?', 'Cadê o gato?'],
      prompt: 'O gato está em cima do muro. O que você diz?',
      options: [
        ['Il est sous le mur.', 'Ele tá embaixo do muro.', '“Sous” é embaixo. Repare: muda uma letra só.'],
        ['Il est sur le mur.', 'Ele tá em cima do muro.'],
        ['Il est dans le mur.', 'Ele tá dentro do muro.', '“Dans” é dentro. Coitado do gato!'],
      ],
      cards: ['Où est le chat ?', 'sur le mur'],
    }),
    ask('cat-pt', 'fr-pt', {
      speaker: 'julian',
      said: ['Où est le chat ?', 'Cadê o gato?'],
      prompt: 'Le chat est assis au-dessus du mur. Que dis-tu ?',
      options: [
        ['Il est sous le mur.', 'Ele tá embaixo do muro.', '« Embaixo » veut dire « en dessous ».'],
        ['Il est dans le mur.', 'Ele tá dentro do muro.', '« Dentro » veut dire « dedans ». Pauvre chat !'],
        ['Il est sur le mur.', 'Ele tá em cima do muro.'],
      ],
      cards: ['Cadê o gato?', 'em cima do muro'],
    }),
    say('bakery', 'julian', "Il y a une boulangerie ? J'ai faim !", 'Tem uma padaria? Tô com fome!'),
    say('opposite', 'remy', 'Oui, en face de la place, à côté du café.', 'Tem, em frente à praça, do lado do café.'),
    tell(
      'grandma-door',
      'Numa porta azul, ele parou e ficou quieto. Era a antiga casa da avó. Ele bateu duas vezes na madeira, como quem cumprimenta alguém.',
      "Devant une porte bleue, je me suis arrêté. C'était la maison de ma grand-mère. Julian n'a rien dit, il a juste posé la main sur mon épaule.",
    ),
    say('grandma', 'remy', 'Ma grand-mère habitait ici, au premier étage.', 'Minha avó morava aqui, no primeiro andar.'),
    say('street', 'julian', "C'est une belle rue. On s'assoit là ?", 'É uma rua bonita. Vamos sentar ali?'),
    say('yes', 'remy', "Oui, sur les marches, à l'ombre.", 'Vamos, nos degraus, na sombra.'),
    tell(
      'game',
      'Sentados na escada, inventamos um jogo: um escondia uma moeda, o outro tinha que adivinhar onde, só perguntando. Eu perdi três vezes.',
      "Sur les marches, on a joué à cacher une pièce. Il fallait deviner l'endroit en posant des questions en portugais. J'ai gagné trois fois. « Embaixo do chapéu », c'était facile.",
    ),
  ],
}
