import place from '../../../assets/scenes/marseille-bistro.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const comida: Episode = {
  id: 'marseille-06',
  number: 6,
  title: { 'pt-BR': 'A conta chegou', 'fr-FR': "L'addition est arrivée" },
  place: 'O bistrô do Rémy',
  picture: { image: place },
  situation: 'comida',
  vocabulary: {
    'pt-fr': [
      "Qu'est-ce que tu me conseilles ?",
      'une soupe de poisson',
      'Tu manges de la viande ?',
      'Je préfère le poisson.',
      "Je n'aime pas le piment.",
      'Bon appétit !',
      'encore un peu',
      "Je n'ai plus faim.",
      "C'était très bon !",
      "L'addition, s'il vous plaît !",
      'Je rigole !',
      "C'est pour moi.",
    ],
    'fr-pt': [
      'O que você me recomenda?',
      'uma sopa de peixe',
      'Você come carne?',
      'Eu prefiro peixe.',
      'Eu não gosto de pimenta.',
      'Bom apetite!',
      'mais um pouco',
      'Não tô mais com fome.',
      'Tava muito bom!',
      'A conta, por favor!',
      'Tô brincando!',
      'É por minha conta.',
    ],
  },
  steps: [
    tell(
      'dinner',
      'À noite, o Rémy me chamou para jantar no bistrô. Ele cozinha como quem conta uma história: com as mãos e sem parar de falar.',
      "Ce soir-là, j'ai invité Julian à dîner. J'avais préparé quatre plats. Je voulais connaître ses goûts, et je n'avais pas prévu la surprise de la fin.",
    ),
    say('menu', 'remy', 'Tu as choisi ?', 'Já escolheu?'),
    say('dont-know', 'julian', "Pas encore. Qu'est-ce que tu me conseilles ?", 'Ainda não. O que você me recomenda?'),
    say('bouilla', 'remy', "La bouillabaisse ! C'est une soupe de poisson d'ici.", 'A bouillabaisse! É uma sopa de peixe daqui.'),
    note(
      'negation',
      'O “não” francês abraça o verbo: “je ne mange pas”. Na fala, o “ne” some quase sempre, e fica “je mange pas”.',
      "La négation est facile : un seul mot avant le verbe. « Eu como » devient « eu não como ». À l'oral, on ajoute souvent un autre « não » à la fin : « Não como, não ».",
    ),
    say('meat', 'remy', 'Tu manges de la viande ?', 'Você come carne?'),
    say('fish', 'julian', 'Oui, mais je préfère le poisson.', 'Como, mas eu prefiro peixe.'),
    ask('spicy', 'pt-fr', {
      speaker: 'remy',
      said: ['Tu aimes le piment ?', 'Você gosta de pimenta?'],
      prompt: 'Você não gosta. Como diz isso?',
      options: [
        ["Je n'aime pas le piment.", 'Eu não gosto de pimenta.'],
        ["J'adore le piment !", 'Eu adoro pimenta!', 'Isso é o contrário: “adoro pimenta”. Boa sorte!'],
        ["Je n'ai plus faim.", 'Eu não tô mais com fome.', 'Isso é “não estou mais com fome”. O jantar nem começou.'],
      ],
      cards: ["Je n'aime pas le piment."],
    }),
    ask('spicy-pt', 'fr-pt', {
      speaker: 'julian',
      said: ['Tu aimes le piment ?', 'Você gosta de pimenta?'],
      prompt: "Tu n'aimes pas ça. Que réponds-tu ?",
      options: [
        ["J'aime le piment.", 'Eu gosto de pimenta.', "C'est le contraire ! Il manque « não » avant le verbe."],
        ["Je n'aime pas le piment.", 'Eu não gosto de pimenta.'],
        ["Je n'ai plus faim.", 'Eu não tô mais com fome.', "Ça veut dire « je n'ai plus faim ». Le dîner commence à peine !"],
      ],
      cards: ['Eu não gosto de pimenta.'],
    }),
    say('enjoy', 'remy', 'Alors, sans piment. Bon appétit !', 'Então, sem pimenta. Bom apetite!'),
    tell(
      'four-plates',
      'Vieram a sopa, o peixe, o queijo e uma torta de limão. Quando apareceu o quarto prato, eu já respirava com dificuldade.',
      'Il a tout mangé : la soupe, le poisson, le fromage et la tarte au citron. Au quatrième plat, il ne parlait plus aucune langue.',
    ),
    say('more', 'remy', 'Encore un peu de tarte ?', 'Mais um pouco de torta?'),
    say('full', 'julian', "Non merci, je n'ai plus faim. C'était très bon !", 'Não, obrigado, não tô mais com fome. Tava muito bom!'),
    say('bill', 'julian', "L'addition, s'il vous plaît !", 'A conta, por favor!'),
    say('joke', 'remy', 'Voilà : cent euros... et la vaisselle !', 'Aqui está: cem euros... e a louça!'),
    say('what', 'julian', 'Quoi ?!', 'O quê?!'),
    say('kidding', 'remy', "Je rigole ! C'est pour moi.", 'Tô brincando! É por minha conta.'),
    tell(
      'dishes',
      'Mesmo assim, eu lavei a louça. E foi na pia, com espuma até o cotovelo, que ele fez o convite: no dia seguinte, eu ia cozinhar.',
      "Il a quand même fait la vaisselle, en chantant. J'ai trouvé qu'il tenait bien l'éponge. Il était temps de lui donner un couteau.",
    ),
  ],
}
