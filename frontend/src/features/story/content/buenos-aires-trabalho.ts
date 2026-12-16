import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const atWork: Episode = {
  id: 'buenos-aires-trabalho',
  number: 17,
  title: { 'pt-BR': 'Laburo e faculdade' },
  place: 'Palermo',
  situation: 'trabalho',
  vocabulary: {
    'pt-es': [
      'Trabajo desde casa.',
      'Tengo una reunión.',
      '¿Hablamos más tarde?',
      'Te mando un mail.',
      'Mucho gusto.',
      '¿A qué te dedicás?',
      'Soy estudiante.',
      '¿A qué hora salís del laburo?',
    ],
  },
  steps: [
    tell(
      'coworking',
      'Com o celular novo, Julian volta ao trabalho. Ele trabalha à distância para uma empresa do Rio e passa as manhãs num café de Palermo, com o notebook.',
    ),
    say('call', 'facundo', '¡Brasil! ¿Qué hacés acá a esta hora?', 'Brasil! O que você tá fazendo aqui a essa hora?'),
    say('remote', 'julian', 'Laburo. Trabajo desde casa… o desde el café.', 'Trabalhando. Eu trabalho de casa… ou do café.'),
    ask('what-remote', {
      speaker: 'julian',
      said: ['Trabajo desde casa.', 'Trabalho de casa.'],
      prompt: 'Como o Julian trabalha?',
      answerIn: 'base',
      options: [
        ['Trabajo en una oficina.', 'Num escritório.', 'Escritório seria “oficina”. Ele trabalha de casa.'],
        ['Trabajo desde casa.', 'À distância, de casa.'],
        ['Trabajo en un café.', 'Como garçom num café.', 'Ele só trabalha sentado no café, com o notebook.'],
      ],
      cards: ['Trabajo desde casa.'],
    }),
    tell('ping', 'O notebook apita: uma chamada de vídeo com o chefe vai começar em dois minutos.'),
    say('meeting', 'julian', 'Perdón, tengo una reunión. ¿Hablamos más tarde?', 'Desculpa, tenho uma reunião. A gente se fala mais tarde?'),
    ask('later', {
      speaker: 'julian',
      said: ['Tengo una reunión.', 'Tenho uma reunião.'],
      prompt: 'Julian quer combinar de conversar depois. O que ele pergunta?',
      answerIn: 'target',
      options: [
        ['¿Hablamos más tarde?', 'A gente se fala mais tarde?'],
        ['¿Salimos hoy?', 'Vamos sair hoje?', 'Isso é para a balada. Ele quer conversar depois.'],
        ['¿Me pasás tu número?', 'Me passa seu número?', 'Ele já tem o número do Facundo!'],
      ],
      cards: ['¿Hablamos más tarde?', 'Tengo una reunión.'],
    }),
    say('mail', 'facundo', 'Dale. Te espero acá, que tengo que estudiar.', 'Beleza. Te espero aqui, que eu tenho que estudar.'),
    tell('boss', 'Na chamada, o chefe pede um relatório. Julian promete mandar por e-mail, em espanhol, para treinar.'),
    say('send', 'julian', 'Perfecto, te mando un mail esta tarde.', 'Perfeito, te mando um e-mail hoje à tarde.'),
    note(
      'mail-note',
      'E-mail é “mail” na Argentina, dito “meil”. E reunião é “reunión”, com acento no “o”.',
    ),
    tell('back', 'Depois da reunião, Julian volta à mesa do Facundo, cheia de livros e fotocópias.'),
    say('studies', 'julian', '¿Qué estudiás? Pensé que laburabas en un bar.', 'O que você estuda? Achei que você trabalhava num bar.'),
    say('student', 'facundo', 'Las dos cosas. Soy estudiante de arquitectura y los domingos laburo en un bar.', 'As duas coisas. Sou estudante de arquitetura e aos domingos trabalho num bar.'),
    note(
      'uba-note',
      'A universidade pública argentina é gratuita, inclusive para estrangeiros. Muitos estudantes trabalham ao mesmo tempo, como o Facundo.',
    ),
    ask('what-student', {
      speaker: 'facundo',
      said: ['Soy estudiante de arquitectura.', 'Sou estudante de arquitetura.'],
      prompt: 'O que o Facundo faz durante a semana?',
      answerIn: 'base',
      options: [
        ['Es profesor.', 'Ele é professor.', 'Professor seria “profesor”. Ele é estudante.'],
        ['Es arquitecto.', 'Ele é arquiteto.', 'Ainda não! Ele é estudante de arquitetura.'],
        ['Es estudiante.', 'Ele é estudante.'],
      ],
      cards: ['Soy estudiante.'],
    }),
    tell('friend', 'Uma colega de faculdade do Facundo, a Martina, chega para estudar com ele. Facundo apresenta os dois.'),
    ask('meet', {
      speaker: 'facundo',
      said: ['Martina, él es Julian.', 'Martina, esse é o Julian.'],
      prompt: 'Num tom mais formal, como o Julian a cumprimenta?',
      answerIn: 'target',
      options: [
        ['Mucho gusto.', 'Muito prazer.'],
        ['¿Qué onda?', 'E aí?', 'Para quem acabou de conhecer, “mucho gusto” soa melhor.'],
        ['Chau.', 'Tchau.', 'Ele está chegando, não indo embora.'],
      ],
      cards: ['Mucho gusto.'],
    }),
    say('dedicas', 'facundo', 'Ella siempre pregunta: ¿a qué te dedicás?', 'Ela sempre pergunta: você trabalha com quê?'),
    note('dedicas-note', '“¿A qué te dedicás?” é o jeito educado de perguntar a profissão de alguém. É uma das primeiras perguntas numa conversa.'),
    say('answer', 'julian', 'Hago diseño de apps. Trabajo desde casa.', 'Eu faço design de aplicativos. Trabalho de casa.'),
    say('plan', 'julian', 'Facu, ¿a qué hora salís del laburo el domingo? Quiero ir al bar.', 'Facu, que horas você sai do trabalho no domingo? Quero ir ao bar.'),
    say('time', 'facundo', 'A las doce. Pero vení antes, te invito una birra.', 'À meia-noite. Mas vem antes, te pago uma cerveja.'),
  ],
}
