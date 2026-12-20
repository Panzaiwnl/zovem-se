import place from '../../../assets/scenes/marseille-passeio.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const transporte: Episode = {
  id: 'marseille-11',
  number: 11,
  title: { 'pt-BR': 'Como chego lá?', 'fr-FR': "Comment j'y vais ?" },
  place: 'Le Panier',
  picture: { image: place },
  situation: 'transporte',
  vocabulary: {
    'pt-fr': [
      'Excusez-moi, où est le port ?',
      'Va tout droit.',
      'Tourne à gauche.',
      'Je tourne à droite.',
      "C'est loin ?",
      'à pied',
      'Quel bus va à la plage ?',
      'un ticket',
      'au prochain arrêt',
      'À quelle heure part le métro ?',
      'On y va !',
    ],
    'fr-pt': [
      'Com licença, onde fica o porto?',
      'Segue em frente.',
      'Vira à esquerda.',
      'Eu viro à direita.',
      'É longe?',
      'a pé',
      'Que ônibus vai pra praia?',
      'uma passagem',
      'no próximo ponto',
      'Que horas sai o metrô?',
      'Vamos nessa!',
    ],
  },
  steps: [
    tell(
      'challenge',
      'O Rémy guardou o celular e o meu mapa no bolso dele. “Missão: chegar ao porto sem ajuda”, ele disse. E saiu andando atrás de mim, assobiando.',
      "J'ai confisqué le plan de Julian : mission, rejoindre le port sans aide. Puis il s'est vengé. Il a dessiné Rio sur une nappe en papier, et c'était à moi de demander mon chemin.",
    ),
    say('excuse', 'julian', 'Excusez-moi, où est le port ?', 'Com licença, onde fica o porto?'),
    say('straight', 'remy', 'Va tout droit, puis tourne à gauche.', 'Segue em frente e depois vira à esquerda.'),
    note(
      'directions',
      'Cuidado com dois sons parecidos: “tout droit” é em frente, e “à droite” é à direita. A diferença está no “t” que soa no fim de “droite”.',
      '« Direita » veut dire droite et « direto », tout droit. Les deux se ressemblent, comme « droite » et « droit » en français. Écoute bien la fin du mot.',
    ),
    say('far', 'julian', "C'est loin ?", 'É longe?'),
    say('ten', 'remy', 'Non, à dix minutes à pied.', 'Não, dez minutos a pé.'),
    ask('turn', 'pt-fr', {
      speaker: 'remy',
      said: ['À la fontaine, tu fais quoi ?', 'Na fonte, você faz o quê?'],
      prompt: 'O porto fica à direita. O que você diz?',
      options: [
        ['Je vais tout droit.', 'Eu sigo em frente.', '“Tout droit” é em frente. Você ia parar na escada.'],
        ['Je tourne à gauche.', 'Eu viro à esquerda.', '“Gauche” é esquerda. O porto fica do outro lado.'],
        ['Je tourne à droite.', 'Eu viro à direita.'],
      ],
      cards: ['Je tourne à droite.'],
    }),
    ask('turn-pt', 'fr-pt', {
      speaker: 'julian',
      said: ['À Copacabana, la plage est à droite. Tu fais quoi ?', 'Em Copacabana, a praia fica à direita. Você faz o quê?'],
      prompt: 'La plage est à droite. Que dis-tu ?',
      options: [
        ['Je tourne à droite.', 'Eu viro à direita.'],
        ['Je vais tout droit.', 'Eu sigo em frente.', '« Em frente » veut dire tout droit.'],
        ['Je tourne à gauche.', 'Eu viro à esquerda.', "« Esquerda », c'est la gauche. Tu t'éloignes de la mer !"],
      ],
      cards: ['Eu viro à direita.'],
    }),
    say('bus', 'julian', 'Quel bus va à la plage ?', 'Que ônibus vai pra praia?'),
    say('bus-83', 'remy', "Le 83. L'arrêt est juste là.", 'O 83. O ponto é logo ali.'),
    say('ticket', 'julian', "Un ticket, s'il vous plaît.", 'Uma passagem, por favor.'),
    say('get-off', 'remy', 'On descend au prochain arrêt.', 'A gente desce no próximo ponto.'),
    tell(
      'wrong-way',
      'Claro que eu errei. Viramos na rua errada e saímos num mirante com a cidade inteira aos nossos pés. O Rémy jurou que tinha sido de propósito.',
      "Je me suis trompé de rue, sur la nappe comme dans la vraie vie. On a fini sur une terrasse, avec toute la ville à nos pieds. J'ai dit que c'était prévu. Il ne m'a pas cru.",
    ),
    say('late', 'julian', 'À quelle heure part le métro ?', 'Que horas sai o metrô?'),
    say('hurry', 'remy', 'Dans cinq minutes. On y va !', 'Em cinco minutos. Vamos nessa!'),
    tell(
      'arrived',
      'Chegamos ao porto suados e rindo. Eu não tinha usado o mapa nem uma vez. Ele me devolveu o papel dobrado: “Agora é lembrança.”',
      "On est arrivés au port en courant. J'ai rendu le plan à Julian : il n'en avait plus besoin. Et moi, j'avais un Rio dessiné au stylo dans ma poche.",
    ),
  ],
}
