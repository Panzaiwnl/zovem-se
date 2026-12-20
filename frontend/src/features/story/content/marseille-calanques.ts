import place from '../../../assets/scenes/marseille-calanques.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const calanques: Episode = {
  id: 'marseille-14',
  number: 14,
  title: { 'pt-BR': 'Um dia nas Calanques', 'fr-FR': 'Une journée aux Calanques' },
  place: 'Calanques',
  picture: { image: place },
  situation: 'calanques',
  vocabulary: {
    'pt-fr': [
      'Il fait beau.',
      'Il fait très chaud.',
      'Il y a du mistral.',
      "L'eau est froide ?",
      'On va se baigner ?',
      'Avec plaisir !',
      'La vue est incroyable !',
      "à l'ombre",
      'Tu as de la crème solaire ?',
      'la serviette',
      "S'il pleut, on reste au bistrot.",
    ],
    'fr-pt': [
      'O tempo tá bonito.',
      'Tá muito calor.',
      'um vento muito forte',
      'A água tá fria?',
      'Vamos dar um mergulho?',
      'Bora!',
      'A vista é incrível!',
      'O sol tá forte!',
      'Você tem protetor solar?',
      'embaixo da toalha',
      'Se chover, a gente fica no bistrô.',
    ],
  },
  steps: [
    tell(
      'boat',
      'O Rémy disse “leva água e tênis bom”. Não disse que eram duas horas de trilha. Mas, depois da última curva, o mar apareceu entre as pedras brancas, e eu perdoei tudo.',
      "J'avais dit à Julian de prendre de l'eau et de bonnes chaussures. J'avais oublié de lui dire qu'il y avait deux heures de marche. En voyant la mer, il m'a pardonné.",
    ),
    say('weather', 'remy', "Il fait beau aujourd'hui !", 'O tempo tá bonito hoje!'),
    say('hot', 'julian', 'Oui, mais il fait très chaud.', 'Tá, mas tá muito calor.'),
    note(
      'weather-f',
      'O tempo vai com “il fait”: “il fait beau”, “il fait chaud”, “il fait froid”. Para chuva e vento: “il pleut” e “il y a du vent”.',
      "Pour le temps, on utilise « tá », de « estar » : « tá calor », « tá frio », « tá chovendo ». Pas de « il » : le portugais n'a pas besoin de sujet ici.",
    ),
    say('mistral', 'remy', "Demain, il y a du mistral. C'est un vent très fort.", 'Amanhã tem mistral. É um vento muito forte.'),
    say('water', 'julian', "L'eau est froide ?", 'A água tá fria?'),
    ask('swim', 'pt-fr', {
      speaker: 'remy',
      said: ['On va se baigner ?', 'Vamos dar um mergulho?'],
      prompt: 'Você topa na hora. O que responde?',
      options: [
        ['Il pleut.', 'Tá chovendo.', '“Il pleut” é “está chovendo”. Olha esse sol!'],
        ["J'ai froid.", 'Tô com frio.', 'Isso é “estou com frio”. Com esse calor?'],
        ['Avec plaisir !', 'Com prazer!'],
      ],
      cards: ['On va se baigner ?', 'Avec plaisir !'],
    }),
    ask('swim-pt', 'fr-pt', {
      speaker: 'julian',
      said: ['On va se baigner ?', 'Vamos dar um mergulho?'],
      prompt: 'Tu acceptes tout de suite. Que réponds-tu ?',
      options: [
        ['Allez, on y va !', 'Bora!'],
        ['Il pleut.', 'Tá chovendo.', '« Tá chovendo » veut dire « il pleut ». Regarde ce soleil !'],
        ["J'ai froid.", 'Tô com frio.', "Ça veut dire « j'ai froid ». Avec cette chaleur ?"],
      ],
      cards: ['Vamos dar um mergulho?', 'Bora!'],
    }),
    tell(
      'cold',
      'A água não estava fria. Estava gelada. Eu gritei, o eco respondeu, e o Rémy riu tanto que escorregou e caiu também.',
      "Julian a crié si fort que l'écho a répondu en portugais. J'ai tellement ri que j'ai glissé, et je suis tombé à l'eau avec mon chapeau.",
    ),
    say('picnic', 'remy', "On mange ? J'ai apporté du pain et du fromage.", 'Vamos comer? Eu trouxe pão e queijo.'),
    say('view', 'julian', 'La vue est incroyable !', 'A vista é incrível!'),
    say('shade', 'remy', "Viens à l'ombre, le soleil tape !", 'Vem pra sombra, o sol tá forte!'),
    say('sunscreen', 'julian', 'Tu as de la crème solaire ?', 'Você tem protetor solar?'),
    say('towel', 'remy', 'Oui, dans mon sac, sous la serviette.', 'Tenho, na minha mochila, embaixo da toalha.'),
    say('tomorrow', 'julian', "Qu'est-ce qu'on fait demain ?", 'O que a gente vai fazer amanhã?'),
    say('tomorrow-rain', 'remy', "S'il pleut, on reste au bistrot.", 'Se chover, a gente fica no bistrô.'),
    tell(
      'silence',
      'Depois do almoço, ninguém falou nada por um tempo. Só as cigarras. Foi o primeiro silêncio confortável que eu tive em francês.',
      "Après le repas, on n'a rien dit pendant un long moment. Il n'y avait que les cigales. Avec un ami, même le silence n'a pas besoin de traduction.",
    ),
  ],
}
