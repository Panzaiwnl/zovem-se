import type { Episode } from '../types'

/** A draft: a native speaker still has to review the Croatian and the Portuguese. */
export const atTheBeachBar: Episode = {
  id: 'rio-03',
  number: 4,
  title: {
    hr: 'Na plaži i u baru',
  },
  place: 'Ipanema',
  situation: 'bar',
  vocabulary: {
    'hr-pt': ['Água de coco', 'Quanto é?', 'Me vê um chope, por favor', 'Saúde!', 'É por minha conta'],
  },
  steps: [
    {
      type: 'narration',
      id: 'hot',
      text: {
        hr: 'Na Ipanemi je jako vruće. Prodavači prolaze plažom i viču što prodaju.',
      },
    },
    {
      type: 'line',
      id: 'coconut',
      speaker: 'julian',
      text: {
        'pt-BR': 'Mó calor! Bora tomar uma água de coco?',
        hr: 'Kakva vrućina! Hoćemo kokosovu vodu?',
      },
    },
    {
      type: 'choice',
      id: 'what-julian-wants',
      speaker: 'julian',
      text: {
        'pt-BR': 'Bora tomar uma água de coco?',
        hr: 'Hoćemo kokosovu vodu?',
      },
      prompt: {
        hr: 'Što Julian predlaže?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            hr: 'Idemo kući?',
            'pt-BR': 'Bora pra casa?',
          },
          why: {
            hr: 'Julian govori o piću: „água de coco”.',
          },
        },
        {
          text: {
            hr: 'Da popiju kokosovu vodu.',
            'pt-BR': 'Bora tomar uma água de coco?',
          },
          right: true,
        },
        {
          text: {
            hr: 'Idemo plivati?',
            'pt-BR': 'Bora nadar?',
          },
          why: {
            hr: '„Tomar” ovdje znači piti, a „água de coco” je kokosova voda.',
          },
        },
      ],
      cards: {
        'hr-pt': ['Água de coco'],
      },
    },
    {
      type: 'line',
      id: 'how-much',
      speaker: 'kat',
      text: {
        'pt-BR': 'Bora! Quanto é?',
        hr: 'Idemo! Koliko košta?',
      },
    },
    {
      type: 'note',
      id: 'beach-sellers',
      text: {
        hr: 'Na plaži u Riju prodavači dolaze do tebe: piće, mate s limunom i kolutići „Biscoito Globo”.',
      },
    },
    {
      type: 'narration',
      id: 'evening',
      text: {
        hr: 'Navečer odu u bar blizu plaže. Kat želi sama naručiti pivo, kao prava Kariokinja.',
      },
    },
    {
      type: 'choice',
      id: 'order-beer',
      speaker: 'julian',
      text: {
        'pt-BR': 'O que tu vai pedir?',
        hr: 'Što ćeš naručiti?',
      },
      prompt: {
        hr: 'Pomozi Kat da naruči pivo.',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            'pt-BR': 'Me vê um chope, por favor',
            hr: 'Jedno točeno pivo, molim',
          },
          right: true,
        },
        {
          text: {
            'pt-BR': 'Fica com o troco',
            hr: 'Zadrži ostatak',
          },
          why: {
            hr: '„Fica com o troco” znači „zadrži ostatak”. Kat želi naručiti.',
          },
        },
        {
          text: {
            'pt-BR': 'Canga',
            hr: 'Marama za plažu',
          },
          why: {
            hr: '„Canga” je marama za plažu, ne piće.',
          },
        },
      ],
      cards: {
        'hr-pt': ['Me vê um chope, por favor'],
      },
    },
    {
      type: 'line',
      id: 'cheers',
      speaker: 'kat',
      text: {
        'pt-BR': 'Saúde!',
        hr: 'Živjeli!',
      },
    },
    {
      type: 'line',
      id: 'my-treat',
      speaker: 'julian',
      text: {
        'pt-BR': 'Saúde! Hoje é por minha conta.',
        hr: 'Živjeli! Danas ja častim.',
      },
    },
    {
      type: 'choice',
      id: 'what-treat',
      speaker: 'julian',
      text: {
        'pt-BR': 'É por minha conta.',
        hr: 'Ja častim.',
      },
      prompt: {
        hr: 'Što to znači?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            hr: 'Račun, molim.',
            'pt-BR': 'A conta, por favor.',
          },
          why: {
            hr: 'To je kad tražiš račun. Julian kaže da on plaća.',
          },
        },
        {
          text: {
            hr: 'Idemo kući.',
            'pt-BR': 'Bora pra casa.',
          },
          why: {
            hr: 'Julian govori o plaćanju: „por minha conta”.',
          },
        },
        {
          text: {
            hr: 'Ja častim.',
            'pt-BR': 'É por minha conta.',
          },
          right: true,
        },
      ],
      cards: {
        'hr-pt': ['É por minha conta'],
      },
    },
    {
      type: 'line',
      id: 'thanks',
      speaker: 'kat',
      text: {
        'pt-BR': 'Valeu, Julian!',
        hr: 'Hvala, Julian!',
      },
    },
  ],
}
