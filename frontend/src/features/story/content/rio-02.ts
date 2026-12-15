import type { Episode } from '../types'

/** A draft: a native speaker still has to review the Croatian and the Portuguese. */
export const busToTheBeach: Episode = {
  id: 'rio-02',
  number: 2,
  title: {
    hr: 'Autobusom do plaže',
  },
  place: 'Copacabana',
  situation: 'transporte',
  vocabulary: {
    'hr-pt': [
      'Onde fica o ponto de ônibus?',
      'Esse ônibus vai pro Centro?',
      'Uma passagem, por favor.',
      'Pode parar aqui, por favor.',
      'Tô perdido.',
    ],
  },
  steps: [
    {
      type: 'narration',
      id: 'second-day',
      text: {
        hr: 'Drugi dan u Riju. Kat želi vidjeti Ipanemu, a Julian predlaže autobus, kao pravi Karioke.',
      },
    },
    {
      type: 'line',
      id: 'bus',
      speaker: 'julian',
      text: {
        'pt-BR': 'Bora de ônibus? É mais barato.',
        hr: 'Idemo autobusom? Jeftinije je.',
      },
    },
    {
      type: 'choice',
      id: 'where-stop',
      speaker: 'julian',
      text: {
        'pt-BR': 'Bora de ônibus?',
        hr: 'Idemo autobusom?',
      },
      prompt: {
        hr: 'Pomozi Kat da pita gdje je stanica.',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            'pt-BR': 'Onde fica o hospital?',
            hr: 'Gdje je bolnica?',
          },
          why: {
            hr: '“Hospital” je bolnica. Kat traži stanicu.',
          },
        },
        {
          text: {
            'pt-BR': 'Tem troco?',
            hr: 'Imaš sitno?',
          },
          why: {
            hr: '“Tem troco?” pita za sitniš. Kat traži stanicu.',
          },
        },
        {
          text: {
            'pt-BR': 'Onde fica o ponto de ônibus?',
            hr: 'Gdje je autobusna stanica?',
          },
          right: true,
        },
      ],
      cards: {
        'hr-pt': ['Onde fica o ponto de ônibus?'],
      },
    },
    {
      type: 'note',
      id: 'wave',
      text: {
        hr: 'U Riju autobus zovu i „busão”. Na stanici treba mahnuti rukom, inače autobus ne stane.',
      },
    },
    {
      type: 'line',
      id: 'other-bus',
      speaker: 'julian',
      text: {
        'pt-BR': 'Ó, esse ônibus vai pro Centro. O nosso é o outro.',
        hr: 'Gle, ovaj ide u centar. Naš je onaj drugi.',
      },
    },
    {
      type: 'choice',
      id: 'what-bus',
      speaker: 'julian',
      text: {
        'pt-BR': 'Esse ônibus vai pro Centro.',
        hr: 'Ovaj autobus ide u centar.',
      },
      prompt: {
        hr: 'Što je Julian rekao?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            hr: 'Ovaj autobus ide u centar.',
            'pt-BR': 'Esse ônibus vai pro Centro.',
          },
          right: true,
        },
        {
          text: {
            hr: 'Ovaj autobus je pun.',
            'pt-BR': 'Esse ônibus tá lotado.',
          },
          why: {
            hr: '„Vai pro Centro” znači da ide u centar.',
          },
        },
        {
          text: {
            hr: 'Ovaj autobus je besplatan.',
            'pt-BR': 'Esse ônibus é de graça.',
          },
          why: {
            hr: 'Julian je rekao kamo autobus ide: „pro Centro”.',
          },
        },
      ],
      cards: {
        'hr-pt': ['Esse ônibus vai pro Centro?'],
      },
    },
    {
      type: 'narration',
      id: 'window',
      text: {
        hr: 'U autobusu Kat gleda more kroz prozor. Kad ugleda plažu, sjeti se rečenice koju je naučila.',
      },
    },
    {
      type: 'choice',
      id: 'stop-here',
      speaker: 'julian',
      text: {
        'pt-BR': 'Chegamos! Fala com o motorista.',
        hr: 'Stigli smo! Reci vozaču.',
      },
      prompt: {
        hr: 'Što Kat kaže vozaču?',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            'pt-BR': 'Tô com febre.',
            hr: 'Imam temperaturu.',
          },
          why: {
            hr: 'To znači „imam temperaturu”! Kat želi izaći.',
          },
        },
        {
          text: {
            'pt-BR': 'Pode parar aqui, por favor.',
            hr: 'Možete stati ovdje, molim.',
          },
          right: true,
        },
        {
          text: {
            'pt-BR': 'Quanto custa?',
            hr: 'Koliko košta?',
          },
          why: {
            hr: 'To je pitanje o cijeni. Kat želi izaći.',
          },
        },
      ],
      cards: {
        'hr-pt': ['Pode parar aqui, por favor.'],
      },
    },
    {
      type: 'line',
      id: 'stop',
      speaker: 'kat',
      text: {
        'pt-BR': 'Pode parar aqui, por favor!',
        hr: 'Možete stati ovdje, molim!',
      },
    },
    {
      type: 'line',
      id: 'beach',
      speaker: 'julian',
      text: {
        'pt-BR': 'Mandou bem! Partiu praia!',
        hr: 'Bravo! Idemo na plažu!',
      },
    },
  ],
}
