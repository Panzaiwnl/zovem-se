import type { Episode } from '../types'

/** A draft: a native speaker still has to review the English. */
export const atThePub: Episode = {
  id: 'london-03',
  number: 3,
  title: {
    'pt-BR': 'Uma noite no pub',
  },
  place: 'Southwark',
  situation: 'bar',
  vocabulary: {
    'pt-en': ['Fancy a pint?', 'A pint, please', "It's my round", 'My shout', 'Last orders'],
  },
  steps: [
    {
      type: 'narration',
      id: 'friday',
      text: {
        'pt-BR': 'Sexta à noite, Archie leva Julian a um pub antigo, de madeira escura, perto do rio.',
      },
    },
    {
      type: 'line',
      id: 'fancy',
      speaker: 'archie',
      text: {
        'en-GB': 'Fancy a pint?',
        'pt-BR': 'Bora tomar uma?',
      },
    },
    {
      type: 'choice',
      id: 'what-fancy',
      speaker: 'archie',
      text: {
        'en-GB': 'Fancy a pint?',
        'pt-BR': 'Bora tomar uma?',
      },
      prompt: {
        'pt-BR': 'O que o Archie perguntou?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            'pt-BR': 'Você gosta de pintar?',
            'en-GB': 'Do you like painting?',
          },
          why: {
            'pt-BR': '“Pint” é o copo grande de cerveja.',
          },
        },
        {
          text: {
            'pt-BR': 'Bora tomar uma?',
            'en-GB': 'Fancy a pint?',
          },
          right: true,
        },
        {
          text: {
            'pt-BR': 'Tem uma caneta?',
            'en-GB': 'Have you got a pen?',
          },
          why: {
            'pt-BR': '“Fancy a…?” é um convite: “bora…?”.',
          },
        },
      ],
      cards: {
        'pt-en': ['Fancy a pint?'],
      },
    },
    {
      type: 'line',
      id: 'yes',
      speaker: 'julian',
      text: {
        'en-GB': 'Yes! A pint, please.',
        'pt-BR': 'Bora! Um pint, por favor.',
      },
    },
    {
      type: 'note',
      id: 'bar',
      text: {
        'pt-BR': 'No pub não tem garçom na mesa: você pede e paga no balcão.',
      },
    },
    {
      type: 'line',
      id: 'round',
      speaker: 'archie',
      text: {
        'en-GB': "Right, it's my round.",
        'pt-BR': 'Certo, essa rodada é minha.',
      },
    },
    {
      type: 'choice',
      id: 'what-round',
      speaker: 'archie',
      text: {
        'en-GB': "It's my round.",
        'pt-BR': 'Essa rodada é minha.',
      },
      prompt: {
        'pt-BR': 'O que quer dizer?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            'pt-BR': 'Essa rodada é minha.',
            'en-GB': "It's my round.",
          },
          right: true,
        },
        {
          text: {
            'pt-BR': 'Vou dar uma volta.',
            'en-GB': "I'm going round the block.",
          },
          why: {
            'pt-BR': 'Aqui “round” é a rodada de bebidas.',
          },
        },
        {
          text: {
            'pt-BR': 'É minha vez de jogar.',
            'en-GB': "It's my turn to play.",
          },
          why: {
            'pt-BR': 'No pub, “round” é a rodada que alguém paga.',
          },
        },
      ],
      cards: {
        'pt-en': ["It's my round"],
      },
    },
    {
      type: 'narration',
      id: 'bell',
      text: {
        'pt-BR': 'Mais tarde, o sino toca: são os últimos pedidos. Julian quer pagar a próxima.',
      },
    },
    {
      type: 'choice',
      id: 'my-shout',
      speaker: 'archie',
      text: {
        'en-GB': 'Last orders!',
        'pt-BR': 'Últimos pedidos!',
      },
      prompt: {
        'pt-BR': 'Ajude o Julian a dizer que ele paga.',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            'en-GB': 'Bottoms up!',
            'pt-BR': 'Vira!',
          },
          why: {
            'pt-BR': '“Bottoms up” é para brindar: “vira!”.',
          },
        },
        {
          text: {
            'en-GB': 'Crisps',
            'pt-BR': 'Batata chips',
          },
          why: {
            'pt-BR': '“Crisps” é batata chips.',
          },
        },
        {
          text: {
            'en-GB': 'My shout',
            'pt-BR': 'Eu pago',
          },
          right: true,
        },
      ],
      cards: {
        'pt-en': ['My shout'],
      },
    },
    {
      type: 'line',
      id: 'bottoms-up',
      speaker: 'archie',
      text: {
        'en-GB': 'Cheers, mate. Bottoms up!',
        'pt-BR': 'Valeu, amigo. Vira!',
      },
    },
  ],
}
