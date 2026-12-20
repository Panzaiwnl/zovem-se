import place from '../../../assets/scenes/marseille-futebol.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const girias: Episode = {
  id: 'marseille-13',
  number: 13,
  title: { 'pt-BR': 'Que golaço!', 'fr-FR': 'Quel but !' },
  place: 'O terraço do bar',
  picture: { image: place },
  situation: 'girias',
  vocabulary: {
    'pt-fr': [
      'Allez !',
      'Oh là là !',
      'Il est fada !',
      'Peuchère !',
      'Quel but !',
      "T'as vu ça ?",
      "C'est un truc de ouf !",
      "C'est trop bien !",
      'On a gagné !',
      "T'inquiète !",
      'Je kiffe cette ville !',
    ],
    'fr-pt': [
      'Corre!',
      'Nossa!',
      'Foi por pouco!',
      'Coitado!',
      'Que golaço!',
      'Você viu isso?',
      'Maneiro demais!',
      'A gente ganhou!',
      'Relaxa!',
      'Fala, mermão!',
      'Beleza?',
    ],
  },
  steps: [
    tell(
      'second-half',
      'Segundo tempo, zero a zero. O Rémy já tinha brigado com a televisão, com o juiz e com um guardanapo. E foi aí que eu aprendi o francês que não está nos livros.',
      "Deuxième mi-temps, zéro à zéro. J'avais déjà crié sur l'arbitre, sur la télé et sur une serviette en papier. Julian, lui, m'apprenait le portugais qu'on ne trouve pas dans les livres.",
    ),
    say('go', 'remy', 'Allez ! Allez ! Cours !', 'Vai! Vai! Corre!'),
    say('so-close', 'julian', "Oh là là ! C'était tout près !", 'Nossa! Foi por pouco!'),
    say('blind', 'remy', 'Il est fada, cet arbitre !', 'Esse juiz é doido!'),
    note(
      'local-f',
      '“Fada” é bem de Marselha: quer dizer doido, quase sempre com carinho. “Peuchère” também é do sul: é um “coitado!”. Em Paris, as duas soam engraçadas.',
      '« Coé » et « mermão » sont très cariocas : le premier salue, le second vient de « meu irmão », mon frère. Garde-les pour les amis. À São Paulo, ils feraient sourire.',
    ),
    say('pity', 'remy', 'Peuchère, le gardien est par terre !', 'Coitado, o goleiro tá no chão!', 'pt-fr'),
    say('pity-pt', 'julian', 'Le pauvre, le gardien est par terre !', 'Coitado, o goleiro tá no chão!', 'fr-pt'),
    tell(
      'goal',
      'Aos quarenta e quatro minutos, a bola bateu na trave, voltou, e alguém chutou de longe. Por um segundo, a praça inteira ficou muda.',
      "À la quarante-quatrième minute, le ballon a touché le poteau, puis quelqu'un a tiré de loin. Pendant une seconde, plus un bruit sur la place.",
    ),
    say('goal-shout', 'remy', 'But ! Quel but !', 'Gol! Que golaço!'),
    ask('react', 'pt-fr', {
      speaker: 'remy',
      said: ["T'as vu ça ?!", 'Você viu isso?!'],
      prompt: 'Você achou incrível. Como reage entre amigos?',
      options: [
        ["C'est dommage.", 'Que pena.', "“C'est dommage” é “que pena”. Foi gol nosso!"],
        ["C'est un truc de ouf !", 'Que coisa de louco!'],
        ['Je vous en prie, monsieur.', 'Não há de quê, senhor.', 'Muito formal, e responde a um “obrigado”.'],
      ],
      cards: ["C'est un truc de ouf !"],
    }),
    ask('react-pt', 'fr-pt', {
      speaker: 'julian',
      said: ["T'as vu ça ?!", 'Você viu isso?!'],
      prompt: 'Tu trouves ça génial. Que dis-tu entre amis ?',
      options: [
        ["C'est dommage.", 'Que pena.', "« Que pena » veut dire « c'est dommage ». Mais on a marqué !"],
        ['Je vous en prie, monsieur.', 'Não há de quê, senhor.', 'Très formel, et ça répond à « merci ».'],
        ["C'est trop cool !", 'Maneiro demais!'],
      ],
      cards: ['Maneiro demais!'],
    }),
    say('crazy', 'julian', "C'est trop bien ! On a gagné !", 'É bom demais! A gente ganhou!'),
    say('street', 'remy', "T'inquiète, frère, ce soir on fait la fête !", 'Relaxa, irmão, hoje a gente vai comemorar!'),
    say('greet', 'julian', 'À Rio, on dit « Fala, mermão! » pour saluer un ami.', 'No Rio, a gente fala “Fala, mermão!” pra cumprimentar um amigo.', 'fr-pt'),
    say('greet-try', 'remy', "Salut, mon frère ! C'est bon ?", 'Fala, mermão! Beleza?', 'fr-pt'),
    say('chill', 'julian', 'Je kiffe cette ville !', 'Eu curto demais essa cidade!', 'pt-fr'),
    say('welcome', 'remy', "T'es un vrai Marseillais, maintenant !", 'Agora você é um marselhês de verdade!', 'pt-fr'),
    tell(
      'party',
      'Um senhor que eu nunca tinha visto me abraçou e me pagou uma limonada. Voltei para o hotel sem voz e com um cachecol que não era meu.',
      "Julian a appris à mon oncle à danser la samba sur une chaise. Moi, j'ai crié « golaço » jusqu'à deux heures du matin. Mes voisins connaissent maintenant ce mot.",
    ),
  ],
}
