import stadium from '../../../assets/scenes/la-boca-estadio.webp'
import walk from '../../../assets/scenes/la-boca-passeio.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** Only for who chose to see swearing. */
const strong = { profanity: true }

/** A draft: a native speaker still has to review the Spanish. */
export const onTheWayToTheMatch: Episode = {
  id: 'buenos-aires-01',
  number: 8,
  title: { 'pt-BR': 'A caminho da Bombonera' },
  place: 'La Boca',
  // The faces are near the top of these tall drawings.
  picture: { image: walk, from: 8 },
  ending: { image: stadium, from: 12 },
  situation: 'futebol',
  vocabulary: {
    'pt-es': ['¿De qué cuadro sos?', 'Soy hincha de Boca', 'La hinchada', '¡Aguante!', 'El potrero', 'Un caño', '¡Qué golazo!', '¡Vamos, carajo!', 'Pecho frío', 'La Scaloneta', '¿Cómo salió el partido?', 'Un picado'],
  },
  steps: [
    {
      type: 'narration',
      id: 'arrival',
      text: {
        'pt-BR': 'Chegou o dia prometido: o Facundo conseguiu ingressos para o Boca em casa. Julian vai encontrá-lo em La Boca, mas se confunde de novo nas ruas coloridas.',
      },
    },
    {
      type: 'narration',
      id: 'sees-facundo',
      text: {
        'pt-BR': 'Até que ouve alguém cantando alto. É o Facundo, de cachecol azul e amarelo, vindo na direção dele.',
      },
    },
    {
      type: 'line',
      id: 'where',
      speaker: 'julian',
      text: { 'es-AR': '¡Facu! ¿La cancha de Boca queda por acá?', 'pt-BR': 'Facu! O estádio do Boca fica por aqui?' },
    },
    {
      type: 'line',
      id: 'come',
      speaker: 'facundo',
      text: { 'es-AR': '¡Sí, che! Vamos juntos. A ver… ¿de qué cuadro sos?', 'pt-BR': 'Fica, sim! Vamos juntos. Quero ver… tu torce pra quem?' },
    },
    {
      type: 'choice',
      id: 'what-facundo-asked',
      speaker: 'facundo',
      text: { 'es-AR': '¿De qué cuadro sos?', 'pt-BR': 'De que time você é?' },
      prompt: { 'pt-BR': 'O que o Facundo perguntou?' },
      answerIn: 'base',
      options: [
        {
          text: { 'pt-BR': 'De onde você é?', 'es-AR': '¿De dónde sos?' },
          why: { 'pt-BR': 'De onde você é seria “¿De dónde sos?”. “Cuadro” aqui é time.' },
        },
        { text: { 'pt-BR': 'De que time você é?', 'es-AR': '¿De qué cuadro sos?' }, right: true },
        {
          text: { 'pt-BR': 'Quanto custa o ingresso?', 'es-AR': '¿Cuánto sale la entrada?' },
          why: { 'pt-BR': 'Isso seria “¿Cuánto sale la entrada?”. Ele perguntou do time.' },
        },
      ],
      cards: { 'pt-es': ['¿De qué cuadro sos?'] },
    },
    {
      type: 'choice',
      id: 'boca-today',
      speaker: 'facundo',
      text: { 'es-AR': '¿De qué cuadro sos?', 'pt-BR': 'Tu torce pra quem?' },
      prompt: { 'pt-BR': 'Ajude o Julian a dizer que hoje ele torce pelo Boca.' },
      answerIn: 'target',
      options: [
        {
          text: { 'es-AR': 'Soy de Brasil.', 'pt-BR': 'Sou do Brasil.' },
          why: { 'pt-BR': 'Isso diz de onde ele é. O Facundo quer saber o time.' },
        },
        {
          text: { 'es-AR': '¡Qué golazo!', 'pt-BR': 'Que golaço!' },
          why: { 'pt-BR': '“¡Qué golazo!” é para comemorar gol. O jogo nem começou!' },
        },
        { text: { 'es-AR': 'Soy hincha de Boca.', 'pt-BR': 'Sou torcedor do Boca.' }, right: true },
      ],
      cards: { 'pt-es': ['Soy hincha de Boca'] },
    },
    {
      type: 'line',
      id: 'facundo',
      speaker: 'facundo',
      text: {
        'es-AR': '¡Eso! Ya sos uno de los nuestros. Vení, que la hinchada ya está cantando.',
        'pt-BR': 'Isso aí! Agora você é um dos nossos. Vem, que a torcida já tá cantando.',
      },
    },
    {
      type: 'note',
      id: 'hincha',
      text: {
        'pt-BR': 'Na Argentina, o torcedor é o “hincha”, e a torcida toda é “la hinchada”. Time também se diz “cuadro”, e o estádio é “la cancha”.',
      },
    },
    {
      type: 'narration',
      id: 'stadium',
      picture: { image: stadium, from: 12 },
      text: {
        'pt-BR': 'Pouco depois, os dois chegam à Bombonera. As arquibancadas tremem, e o Facundo abre os braços como quem apresenta a própria casa.',
      },
    },
    {
      type: 'line',
      id: 'aguante',
      speaker: 'facundo',
      text: { 'es-AR': '¡Aguante Boca!', 'pt-BR': 'Força, Boca!' },
    },
    {
      type: 'choice',
      id: 'what-aguante-is',
      speaker: 'facundo',
      text: { 'es-AR': '¡Aguante Boca!', 'pt-BR': 'Força, Boca!' },
      prompt: { 'pt-BR': 'O que o Facundo quis dizer?' },
      answerIn: 'base',
      options: [
        {
          text: { 'pt-BR': 'Calma, Boca!', 'es-AR': '¡Tranqui, Boca!' },
          why: { 'pt-BR': '“Aguante” não é pedir calma: é grito de apoio.' },
        },
        { text: { 'pt-BR': 'Força, Boca!', 'es-AR': '¡Aguante Boca!' }, right: true },
        {
          text: { 'pt-BR': 'Tchau, Boca!', 'es-AR': '¡Chau, Boca!' },
          why: { 'pt-BR': 'Tchau é “chau”. “Aguante” é para apoiar o time.' },
        },
      ],
      cards: { 'pt-es': ['¡Aguante!'] },
    },
    {
      type: 'line',
      id: 'julian-aguante',
      speaker: 'julian',
      text: { 'es-AR': '¡Aguante! ¡Qué lugar increíble!', 'pt-BR': 'Força! Que lugar incrível!' },
    },
    {
      type: 'line',
      id: 'home',
      speaker: 'facundo',
      text: { 'es-AR': 'Esta es la Bombonera, hermano. Acá el fútbol se vive.', 'pt-BR': 'Essa é a Bombonera, irmão. Aqui o futebol se vive.' },
    },
    say('potrero', 'facundo', 'Yo aprendí a jugar en el potrero, a dos cuadras de acá.', 'Eu aprendi a jogar no campinho de terra, a duas quadras daqui.'),
    note('potrero-note', '“El potrero” é o campinho de terra do bairro. Para os argentinos, é ali que nascem os craques, como nasceu Maradona.'),
    tell('kickoff', 'O jogo começa. Aos vinte minutos, o camisa 10 do Boca passa a bola entre as pernas do zagueiro.'),
    say('cano', 'facundo', '¡Uh, le hizo un caño!', 'Uh, deu uma caneta nele!'),
    note('cano-note', '“Un caño” é a bola entre as pernas do adversário: a nossa “caneta”.'),
    tell('goal', 'Logo depois, um chute de fora da área no ângulo. A Bombonera inteira pula.'),
    ask('golazo', {
      speaker: 'facundo',
      said: ['¡Gooool!', 'Gooool!'],
      prompt: 'Como o Julian comemora um gol bonito desses?',
      answerIn: 'target',
      options: [
        ['¡Qué golazo!', 'Que golaço!'],
        ['¡Qué caño!', 'Que caneta!', '“Caño” é a bola entre as pernas. Para um gol bonito, “¡qué golazo!”.'],
        ['¡Salud!', 'Saúde!', 'Isso é brinde, não comemoração de gol.'],
      ],
      cards: ['¡Qué golazo!'],
    }),
    say('carajo', 'facundo', '¡Vamos, carajo!', 'Vamos, caralho!', strong),
    note('carajo-note', '“Carajo” é palavrão. No estádio todo mundo grita, mas fora dele, cuidado com quem está perto.', strong),
    say('pecho', 'facundo', 'El nueve de ellos es un pecho frío. No corre nada.', 'O centroavante deles é um pipoqueiro. Não corre nada.'),
    note('pecho-note', '“Pecho frío” é o jogador sem raça, que some no jogo grande. É das piores coisas que um torcedor argentino pode dizer.'),
    say('scaloneta', 'julian', '¿Y la Scaloneta? ¿La seguís?', 'E a Scaloneta? Você acompanha?'),
    say('campeones', 'facundo', '¡Obvio! Campeones del mundo, hermano.', 'Óbvio! Campeões do mundo, irmão.'),
    note('scaloneta-note', '“La Scaloneta” é a seleção argentina do técnico Lionel Scaloni, campeã do mundo em 2022. O apelido vem de “scalo” mais “camioneta”.'),
    tell('end', 'Fim de jogo: 2 a 0 para o Boca. O pai do Facundo liga, ansioso, porque não conseguiu ver.'),
    ask('result', {
      speaker: 'facundo',
      said: ['¿Cómo salió el partido?', 'Como terminou o jogo?'],
      prompt: 'O que o pai do Facundo quer saber?',
      answerIn: 'base',
      options: [
        ['¿Dónde está la cancha?', 'Onde fica o estádio.', 'Isso seria “¿dónde está la cancha?”. Ele quer o resultado.'],
        ['¿Cómo salió el partido?', 'Como terminou o jogo.'],
        ['¿Cuánto sale la entrada?', 'Quanto custa o ingresso.', '“Salir” aqui não é custar: “¿cómo salió?” é “como terminou?”.'],
      ],
      cards: ['¿Cómo salió el partido?'],
    }),
    say('picado', 'facundo', 'Dos a cero, viejo. Y mañana, un picado con los pibes. ¿Venís, Brasil?', 'Dois a zero, pai. E amanhã, uma pelada com os caras. Vem, Brasil?'),
    note('picado-note', '“Un picado” é a pelada: o jogo informal entre amigos, na rua, na praça ou no potrero.'),
  ],
}
