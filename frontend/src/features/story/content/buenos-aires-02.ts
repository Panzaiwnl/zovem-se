import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const byColectivo: Episode = {
  id: 'buenos-aires-02',
  number: 12,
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
      'Estoy perdido.',
      '¿Dónde está el subte?',
      '¿Me pedís un taxi?',
    ],
  },
  steps: [
    {
      type: 'narration',
      id: 'palermo',
      text: {
        'pt-BR': 'Até hoje, Julian andou de carona e de táxi. O Facundo decide que chega: vai ensinar a andar de colectivo, a caminho de Palermo.',
      },
    },
    say('lost', 'julian', 'Estoy perdido. ¿Dónde para el colectivo?', 'Tô perdido. Onde para o ônibus?'),
    note('parada-note', 'O ponto de ônibus é “la parada”. Em Buenos Aires, cada placa lista as linhas pelo número, e são mais de cem.'),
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
    say('boleto', 'julian', '¿Cuánto sale el boleto?', 'Quanto custa a passagem?'),
    note('boleto-note', 'O preço da passagem muda com a distância. Em muitas linhas, você diz ao motorista até onde vai antes de encostar o SUBE.'),
    say('centro', 'julian', '¿Este bondi va al centro?', 'Esse ônibus vai pro centro?'),
    say('other-way', 'facundo', '¡No, boludo! Vamos a Palermo, para el otro lado.', 'Não, mano! A gente vai pra Palermo, pro outro lado.'),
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
    tell('night', 'À noite, na volta, Julian quer pegar o metrô. Mas já passa da meia-noite.'),
    say('subte', 'julian', '¿Dónde está el subte?', 'Onde fica o metrô?'),
    say('closed', 'facundo', 'A esta hora el subte está cerrado.', 'A essa hora o metrô tá fechado.'),
    ask('taxi', {
      speaker: 'facundo',
      said: ['A esta hora el subte está cerrado.', 'A essa hora o metrô tá fechado.'],
      prompt: 'Julian está sem bateria. Como ele pede ao Facundo para chamar um táxi?',
      answerIn: 'target',
      options: [
        ['¿Este bondi va al centro?', 'Esse ônibus vai pro centro?', 'Isso é sobre o ônibus. Ele quer um táxi.'],
        ['¿Me pedís un taxi?', 'Você me chama um táxi?'],
        ['Pará acá, por favor.', 'Para aqui, por favor.', 'Isso é para descer. Ele quer chamar um táxi.'],
      ],
      cards: ['¿Me pedís un taxi?'],
    }),
  ],
}
