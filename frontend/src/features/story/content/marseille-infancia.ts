import place from '../../../assets/scenes/marseille-calanques.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const infancia: Episode = {
  id: 'marseille-16',
  number: 16,
  title: { 'pt-BR': 'Histórias da infância', 'fr-FR': "Souvenirs d'enfance" },
  place: 'Calanques',
  picture: { image: place },
  situation: 'infancia',
  vocabulary: {
    'pt-fr': [
      'quand tu étais petit',
      "J'étais timide.",
      'Je jouais au foot dans la rue.',
      'tous les jours',
      'ma grand-mère',
      "J'habitais avec mes parents.",
      'un jour',
      "J'ai cassé son plat préféré.",
      'tout le temps',
      'Elle te manque ?',
      'le plus beau compliment du monde',
    ],
    'fr-pt': [
      'quando era pequeno',
      'Eu era tímido.',
      'Eu jogava bola na rua.',
      'todo dia',
      'minha avó',
      'Eu morava com minha avó.',
      'um dia',
      'Ela ficou brava?',
      'o tempo todo',
      'Você sente saudade dela?',
      'como ela',
    ],
  },
  steps: [
    tell(
      'sunset',
      'Voltamos às Calanques no fim da tarde. O sol baixava, e o Rémy, que nunca para de falar, ficou olhando o mar. Então perguntou como eu era quando pequeno.',
      "On est retournés voir la mer, en fin d'après-midi. La lumière était la même que dans mon enfance. J'ai eu envie de raconter, et d'écouter aussi.",
    ),
    say('small', 'remy', 'Tu étais comment, quand tu étais petit ?', 'Como você era quando era pequeno?'),
    say('shy', 'julian', "J'étais timide, mais très curieux.", 'Eu era tímido, mas muito curioso.'),
    note(
      'imperfect-f',
      "Para falar de como as coisas eram, há outro passado: “j'étais”, “je jouais”, “il y avait”. É o nosso “era”, “brincava”, “tinha”.",
      "Pour décrire le passé, le portugais a aussi son imparfait : « eu era », « eu brincava », « tinha ». Il s'emploie comme en français.",
    ),
    say('played', 'julian', 'Je jouais au foot dans la rue.', 'Eu jogava bola na rua.'),
    say('beach', 'remy', "Moi, j'allais à la plage tous les jours.", 'Eu ia à praia todo dia.'),
    say('grandma', 'remy', 'Ma grand-mère faisait le meilleur pain du quartier.', 'Minha avó fazia o melhor pão do bairro.'),
    ask('lived', 'pt-fr', {
      speaker: 'remy',
      said: ['Tu habitais où ?', 'Onde você morava?'],
      prompt: 'Você morava com seus pais. O que diz?',
      options: [
        ["J'habite avec mes parents.", 'Eu moro com meus pais.', "Isso é hoje: “eu moro”. Para antes, é “j'habitais”."],
        ["J'habitais avec mes parents.", 'Eu morava com meus pais.'],
        ["J'ai mangé avec mes parents.", 'Eu comi com meus pais.', 'Isso é “eu comi com meus pais”, uma vez só.'],
      ],
      cards: ["J'habitais avec mes parents."],
    }),
    ask('lived-pt', 'fr-pt', {
      speaker: 'julian',
      said: ['Tu habitais où ?', 'Onde você morava?'],
      prompt: 'Petit, tu habitais avec ta grand-mère. Que réponds-tu ?',
      options: [
        ["J'habite avec ma grand-mère.", 'Eu moro com minha avó.', "« Moro », c'est aujourd'hui. Pour avant : « morava »."],
        ["J'ai mangé avec ma grand-mère.", 'Eu comi com minha avó.', "Ça veut dire « j'ai mangé avec ma grand-mère », une seule fois."],
        ["J'habitais avec ma grand-mère.", 'Eu morava com minha avó.'],
      ],
      cards: ['Eu morava com minha avó.'],
    }),
    note(
      'contrast-f',
      'Os dois passados trabalham juntos: um pinta o cenário, o outro conta o que aconteceu. “Je jouais dehors quand il a plu”: eu brincava lá fora quando choveu.',
      "Les deux passés travaillent ensemble : l'un plante le décor, l'autre raconte l'événement. « Eu brincava lá fora quando choveu » : je jouais dehors quand il a plu.",
    ),
    say('one-day', 'remy', "Un jour, j'ai cassé son plat préféré.", 'Um dia, eu quebrei o prato preferido dela.'),
    say('and-she', 'julian', 'Elle était fâchée ?', 'Ela ficou brava?'),
    say('she-laughed', 'remy', 'Non, elle a ri. Elle riait tout le temps.', 'Não, ela riu. Ela ria o tempo todo.'),
    say('miss', 'julian', 'Elle te manque ?', 'Você sente saudade dela?'),
    say('miss-yes', 'remy', 'Oui, beaucoup.', 'Sinto, muita.'),
    tell(
      'saudade',
      'Então eu ensinei a palavra que não cabe em francês: saudade. Ele repetiu baixinho, olhando a água, e disse que a avó ia gostar dela.',
      "Julian m'a appris un mot qui n'existe pas chez nous : « saudade ». C'est le manque, mais avec de la tendresse dedans. Ma grand-mère l'aurait mis dans son cahier de recettes.",
    ),
    say('cook-now', 'julian', 'Et maintenant, tu cuisines comme elle.', 'E agora você cozinha como ela.'),
    say('best', 'remy', "C'est le plus beau compliment du monde.", 'É o elogio mais bonito do mundo.'),
  ],
}
