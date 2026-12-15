import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const byTram: Episode = {
  id: 'croatia-02',
  number: 12,
  title: {
    'pt-BR': 'De bonde pelo centro',
  },
  place: 'Trg bana Jelačića',
  situation: 'transporte',
  vocabulary: {
    'pt-hr': [
      'Gdje je autobusna stanica?',
      'Jednu kartu, molim.',
      'Koliko košta karta?',
      'Ide li ovaj tramvaj u centar?',
      'Izgubio sam se.',
      'Gdje je kolodvor?',
      'Možete mi pozvati taksi?',
      'Stanite ovdje, molim.',
    ],
  },
  steps: [
    {
      type: 'narration',
      id: 'plan',
      text: {
        'pt-BR': 'Julian e Kat combinaram de ir ao centro de Zagreb. Ela foi buscá-lo no albergue, do outro lado da cidade.',
      },
    },
    {
      type: 'line',
      id: 'tram',
      speaker: 'kat',
      text: {
        hr: 'Bok! Idemo tramvajem?',
        'pt-BR': 'Oi! Vamos de bonde?',
      },
    },
    {
      type: 'line',
      id: 'ok',
      speaker: 'julian',
      text: {
        hr: 'Može! Gdje je stanica?',
        'pt-BR': 'Fechou! Onde é o ponto?',
      },
    },
    {
      type: 'note',
      id: 'blue',
      text: {
        'pt-BR': 'Zagreb não tem metrô. Quem leva a cidade são os bondes azuis, o “tramvaj”.',
      },
    },
    {
      type: 'line',
      id: 'ticket-first',
      speaker: 'kat',
      text: {
        hr: 'Tamo, preko ceste. Ali prvo karta!',
        'pt-BR': 'Ali, do outro lado da rua. Mas primeiro, a passagem!',
      },
    },
    {
      type: 'choice',
      id: 'ask-ticket',
      speaker: 'kat',
      text: {
        hr: 'Što trebaš?',
        'pt-BR': 'Do que você precisa?',
      },
      prompt: {
        'pt-BR': 'Ajude o Julian a pedir uma passagem na banca.',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            hr: 'Jednu kartu, molim.',
            'pt-BR': 'Uma passagem, por favor.',
          },
          right: true,
        },
        {
          text: {
            hr: 'Račun, molim.',
            'pt-BR': 'A conta, por favor.',
          },
          why: {
            'pt-BR': '“Račun” é a conta, no bar. Ele quer uma passagem: “karta”.',
          },
        },
        {
          text: {
            hr: 'Laku noć!',
            'pt-BR': 'Boa noite!',
          },
          why: {
            'pt-BR': '“Laku noć” é para a hora de dormir. Ele quer uma passagem.',
          },
        },
      ],
      cards: {
        'pt-hr': ['Jednu kartu, molim.'],
      },
    },
    {
      type: 'line',
      id: 'price',
      speaker: 'julian',
      text: {
        hr: 'Koliko košta karta?',
        'pt-BR': 'Quanto custa a passagem?',
      },
    },
    {
      type: 'choice',
      id: 'what-price',
      speaker: 'julian',
      text: {
        hr: 'Koliko košta karta?',
        'pt-BR': 'Quanto custa a passagem?',
      },
      prompt: {
        'pt-BR': 'O que o Julian perguntou?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            'pt-BR': 'Onde fica o ponto?',
            hr: 'Gdje je stanica?',
          },
          why: {
            'pt-BR': 'Isso seria “Gdje je stanica?”. “Koliko” quer dizer quanto.',
          },
        },
        {
          text: {
            'pt-BR': 'Quanto custa a passagem?',
            hr: 'Koliko košta karta?',
          },
          right: true,
        },
        {
          text: {
            'pt-BR': 'Que horas sai o bonde?',
            hr: 'Kada ide tramvaj?',
          },
          why: {
            'pt-BR': 'Repare em “koliko košta”: quanto custa.',
          },
        },
      ],
      cards: {
        'pt-hr': ['Koliko košta karta?'],
      },
    },
    {
      type: 'narration',
      id: 'window',
      text: {
        'pt-BR': 'No bonde, Julian olha pela janela e não reconhece nada. Melhor perguntar.',
      },
    },
    {
      type: 'line',
      id: 'right-tram',
      speaker: 'julian',
      text: {
        hr: 'Ide li ovaj tramvaj u centar?',
        'pt-BR': 'Esse bonde vai pro centro?',
      },
    },
    {
      type: 'line',
      id: 'two-stops',
      speaker: 'kat',
      text: {
        hr: 'Ide! Još dvije stanice.',
        'pt-BR': 'Vai! Mais duas paradas.',
      },
    },
    {
      type: 'choice',
      id: 'does-it-go',
      speaker: 'kat',
      text: {
        hr: 'Ide! Još dvije stanice.',
        'pt-BR': 'Vai! Mais duas paradas.',
      },
      prompt: {
        'pt-BR': 'O bonde vai para o centro?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            'pt-BR': 'Não, é o bonde errado.',
            hr: 'Ne, to je krivi tramvaj.',
          },
          why: {
            'pt-BR': '“Ide” quer dizer que vai. A Kat confirmou.',
          },
        },
        {
          text: {
            'pt-BR': 'Vai, mas só amanhã.',
            hr: 'Ide, ali tek sutra.',
          },
          why: {
            'pt-BR': 'A Kat falou de paradas, não de amanhã: “još dvije stanice”.',
          },
        },
        {
          text: {
            'pt-BR': 'Vai, faltam duas paradas.',
            hr: 'Ide! Još dvije stanice.',
          },
          right: true,
        },
      ],
      cards: {
        'pt-hr': ['Ide li ovaj tramvaj u centar?'],
      },
    },
    {
      type: 'line',
      id: 'lost',
      speaker: 'julian',
      text: {
        hr: 'Bez tebe bih se izgubio!',
        'pt-BR': 'Sem você, eu ia me perder!',
      },
    },
    tell(
      'station',
      'No centro, os dois se separam: Kat vai trabalhar, e Julian quer ir sozinho à estação de trem ver os horários para o litoral.',
    ),
    say('kolodvor', 'julian', 'Gdje je kolodvor?', 'Onde fica a estação?'),
    say('kolodvor-way', 'kat', 'Ravno pa desno. Deset minuta pješice.', 'Reto e depois à direita. Dez minutos a pé.'),
    note(
      'kolodvor-note',
      '“Kolodvor” é a estação de trem. A rodoviária é o “autobusni kolodvor”, e o ponto de ônibus, a “autobusna stanica”.',
    ),
    tell('alone', 'Meia hora depois, Julian andou demais e não sabe mais onde está. Ele liga para a Kat.'),
    ask('lost-call', {
      speaker: 'kat',
      said: ['Halo? Julian?', 'Alô? Julian?'],
      prompt: 'Como Julian diz que se perdeu?',
      answerIn: 'target',
      options: [
        ['Izgubila sam se.', 'Me perdi.', 'Essa é a forma de mulher. Julian diz “izgubio”.'],
        ['Izgubio sam se.', 'Me perdi.'],
        ['Ide li ovaj tramvaj u centar?', 'Esse bonde vai pro centro?', 'Ele nem está num bonde. Primeiro precisa contar que se perdeu.'],
      ],
      cards: ['Izgubio sam se.'],
    }),
    say(
      'ask-someone',
      'kat',
      'Nema frke! Pitaj nekoga: „Gdje je autobusna stanica?“',
      'Sem estresse! Pergunta pra alguém: “Onde fica o ponto de ônibus?”',
    ),
    tell('rain', 'Começa a chover forte. Julian entra num café e pede ajuda ao garçom, que ele não conhece.'),
    say('taxi', 'julian', 'Možete mi pozvati taksi?', 'Pode chamar um táxi pra mim?'),
    note('taxi-note', 'Com quem ele não conhece, Julian usa “možete”, a forma de “Vi”. É o jeito educado de pedir.'),
    tell('ride', 'No táxi, Julian reconhece o prédio amarelo da estação e pede para descer.'),
    say('stop', 'julian', 'Stanite ovdje, molim.', 'Pare aqui, por favor.'),
    say('thanks', 'julian', 'Hvala! Doviđenja!', 'Obrigado! Até logo!'),
  ],
}
