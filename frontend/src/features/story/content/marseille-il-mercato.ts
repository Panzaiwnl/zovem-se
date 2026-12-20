import place from '../../../assets/scenes/marseille-mercado.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const ilMercato: Episode = {
  id: 'marseille-03',
  number: 3,
  title: { 'pt-BR': 'Passeio pelo mercado de Noailles', 'fr-FR': 'Au marché de Noailles' },
  place: 'Noailles',
  picture: { image: place },
  situation: 'il_mercato',
  vocabulary: {
    'pt-fr': [
      'Regarde !',
      "Qu'est-ce que c'est ?",
      'du romarin',
      'Ça sent bon !',
      "J'adore le fromage !",
      'du pain',
      'On prend aussi des citrons ?',
      'Je peux goûter une olive ?',
      'la pomme',
      "J'ai faim.",
      'Moi aussi.',
    ],
    'fr-pt': [
      'Olha!',
      'O que é isso?',
      'Que cheiro bom!',
      'Eu adoro queijo!',
      'A gente leva peixe.',
      'o tomate',
      'a maçã',
      'o pão',
      'Agora eu tô com fome!',
      'Eu também.',
      'A gente tem que pagar.',
    ],
  },
  steps: [
    tell(
      'market',
      'O mercado de Noailles é barulho, cor e cheiro de tempero. O Rémy conhece todos os feirantes pelo nome. Eu segurava a cesta e tentava entender alguma coisa.',
      "À Noailles, tout le monde me connaît. Julian portait le panier et voulait savoir le nom de chaque légume. J'ai décidé de les apprendre en portugais, en échange.",
    ),
    say('look', 'remy', "Regarde ! Les tomates sont belles aujourd'hui.", 'Olha! Os tomates tão bonitos hoje.'),
    say('what', 'julian', "Qu'est-ce que c'est ?", 'O que é isso?'),
    say('rosemary', 'remy', "C'est du romarin. Ça sent bon, non ?", 'É alecrim. Que cheiro bom, né?'),
    note(
      'gender',
      'Em francês, tudo é masculino ou feminino: “le citron”, “la tomate”. O gênero às vezes muda do português para o francês, então aprenda a palavra já com o artigo.',
      'Attention au genre : la tomate devient « o tomate », et le sel reste masculin, « o sal ». Apprends toujours le mot avec son article : « o » ou « a ».',
    ),
    say('love', 'julian', "J'adore le fromage !", 'Eu adoro queijo!'),
    say('basket', 'remy', 'Alors, on prend du fromage et du pain.', 'Então, a gente leva queijo e pão.'),
    ask('lemons', 'pt-fr', {
      speaker: 'remy',
      said: ['On prend aussi des citrons ?', 'A gente leva limões também?'],
      prompt: 'Você quer dizer que sim, três limões.',
      options: [
        ["Oui, trois citrons, s'il te plaît.", 'Sim, três limões, por favor.'],
        ['Non, merci.', 'Não, obrigado.', 'Isso recusa os limões.'],
        ["C'est du romarin.", 'É alecrim.', 'Alecrim é outra coisa: a erva que você acabou de cheirar.'],
      ],
      cards: ['On prend aussi des citrons ?'],
    }),
    ask('fish', 'fr-pt', {
      speaker: 'julian',
      said: ["Qu'est-ce qu'on prend d'autre ?", 'O que mais a gente leva?'],
      prompt: 'Tu veux du poisson pour ce soir. Que dis-tu ?',
      options: [
        ['On prend du pain.', 'A gente leva pão.', "« Pão », c'est le pain. Le poisson, c'est « peixe »."],
        ['On prend du poisson.', 'A gente leva peixe.'],
        ['On prend du fromage.', 'A gente leva queijo.', "« Queijo », c'est le fromage."],
      ],
      cards: ['A gente leva peixe.'],
    }),
    say('tomato', 'julian', "En portugais, on dit « o tomate ». C'est masculin.", 'Em português, é o tomate. É masculino.', 'fr-pt'),
    say('tomato-try', 'remy', "Le tomate, la pomme, le pain. C'est ça ?", 'O tomate, a maçã, o pão. É isso?', 'fr-pt'),
    say('taste', 'julian', 'Je peux goûter une olive ?', 'Posso provar uma azeitona?', 'pt-fr'),
    say('taste-yes', 'remy', 'Bien sûr ! Goûte aussi la pomme.', 'Claro! Prova a maçã também.', 'pt-fr'),
    say('hungry', 'julian', "J'ai faim, maintenant !", 'Agora eu tô com fome!'),
    say('wait', 'remy', "Moi aussi. Mais d'abord, il faut payer.", 'Eu também. Mas primeiro a gente tem que pagar.'),
    tell(
      'basket-full',
      'A cesta ficou pesada: tomate, limão, azeitona, queijo. Eu já sabia o nome de tudo, mas faltava a parte difícil, que era perguntar o preço.',
      'Le panier était plein et ma tête aussi : « queijo », « pão », « peixe ». Il restait le plus amusant : discuter les prix.',
    ),
  ],
}
