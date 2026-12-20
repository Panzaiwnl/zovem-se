import place from '../../../assets/scenes/marseille-cozinha.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const prato: Episode = {
  id: 'marseille-09',
  number: 9,
  title: { 'pt-BR': 'O prato deu errado!', 'fr-FR': 'Le plat raté' },
  place: 'A cozinha do bistrô',
  picture: { image: place },
  situation: 'prato',
  vocabulary: {
    'pt-fr': [
      "Qu'est-ce qui se passe ?",
      'Au secours !',
      'Ça brûle !',
      'Du calme !',
      'Je suis désolé.',
      'Je ne suis pas fâché.',
      "J'ai honte.",
      "Tu peux m'aider ?",
      "Ce n'est pas grave.",
      'On recommence ?',
      'Je suis trop content !',
    ],
    'fr-pt': [
      'O que tá acontecendo?',
      'Socorro!',
      'Tá queimando!',
      'Calma!',
      'Desculpa!',
      'Eu não tô bravo.',
      'Você pode me ajudar?',
      'Não tem problema.',
      'Vamos começar de novo?',
      'Tô orgulhoso de você!',
      'Tô feliz demais!',
    ],
  },
  steps: [
    tell(
      'smoke',
      'Cinco minutos sozinho, uma mensagem no celular, e a panela virou fumaça. Quando o Rémy voltou, eu estava abanando o fogão com o caderno da avó dele.',
      'Je suis revenu au bout de cinq minutes. La cuisine était pleine de fumée, et Julian éventait la casserole avec le cahier de ma grand-mère.',
    ),
    say('happened', 'remy', "Qu'est-ce qui se passe ?!", 'O que tá acontecendo?!'),
    say('help', 'julian', 'Au secours ! Ça brûle !', 'Socorro! Tá queimando!'),
    say('calm', 'remy', 'Du calme ! Éteins le feu !', 'Calma! Desliga o fogo!'),
    say('sorry', 'julian', 'Je suis désolé... Je suis nul en cuisine.', 'Desculpa... Eu sou péssimo na cozinha.'),
    note(
      'sorry-note',
      '“Pardon” é para esbarrões e coisas pequenas. Para pedir desculpa de verdade, diga “je suis désolé”.',
      "« Desculpa » sert à s'excuser pour presque tout. « Foi mal » dit la même chose entre amis, pour une petite faute.",
    ),
    say('angry-no', 'remy', 'Mais non ! Je ne suis pas fâché.', 'Que nada! Eu não tô bravo.'),
    ask('feel', 'pt-fr', {
      speaker: 'remy',
      said: ['Tu es triste ?', 'Você tá triste?'],
      prompt: 'Você está com vergonha, não triste. O que diz?',
      options: [
        ["Non, j'ai honte.", 'Não, tô com vergonha.'],
        ['Oui, je suis content.', 'Sim, tô contente.', '“Content” é contente. Com a panela queimada?'],
        ["Non, j'ai sommeil.", 'Não, tô com sono.', "“J'ai sommeil” é “estou com sono”."],
      ],
      cards: ["J'ai honte."],
    }),
    ask('feel-pt', 'fr-pt', {
      speaker: 'julian',
      said: ['Tu es fâché contre moi ?', 'Você tá bravo comigo?'],
      prompt: 'Tu es surpris, mais pas fâché. Rassure-le.',
      options: [
        ['Oui, je suis fâché.', 'Sim, eu tô bravo.', 'Le pauvre ! Ça veut dire « oui, je suis fâché ».'],
        ['Non, je ne suis pas fâché.', 'Não, eu não tô bravo.'],
        ["Non, j'ai sommeil.", 'Não, eu tô com sono.', '« Com sono » veut dire que tu as sommeil.'],
      ],
      cards: ['Eu não tô bravo.'],
    }),
    say('can-you', 'julian', "Tu peux m'aider ?", 'Você pode me ajudar?'),
    say('of-course', 'remy', "Bien sûr ! Ce n'est pas grave.", 'Claro! Não tem problema.'),
    tell(
      'first-burn',
      'Ele me contou que, aos doze anos, queimou o almoço de domingo da família inteira. A avó só disse: “Agora você é cozinheiro.”',
      'Je lui ai raconté mon premier désastre : le repas du dimanche, brûlé, devant toute la famille. Ma grand-mère avait dit : « Maintenant, tu es cuisinier. »',
    ),
    say('again', 'remy', 'On recommence ensemble ?', 'Vamos começar de novo, juntos?'),
    say('try', 'julian', 'Oui ! Cette fois, je fais attention.', 'Vamos! Dessa vez eu presto atenção.'),
    tell(
      'second-try',
      'A segunda ratatouille saiu torta, meio salgada e maravilhosa. Comemos direto da panela, de pé.',
      "La deuxième était un peu trop salée, mais on l'a mangée debout, à même la casserole. Il n'en est rien resté.",
    ),
    say('proud', 'remy', 'Je suis fier de toi !', 'Tô orgulhoso de você!'),
    say('happy', 'julian', 'Je suis trop content !', 'Tô feliz demais!'),
  ],
}
