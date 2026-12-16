import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** Only for who chose to see swearing. */
const strong = { profanity: true }

/** A draft: a native speaker still has to review the Spanish. */
export const badDay: Episode = {
  id: 'buenos-aires-xingamentos',
  number: 11,
  title: { 'pt-BR': 'Clássico na TV' },
  place: 'Avellaneda',
  situation: 'xingamentos',
  vocabulary: {
    'pt-es': [
      '¿Me estás cargando?',
      '¡Qué quilombo!',
      '¡Qué boludez!',
      'Rajá de acá',
      'Pelotudo',
      'Forro',
      'Andá a cagar',
      'Me chupa un huevo',
      'No me rompas las bolas',
      'La concha de la lora',
      'Hijo de puta',
    ],
  },
  steps: [
    tell(
      'tv',
      'Boca e River se enfrentam, mas o jogo é no estádio do River. Facundo convida Julian para ver pela TV, na casa do pai dele. Ninguém está calmo.',
    ),
    note(
      'superclasico-note',
      'Boca contra River é o “Superclásico”, a maior rivalidade da Argentina. Num dia desses, até a avó xinga o juiz.',
    ),
    tell('goal', 'Aos dez minutos, o River faz um gol. O juiz não vê um impedimento claro.'),
    say('cargando', 'facundo', '¿Me estás cargando? ¡Era offside!', 'Tá de brincadeira comigo? Era impedimento!'),
    ask('what-cargando', {
      speaker: 'facundo',
      said: ['¿Me estás cargando?', 'Tá de brincadeira comigo?'],
      prompt: 'O que o Facundo quis dizer?',
      answerIn: 'base',
      options: [
        ['¿Me estás llamando?', 'Você está me ligando?', '“Llamar” é ligar. “Cargar” aqui é zoar, tirar sarro.'],
        ['¿Me estás cargando?', 'Tá de brincadeira comigo?'],
        ['¿Me estás ayudando?', 'Você está me ajudando?', 'Nada disso. Ele está revoltado com o juiz.'],
      ],
      cards: ['¿Me estás cargando?'],
    }),
    note('cargar-note', '“Cargar” é zoar alguém. “¿Me estás cargando?” é o “tá de sacanagem?”, sem palavrão nenhum.'),
    say('pelotudo', 'facundo', '¡Árbitro pelotudo!', 'Juiz idiota!', strong),
    note(
      'pelotudo-note',
      '“Pelotudo” é bem mais forte que “boludo”: chama de idiota, sem carinho. Grite para a TV, nunca para alguém na rua.',
      strong,
    ),
    say('forro', 'facundo', '¡Forro! ¡Andá a cagar!', 'Babaca! Vai cagar!', strong),
    note(
      'forro-note',
      '“Forro” é camisinha, e virou xingamento: alguém desprezível. “Andá a cagar” é o “vai à merda”. Os dois são só para quem já é muito próximo, ou para a TV.',
      strong,
    ),
    ask('which-soft', {
      speaker: 'facundo',
      said: ['¡Era offside!', 'Era impedimento!'],
      prompt: 'Julian quer reclamar também, mas sem palavrão. O que ele diz?',
      answerIn: 'target',
      options: [
        ['¡Qué boludez!', 'Que absurdo!'],
        ['¡Gracias, árbitro!', 'Obrigado, juiz!', 'Isso soaria como ironia. Para reclamar sem palavrão, “¡qué boludez!”.'],
        ['¡Salud!', 'Saúde!', 'Isso é brinde, não reclamação.'],
      ],
      cards: ['¡Qué boludez!'],
    }),
    note('boludez-note', '“¡Qué boludez!” é “que bobagem!”, “que absurdo!”. Informal, mas sem ofender ninguém.'),
    tell('chaos', 'No segundo tempo, o pai do Facundo derruba o copo, o cachorro late, e o vizinho grita pela janela.'),
    say('quilombo', 'julian', '¡Qué quilombo!', 'Que bagunça!'),
    note('quilombo-note', '“Quilombo” é bagunça, confusão. Na Argentina, é uma palavra do dia a dia, sem relação com o sentido que tem no Brasil.'),
    ask('what-quilombo', {
      speaker: 'julian',
      said: ['¡Qué quilombo!', 'Que bagunça!'],
      prompt: 'O que o Julian disse da sala?',
      answerIn: 'base',
      options: [
        ['¡Qué quilombo!', 'Que bagunça!'],
        ['¡Qué lindo!', 'Que bonito!', 'Bonito seria “lindo”. “Quilombo” é bagunça.'],
        ['¡Qué tranqui!', 'Que tranquilo!', 'É o contrário: “quilombo” é confusão.'],
      ],
      cards: ['¡Qué quilombo!'],
    }),
    tell('dog', 'O cachorro aproveita a confusão e tenta roubar o choripán do Facundo.'),
    say('raja', 'facundo', '¡Rajá de acá, perro!', 'Sai daqui, cachorro!'),
    note('raja-note', '“Rajá de acá” é “some daqui”. Com cachorro, é engraçado. Com gente, é grosseiro.'),
    tell('lost', 'Fim de jogo: 1 a 0 para o River. O Facundo desaba no sofá.'),
    say('concha', 'facundo', 'La concha de la lora…', 'Que inferno…', strong),
    note(
      'concha-note',
      '“La concha de la lora” é um desabafo muito vulgar, sem tradução literal. Ouve-se em todo estádio, mas é ofensivo: não repita fora de um momento assim.',
      strong,
    ),
    say('huevo', 'facundo', 'Igual me chupa un huevo. El domingo ganamos nosotros.', 'Tô nem aí. No domingo quem ganha somos nós.', strong),
    note('huevo-note', '“Me chupa un huevo” é “tô pouco me lixando”. Vulgar, só entre amigos muito próximos.', strong),
    say('joke', 'julian', 'El árbitro es un hijo de puta, ¿no?', 'O juiz é um filho da puta, né?', strong),
    say('bolas', 'facundo', 'No me rompas las bolas, Brasil. Ya está.', 'Não enche, Brasil. Já foi.', strong),
    note(
      'puta-note',
      '“Hijo de puta” é o xingamento mais pesado da lista: entre torcedores, contra o juiz, passa. Para uma pessoa, é briga certa. “No me rompas las bolas” é “não me enche o saco”.',
      strong,
    ),
    say('calm', 'facundo', 'Perdón, che. El fútbol me pone así. ¿Otro mate?', 'Foi mal, cara. O futebol me deixa assim. Mais um mate?'),
  ],
}
