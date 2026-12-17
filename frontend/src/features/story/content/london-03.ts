import pub from '../../../assets/scenes/london-pub.webp'
import type { Episode } from '../types'
import { ask, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const atThePub: Episode = {
  id: 'london-03',
  number: 5,
  title: {
    'pt-BR': 'Uma noite no pub',
  },
  place: 'Southwark',
  picture: { image: pub, from: 8 },
  situation: 'bar',
  vocabulary: {
    'pt-en': [
      'Fancy a pint?',
      'A pint, please',
      'A pint of lager',
      'A half',
      'Crisps',
      'How much is it?',
      "It's my round",
      'Pub quiz',
      "I'm buzzing",
      "Where's the loo?",
      'Last orders',
      'My shout',
      'Same again?',
      'Bottoms up!',
    ],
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
    say(
      'lager',
      'archie',
      "A pint of lager for my friend, and I'll just have a half. And some crisps, please.",
      'Um pint de cerveja clara para o meu amigo, e para mim só meio. E umas batatinhas, por favor.',
    ),
    say('how-much', 'julian', 'How much is it?', 'Quanto é?'),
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
    tell('quiz', 'Às oito, o dono do pub liga o microfone. Toda sexta tem jogo de perguntas, e o Archie já tem uma equipe.'),
    say('pub-quiz', 'archie', "It's pub quiz night! Our team needs someone who knows about football.", 'É noite de pub quiz! A nossa equipe precisa de alguém que entenda de futebol.'),
    say('buzzing', 'julian', "I'm buzzing! Football is my thing.", 'Tô animadíssimo! Futebol é comigo mesmo.'),
    ask('what-buzzing', {
      speaker: 'julian',
      said: ["I'm buzzing!", 'Tô animadíssimo!'],
      prompt: 'Como o Julian está?',
      answerIn: 'base',
      options: [
        ["I'm busy!", 'Ocupado.', '“Busy” é ocupado. “Buzzing” é animado, empolgado.'],
        ["I'm buzzing!", 'Animadíssimo.'],
        ["I'm drunk!", 'Bêbado.', 'Ainda é o primeiro pint! “Buzzing” é animado.'],
      ],
      cards: ["I'm buzzing"],
    }),
    say('loo', 'julian', "Before we start… where's the loo?", 'Antes de começar… onde fica o banheiro?'),
    say('stairs', 'archie', 'Down the stairs, on the left. Be quick, the first question is about football!', 'Descendo a escada, à esquerda. Rápido, a primeira pergunta é de futebol!'),
    {
      type: 'narration',
      id: 'bell',
      text: {
        'pt-BR': 'A equipe do Archie termina em segundo, graças ao Julian. Mais tarde, o sino toca: são os últimos pedidos. Julian quer pagar a próxima.',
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
        'en-GB': 'Cheers, mate. Same again? Bottoms up!',
        'pt-BR': 'Valeu, amigo. Mais uma igual? Vira!',
      },
    },
  ],
}
