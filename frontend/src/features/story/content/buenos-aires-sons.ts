import walk from '../../../assets/scenes/la-boca-passeio.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const sounds: Episode = {
  id: 'buenos-aires-sons',
  number: 1,
  title: { 'pt-BR': 'Os sons de La Boca' },
  place: 'La Boca',
  // The faces are near the top of this tall drawing.
  picture: { image: walk, from: 8 },
  situation: 'alfabeto',
  vocabulary: { 'pt-es': ['LL ll', 'Y y', 'J j', 'Ge, gi', 'Ñ ñ', 'Ch ch', 'Z z', 'V v', 'RR rr'] },
  steps: [
    tell(
      'arrival',
      'Primeiro dia de Julian em Buenos Aires. Ele foi direto a La Boca ver as casas coloridas, mas o mapa do celular travou numa esquina.',
    ),
    tell(
      'scarf',
      'Passa um cara de cachecol azul e amarelo, cantando. Julian aponta a placa da rua e faz cara de perdido.',
    ),
    say('help', 'facundo', '¿Qué buscás? Esta calle es Caminito.', 'O que você procura? Essa rua é o Caminito.'),
    note(
      'll',
      'Ouviu o “calle”? Em Buenos Aires, o “ll” soa como o “ch” de “show”: “cáche”. É o som que mais denuncia um portenho.',
    ),
    say('yo', 'julian', 'Yo… busco Caminito.', 'Eu… procuro o Caminito.'),
    say('yo-too', 'facundo', '¡Yo también voy para allá!', 'Eu também vou pra lá!', { interaction: 'pronunciation' }),
    note('y', 'O “y” antes de vogal segue a mesma regra: “yo” soa “chô”. Por isso “calle” e “yo” rimam com “show”.'),
    ask('which-show', {
      speaker: 'facundo',
      said: ['Esta calle…', 'Essa rua…'],
      prompt: 'Em qual destas palavras o portenho faz o som de “show”?',
      answerIn: 'target',
      options: [
        ['calle', 'rua'],
        ['perro', 'cachorro', '“Perro” tem o “rr”, que vibra a língua. O som de “show” está no “ll”.'],
        ['vino', 'vinho', '“Vino” começa com um “v” que soa como “b”. O som de “show” está no “ll”.'],
      ],
      cards: ['LL ll'],
    }),
    tell(
      'dog',
      'Um cachorro de rua começa a seguir os dois, abanando o rabo. O cara ri e aponta para ele.',
    ),
    say('perro', 'facundo', '¡Mirá el perro! Viene con nosotros.', 'Olha o cachorro! Vem com a gente.', { interaction: 'pronunciation' }),
    note('rr', '“Rr” é o “r” que vibra, com a língua atrás dos dentes. Nada do “rr” carioca de “carro”.'),
    say('joven', 'facundo', 'Es joven, tiene energía.', 'É novinho, tem energia.', { interaction: 'pronunciation' }),
    note(
      'j',
      'Já o “j” soa como o “rr” carioca: “joven” é “rróven”. Antes de “e” e “i”, o “g” faz o mesmo: “gente” é “rrênte”.',
    ),
    say('gente', 'julian', '¡Cuánta gente!', 'Quanta gente!'),
    ask('which-j', {
      speaker: 'facundo',
      said: ['Es joven…', 'É novinho…'],
      prompt: 'Qual palavra começa com o som do “rr” carioca?',
      answerIn: 'target',
      options: [
        ['yo', 'eu', '“Yo” começa com o som de “show”.'],
        ['joven', 'jovem'],
        ['zapato', 'sapato', '“Zapato” começa com um som de “ss”.'],
      ],
      cards: ['J j'],
    }),
    ask('which-g', {
      speaker: 'julian',
      said: ['¡Cuánta gente!', 'Quanta gente!'],
      prompt: 'Em qual destas palavras o “g” soa como o “rr” carioca?',
      answerIn: 'target',
      options: [
        ['gato', 'gato', 'Antes de “a”, “o” e “u”, o “g” soa como em português.'],
        ['gente', 'gente'],
        ['gol', 'gol', 'Antes de “o”, o “g” soa como em português.'],
      ],
      cards: ['Ge, gi'],
    }),
    say('boca', 'facundo', 'Hoy juega Boca a la noche. ¿Vos tenés entrada?', 'O Boca joga hoje à noite. Você tem ingresso?'),
    note('ch', '“Ch” soa como “tch”, de “tchau”: “noche” é “nôtche”.'),
    say('no-ticket', 'julian', 'No… pero mañana compro zapatos de fútbol.', 'Não… mas amanhã eu compro chuteira.'),
    say('laugh', 'facundo', '¿Zapatos? ¡Sos un capo! Se dice “botines”.', 'Sapato? Você é demais! Se diz “botines”.'),
    note(
      'z-n',
      'O “z” nunca soa como o nosso “z”: “zapato” é “ssapáto”. E o “ñ” é o nosso “nh”: “mañana” é “manhána”.',
    ),
    ask('which-nh', {
      speaker: 'julian',
      said: ['Mañana…', 'Amanhã…'],
      prompt: 'Qual destas palavras tem o som do nosso “nh”?',
      answerIn: 'target',
      options: [
        ['noche', 'noite', '“Noche” tem o “ch”, que soa como “tch”.'],
        ['zapato', 'sapato', '“Zapato” não tem “ñ”: o “z” soa como “ss”.'],
        ['mañana', 'amanhã'],
      ],
      cards: ['Ñ ñ'],
    }),
    ask('which-z', {
      speaker: 'facundo',
      said: ['¿Zapatos?', 'Sapatos?'],
      prompt: 'Qual destas palavras começa com som de “ss”?',
      answerIn: 'target',
      options: [
        ['zapato', 'sapato'],
        ['joven', 'jovem', '“Joven” começa com o som do “rr” carioca.'],
        ['calle', 'rua', '“Calle” começa com som de “k”.'],
      ],
      cards: ['Z z'],
    }),
    tell('corner', 'Na esquina do Caminito, o cara para numa mesinha de rua e pede duas taças pequenas.'),
    say('vino', 'facundo', 'Un vino para festejar. ¡Bienvenido!', 'Um vinho para comemorar. Bem-vindo!', { interaction: 'pronunciation' }),
    note('v', '“V” e “b” soam igual, como um “b” suave: “vino” é “bíno”. Até os argentinos erram na escrita.'),
    ask('which-b', {
      speaker: 'facundo',
      said: ['Un vino…', 'Um vinho…'],
      prompt: 'Qual destas palavras começa com o mesmo som de “bueno”?',
      answerIn: 'target',
      options: [
        ['perro', 'cachorro', '“Perro” começa com “p”.'],
        ['mañana', 'amanhã', '“Mañana” começa com “m”.'],
        ['vino', 'vinho'],
      ],
      cards: ['V v'],
    }),
    say('name', 'facundo', 'Me llamo Facundo. Otro día te muestro Buenos Aires.', 'Me chamo Facundo. Outro dia te mostro Buenos Aires.'),
    ask('which-ch', {
      speaker: 'facundo',
      said: ['A la noche juega Boca.', 'À noite o Boca joga.'],
      prompt: 'Qual destas palavras tem o som de “tch”, de “tchau”?',
      answerIn: 'target',
      options: [
        ['noche', 'noite'],
        ['calle', 'rua', 'O “ll” portenho soa como “show”, sem o “t”.'],
        ['gente', 'gente', 'O “g” de “gente” soa como o “rr” carioca.'],
      ],
      cards: ['Ch ch'],
    }),
    ask('which-y', {
      speaker: 'julian',
      said: ['Yo soy Julian.', 'Eu sou o Julian.'],
      prompt: 'Qual destas palavras o portenho fala com o som de “show”?',
      answerIn: 'target',
      options: [
        ['vino', 'vinho', '“Vino” começa com um “b” suave.'],
        ['yo', 'eu'],
        ['noche', 'noite', '“Noche” tem “tch”, não o som de “show”.'],
      ],
      cards: ['Y y'],
    }),
    tell('promise', 'Facundo vai para o estádio. Antes, promete: no próximo jogo do Boca, Julian vai junto.'),
  ],
}
