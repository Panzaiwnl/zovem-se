import type { Episode } from '../types'

/** A draft: a native speaker still has to review the Spanish. */
export const byColectivo: Episode = {
  id: 'buenos-aires-02',
  number: 2,
  title: {
    'pt-BR': 'De colectivo por Buenos Aires',
  },
  place: 'Palermo',
  situation: 'transporte',
  vocabulary: {
    'pt-es': [
      '¿Dónde para el colectivo?',
      '¿Este bondi va al centro?',
      '¿Dónde cargo la SUBE?',
      '¿Cuánto sale el boleto?',
      'Pará acá, por favor.',
    ],
  },
  steps: [
    {
      type: 'narration',
      id: 'palermo',
      text: {
        'pt-BR': 'Facundo quer mostrar Palermo ao Julian. Ele avisa: em Buenos Aires, a cidade se conhece de colectivo.',
      },
    },
    {
      type: 'line',
      id: 'sube',
      speaker: 'facundo',
      text: {
        'es-AR': '¿Tenés la SUBE?',
        'pt-BR': 'Você tem o SUBE?',
      },
    },
    {
      type: 'note',
      id: 'sube-note',
      text: {
        'pt-BR': 'SUBE é o cartão do transporte. O colectivo não aceita dinheiro: sem ele, não dá para subir.',
      },
    },
    {
      type: 'choice',
      id: 'where-load',
      speaker: 'facundo',
      text: {
        'es-AR': '¿Tenés la SUBE?',
        'pt-BR': 'Você tem o SUBE?',
      },
      prompt: {
        'pt-BR': 'Ajude o Julian a perguntar onde carregar o cartão.',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            'es-AR': '¿Dónde está el subte?',
            'pt-BR': 'Onde fica o metrô?',
          },
          why: {
            'pt-BR': '“Subte” é o metrô. Ele quer carregar o cartão.',
          },
        },
        {
          text: {
            'es-AR': '¿Dónde cargo la SUBE?',
            'pt-BR': 'Onde eu carrego o SUBE?',
          },
          right: true,
        },
        {
          text: {
            'es-AR': '¿Tenés cambio?',
            'pt-BR': 'Tem troco?',
          },
          why: {
            'pt-BR': 'Isso é “tem troco?”. Ele quer carregar o cartão.',
          },
        },
      ],
      cards: {
        'pt-es': ['¿Dónde cargo la SUBE?'],
      },
    },
    {
      type: 'line',
      id: 'kiosk',
      speaker: 'facundo',
      text: {
        'es-AR': 'En el kiosco. Dale, que viene el bondi.',
        'pt-BR': 'No quiosque. Vamos, que o ônibus tá vindo.',
      },
    },
    {
      type: 'choice',
      id: 'what-comes',
      speaker: 'facundo',
      text: {
        'es-AR': 'Dale, que viene el bondi.',
        'pt-BR': 'Vamos, que o ônibus tá vindo.',
      },
      prompt: {
        'pt-BR': 'O que está chegando?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            'pt-BR': 'O ônibus.',
            'es-AR': 'Viene el bondi.',
          },
          right: true,
        },
        {
          text: {
            'pt-BR': 'O metrô.',
            'es-AR': 'Viene el subte.',
          },
          why: {
            'pt-BR': '“Bondi” é ônibus, na gíria. Metrô é “subte”.',
          },
        },
        {
          text: {
            'pt-BR': 'O táxi.',
            'es-AR': 'Viene el taxi.',
          },
          why: {
            'pt-BR': '“Bondi” é ônibus, na gíria portenha.',
          },
        },
      ],
      cards: {
        'pt-es': ['¿Este bondi va al centro?'],
      },
    },
    {
      type: 'narration',
      id: 'trees',
      text: {
        'pt-BR': 'No colectivo, Julian fica de olho na janela. Quando vê as árvores de Palermo, sabe o que dizer.',
      },
    },
    {
      type: 'choice',
      id: 'stop-here',
      speaker: 'facundo',
      text: {
        'es-AR': '¡Llegamos! Decile al chofer.',
        'pt-BR': 'Chegamos! Fala pro motorista.',
      },
      prompt: {
        'pt-BR': 'O que o Julian diz?',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            'es-AR': 'Me siento mal.',
            'pt-BR': 'Estou passando mal.',
          },
          why: {
            'pt-BR': 'Isso é “estou passando mal”. Ele quer descer.',
          },
        },
        {
          text: {
            'es-AR': '¿Cuánto sale?',
            'pt-BR': 'Quanto custa?',
          },
          why: {
            'pt-BR': 'Isso pergunta o preço. Ele quer descer.',
          },
        },
        {
          text: {
            'es-AR': 'Pará acá, por favor.',
            'pt-BR': 'Para aqui, por favor.',
          },
          right: true,
        },
      ],
      cards: {
        'pt-es': ['Pará acá, por favor.'],
      },
    },
    {
      type: 'line',
      id: 'stop',
      speaker: 'julian',
      text: {
        'es-AR': '¡Pará acá, por favor!',
        'pt-BR': 'Para aqui, por favor!',
      },
    },
    {
      type: 'line',
      id: 'porteno',
      speaker: 'facundo',
      text: {
        'es-AR': '¡Muy bien! Ya sos re porteño.',
        'pt-BR': 'Muito bem! Você já é bem portenho.',
      },
    },
  ],
}
