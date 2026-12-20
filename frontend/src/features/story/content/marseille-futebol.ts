import place from '../../../assets/scenes/marseille-futebol.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const futebol: Episode = {
  id: 'marseille-12',
  number: 12,
  title: { 'pt-BR': 'Dia de futebol', 'fr-FR': 'Jour de match' },
  place: 'O terraço do bar',
  picture: { image: place },
  situation: 'futebol',
  vocabulary: {
    'pt-fr': [
      'Tu aimes le foot ?',
      "J'adore !",
      'tous les dimanches',
      'Tu es pour quelle équipe ?',
      'Je suis pour Marseille !',
      'Je regarde le match avec mes amis.',
      'Ça commence !',
      'On boit quelque chose ?',
      'tout le monde',
      'Je suis gardien.',
      'Je suis trop nerveux !',
    ],
    'fr-pt': [
      'Você gosta de futebol?',
      'Eu jogo todo domingo.',
      'Você torce pra que time?',
      'Eu torço pra Marselha!',
      'Eu vejo o jogo com meus amigos.',
      'às nove horas',
      'Vamos beber alguma coisa?',
      'pra todo mundo',
      'Eu sou goleiro.',
      'Vai começar!',
      'Tô nervoso demais!',
    ],
  },
  steps: [
    tell(
      'match-day',
      'Sábado, a cidade amanheceu azul e branca. O Rémy fechou a cozinha mais cedo, coisa que, segundo ele, só acontece em dia de jogo. Ou de casamento.',
      "Samedi, jour de match ! J'ai fermé la cuisine plus tôt. Julian croyait que seuls les Brésiliens devenaient fous pour un ballon. J'avais hâte de lui prouver le contraire.",
    ),
    say('like', 'remy', 'Tu aimes le foot ?', 'Você gosta de futebol?'),
    say('love', 'julian', "J'adore ! Je joue tous les dimanches à Rio.", 'Adoro! Eu jogo todo domingo no Rio.'),
    say('team', 'remy', 'Tu es pour quelle équipe ?', 'Você torce pra que time?'),
    note(
      'like-f',
      "Para falar de gostos, vá subindo: “j'aime bien” é gosto, “j'aime beaucoup” é gosto muito, e “j'adore”, adoro. Com pessoas, “je t'aime” é “eu te amo”.",
      'Pour parler de ses goûts : « eu gosto de », « eu gosto muito de », « eu adoro ». Et pour son équipe, un verbe exprès : « torcer pra ».',
    ),
    say('today', 'julian', "Aujourd'hui, je suis pour Marseille !", 'Hoje eu torço pra Marselha!'),
    ask('weekend', 'pt-fr', {
      speaker: 'remy',
      said: ["Qu'est-ce que tu fais le week-end ?", 'O que você faz no fim de semana?'],
      prompt: 'Você vê o jogo com os amigos. O que diz?',
      options: [
        ['Je regarde le match avec mes amis.', 'Eu vejo o jogo com meus amigos.'],
        ['Je regarde le match avec tes amis.', 'Eu vejo o jogo com teus amigos.', 'Quase! “Tes” é “teus”. Os seus são “mes”.'],
        ['Je mange le match.', 'Eu como o jogo.', '“Mange” é “como”. Nem com muita fome!'],
      ],
      cards: ['Je regarde le match avec mes amis.'],
    }),
    ask('weekend-pt', 'fr-pt', {
      speaker: 'julian',
      said: ["Qu'est-ce que tu fais le week-end ?", 'O que você faz no fim de semana?'],
      prompt: 'Tu regardes le match avec tes amis. Que réponds-tu ?',
      options: [
        ['Je regarde le match avec tes amis.', 'Eu vejo o jogo com seus amigos.', '« Seus », ce sont les siens. Les tiens, quand tu parles de toi, sont « meus ».'],
        ['Je regarde le match avec mes amis.', 'Eu vejo o jogo com meus amigos.'],
        ['Je mange le match.', 'Eu como o jogo.', '« Como » vient de « comer » : manger. Même avec faim, non !'],
      ],
      cards: ['Eu vejo o jogo com meus amigos.'],
    }),
    say('watch', 'remy', 'Le match commence à neuf heures.', 'O jogo começa às nove horas.'),
    say('drink', 'julian', 'On boit quelque chose ?', 'Vamos beber alguma coisa?'),
    say('snacks', 'remy', 'Oui, et des olives pour tout le monde !', 'Vamos, e azeitona pra todo mundo!'),
    say('play-you', 'julian', 'Tu joues aussi ?', 'Você também joga?'),
    say('goalkeeper', 'remy', 'Je suis gardien. Je la vois venir, moi !', 'Eu sou goleiro. Eu vejo a bola chegar!'),
    note(
      'pronoun',
      'Para não repetir a palavra, o francês põe “le”, “la” ou “les” antes do verbo: “je vois la balle” vira “je la vois”.',
      'Pour ne pas répéter un mot, les Brésiliens utilisent souvent « ele » ou « ela » après le verbe, ou le laissent tomber : « Eu vejo ela », « Eu vejo ».',
    ),
    tell(
      'song',
      'Antes do jogo, o bar inteiro cantou. Eu não sabia a letra, então cantei só o final das palavras, bem alto. Ninguém percebeu. Ou fingiram bem.',
      "Tout le bar a chanté. Julian ne connaissait pas les paroles, alors il a chanté uniquement les fins de mots, très fort. Mon cousin l'a adopté sur-le-champ.",
    ),
    say('starts', 'remy', 'Chut ! Ça commence !', 'Psiu! Vai começar!'),
    say('nervous', 'julian', 'Je suis trop nerveux !', 'Tô nervoso demais!'),
  ],
}
