import stadium from '../../../assets/scenes/la-boca-estadio.webp'
import walk from '../../../assets/scenes/la-boca-passeio.webp'
import type { Episode } from '../types'

/** A draft: a native speaker still has to review the Spanish. */
export const onTheWayToTheMatch: Episode = {
  id: 'buenos-aires-01',
  number: 1,
  title: { 'pt-BR': 'A caminho da Bombonera' },
  place: 'La Boca',
  // The faces are near the top of these tall drawings.
  picture: { image: walk, from: 8 },
  ending: { image: stadium, from: 12 },
  situation: 'futebol',
  vocabulary: {
    'pt-es': ['¿De qué cuadro sos?', 'Soy hincha de Boca', 'La hinchada', '¡Aguante!'],
  },
  steps: [
    {
      type: 'narration',
      id: 'arrival',
      text: {
        'pt-BR': 'Julian chegou a Buenos Aires com um ingresso para ver o Boca jogar em casa. Ele sabe que o estádio fica em La Boca, mas não sabe bem o caminho.',
      },
    },
    {
      type: 'narration',
      id: 'sees-facundo',
      text: {
        'pt-BR': 'No meio das casas coloridas, passa um cara de cachecol azul e amarelo, cantando alto. Só pode estar indo para o jogo.',
      },
    },
    {
      type: 'line',
      id: 'where',
      speaker: 'julian',
      text: { 'es-AR': '¡Hola! Disculpá, ¿la cancha de Boca queda por acá?', 'pt-BR': 'Oi! Desculpa, o estádio do Boca fica por aqui?' },
    },
    {
      type: 'line',
      id: 'come',
      speaker: 'facundo',
      text: { 'es-AR': '¡Sí, che! Voy para allá. ¿De qué cuadro sos?', 'pt-BR': 'Fica, sim! Tô indo pra lá. Tu torce pra quem?' },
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
        'es-AR': '¡Eso! Me llamo Facundo. Vení conmigo, que la hinchada ya está cantando.',
        'pt-BR': 'Isso aí! Me chamo Facundo. Vem comigo, que a torcida já tá cantando.',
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
  ],
}
