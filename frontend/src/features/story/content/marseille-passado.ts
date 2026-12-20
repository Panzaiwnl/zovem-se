import place from '../../../assets/scenes/marseille-calanques.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const passado: Episode = {
  id: 'marseille-15',
  number: 15,
  title: { 'pt-BR': 'A aventura de ontem', 'fr-FR': "L'aventure d'hier" },
  place: 'Calanques',
  picture: { image: place },
  situation: 'passado',
  vocabulary: {
    'pt-fr': [
      'hier soir',
      "Hier, j'ai pris le bus.",
      "J'ai oublié mon sac.",
      "C'est pas vrai !",
      "J'ai couru.",
      "J'ai retrouvé mon sac.",
      'On a beaucoup rigolé.',
      'On a trop mangé !',
      'Je suis tombé.',
      "J'ai bien dormi.",
      "C'était une super journée !",
    ],
    'fr-pt': [
      'ontem à noite',
      'Ontem eu peguei o ônibus.',
      'Eu esqueci minha mochila.',
      'Mentira!',
      'Eu corri.',
      'Eu achei minha mochila.',
      'A gente riu muito.',
      'A gente comeu demais!',
      'Eu caí.',
      'Eu dormi bem.',
      'Foi um dia muito legal!',
    ],
  },
  steps: [
    tell(
      'story-time',
      'Na manhã seguinte, eu quis contar ao Rémy a minha volta para o hotel. O problema é que, até ali, eu só sabia falar do presente.',
      "Le lendemain, Julian avait une aventure à raconter. Une demi-heure plus tard, c'était à moi de la répéter en portugais, du début à la fin.",
    ),
    say('yesterday', 'remy', "Alors, qu'est-ce que tu as fait hier soir ?", 'E aí, o que você fez ontem à noite?'),
    say('bus', 'julian', "Hier, j'ai pris le bus.", 'Ontem eu peguei o ônibus.'),
    say('forgot', 'julian', "J'ai oublié mon sac dans le bus !", 'Eu esqueci minha mochila no ônibus!'),
    note(
      'past-f',
      "O passado do dia a dia tem duas peças: “avoir” no presente e o verbo em “-é”. “J'ai oublié” é “eu esqueci”, “tu as mangé” é “você comeu”.",
      "Au passé, le portugais n'a besoin que d'un mot : « j'ai oublié » devient « esqueci ». Pas d'auxiliaire ! Avec « eu », beaucoup de verbes finissent par « -ei » ou « -i ».",
    ),
    say('no-way', 'remy', "C'est pas vrai ! Et après ?", 'Mentira! E depois?'),
    say('ran', 'julian', "J'ai couru derrière le bus !", 'Eu corri atrás do ônibus!'),
    ask('then', 'pt-fr', {
      speaker: 'remy',
      said: ["Et tu l'as retrouvé, ton sac ?", 'E você achou a mochila?'],
      prompt: 'O motorista parou e você achou. O que diz?',
      options: [
        ["Oui, j'ai retrouvé mon sac.", 'Sim, eu achei minha mochila.'],
        ["Non, j'ai perdu mon sac.", 'Não, eu perdi minha mochila.', "“J'ai perdu” é “eu perdi”. Esta história acaba bem!"],
        ['Oui, je retrouve mon sac.', 'Sim, eu acho minha mochila.', "Isso é presente. No passado, entra o “ai”: “j'ai retrouvé”."],
      ],
      cards: ["J'ai retrouvé mon sac."],
    }),
    ask('then-pt', 'fr-pt', {
      speaker: 'julian',
      said: ["Raconte-moi l'histoire ! Qu'est-ce que Julian a oublié ?", 'Me conta a história! O que aconteceu com a mochila?'],
      prompt: "Raconte-la à sa place : il l'a retrouvée.",
      options: [
        ["J'ai perdu mon sac.", 'Eu perdi minha mochila.', "« Perdi » veut dire « j'ai perdu ». L'histoire finit bien !"],
        ["J'ai retrouvé mon sac.", 'Eu achei minha mochila.'],
        ['Je retrouve mon sac.', 'Eu acho minha mochila.', "C'est le présent. Au passé, « acho » devient « achei »."],
      ],
      cards: ['Eu achei minha mochila.'],
    }),
    say('driver', 'julian', "Le chauffeur s'est arrêté et il a rigolé.", 'O motorista parou e riu.'),
    say('laughed', 'remy', 'Hier, on a beaucoup rigolé aussi.', 'Ontem a gente riu muito também.'),
    say('ate', 'julian', 'On a trop mangé !', 'A gente comeu demais!'),
    say('fell', 'remy', "Et moi, je suis tombé à l'eau.", 'E eu caí na água.'),
    note(
      'etre-f',
      'Alguns verbos, quase todos de movimento, usam “être” em vez de “avoir”: “je suis allé”, “je suis tombé”, “je suis arrivé”.',
      "« Ir » et « ser » ont le même passé : « eu fui ». « Fui à praia », je suis allé à la plage. « Fui cozinheiro », j'ai été cuisinier. Le contexte fait tout.",
    ),
    say('sleep', 'julian', "Je suis rentré et j'ai bien dormi.", 'Voltei pro hotel. Eu dormi bem!'),
    say('great-day', 'remy', "C'était une super journée !", 'Foi um dia muito legal!'),
    tell(
      'retell',
      'Ele me fez contar a história de novo, do começo, para o primo, para o padeiro e para o peixeiro. Na terceira vez, eu já fazia as pausas no lugar certo.',
      "Il m'a fait raconter l'histoire trois fois, en corrigeant chaque verbe. À la troisième, le chauffeur avait une moustache et le bus était en feu. C'est ça, être conteur.",
    ),
  ],
}
