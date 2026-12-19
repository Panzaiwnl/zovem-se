import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const atTheMarket: Episode = {
  id: 'croatia-03',
  number: 17,
  title: {
    'pt-BR': 'No mercado de Dolac',
  },
  place: 'Dolac',
  situation: 'compras',
  vocabulary: {
    'pt-hr': [
      'Koliko košta?',
      'Samo gledam.',
      'Preskupo je.',
      'Mogu li platiti karticom?',
      'Mogu li probati?',
      'Imate li manji broj?',
      'Vrećicu, molim.',
      'Gdje je najbliži dućan?',
    ],
  },
  steps: [
    {
      type: 'narration',
      id: 'dolac',
      text: {
        'pt-BR': 'O mercado de Dolac fica atrás da catedral, cheio de guarda-sóis vermelhos. Julian quer levar um presente para a mãe.',
      },
    },
    {
      type: 'narration',
      id: 'game',
      text: {
        'pt-BR': 'Antes de chegar às barracas, Kat propõe um jogo: ela finge ser a vendedora, e ele treina.',
      },
    },
    {
      type: 'line',
      id: 'izvolite',
      speaker: 'kat',
      text: {
        hr: 'Izvolite!',
        'pt-BR': 'Pois não?',
      },
    },
    {
      type: 'note',
      id: 'izvolite-note',
      text: {
        'pt-BR': '“Izvolite” é o que o vendedor diz para atender: “pois não?”. Também serve para entregar algo: “aqui está”.',
      },
    },
    {
      type: 'choice',
      id: 'just-looking',
      speaker: 'kat',
      text: {
        hr: 'Izvolite!',
        'pt-BR': 'Pois não?',
      },
      prompt: {
        'pt-BR': 'Ajude o Julian a dizer que só está olhando.',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            hr: 'Imam temperaturu.',
            'pt-BR': 'Estou com febre.',
          },
          why: {
            'pt-BR': 'Isso é “estou com febre”! Ele só quer olhar.',
          },
        },
        {
          text: {
            hr: 'Samo gledam.',
            'pt-BR': 'Só estou olhando.',
          },
          right: true,
        },
        {
          text: {
            hr: 'Hitno je!',
            'pt-BR': 'É urgente!',
          },
          why: {
            'pt-BR': '“Hitno je” é “é urgente”. Ele só quer olhar.',
          },
        },
      ],
      cards: {
        'pt-hr': ['Samo gledam.'],
      },
    },
    {
      type: 'line',
      id: 'scarf',
      speaker: 'julian',
      text: {
        hr: 'Ovaj šal… Koliko košta?',
        'pt-BR': 'Esse cachecol… quanto custa?',
      },
    },
    {
      type: 'line',
      id: 'thirty',
      speaker: 'kat',
      text: {
        hr: 'Trideset eura.',
        'pt-BR': 'Trinta euros.',
      },
    },
    {
      type: 'choice',
      id: 'too-much',
      speaker: 'julian',
      text: {
        hr: 'Preskupo je!',
        'pt-BR': 'Está caro demais!',
      },
      prompt: {
        'pt-BR': 'O que o Julian achou do preço?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            'pt-BR': 'Está caro demais!',
            hr: 'Preskupo je!',
          },
          right: true,
        },
        {
          text: {
            'pt-BR': 'Está barato!',
            hr: 'Jeftino je!',
          },
          why: {
            'pt-BR': '“Skupo” quer dizer caro, e “pre-” é demais.',
          },
        },
        {
          text: {
            'pt-BR': 'Que bonito!',
            hr: 'Lijepo je!',
          },
          why: {
            'pt-BR': 'Ele falou do preço: “preskupo”, caro demais.',
          },
        },
      ],
      cards: {
        'pt-hr': ['Preskupo je.'],
      },
    },
    {
      type: 'line',
      id: 'twenty',
      speaker: 'kat',
      text: {
        hr: 'Dobro, dvadeset. Može?',
        'pt-BR': 'Tá bom, vinte. Pode ser?',
      },
    },
    {
      type: 'line',
      id: 'card',
      speaker: 'julian',
      text: {
        hr: 'Može! Mogu li platiti karticom?',
        'pt-BR': 'Fechou! Posso pagar com cartão?',
      },
    },
    {
      type: 'choice',
      id: 'what-card',
      speaker: 'julian',
      text: {
        hr: 'Mogu li platiti karticom?',
        'pt-BR': 'Posso pagar com cartão?',
      },
      prompt: {
        'pt-BR': 'O que o Julian perguntou?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            'pt-BR': 'Posso provar?',
            hr: 'Mogu li probati?',
          },
          why: {
            'pt-BR': 'Provar é “probati”. “Platiti” é pagar.',
          },
        },
        {
          text: {
            'pt-BR': 'Posso pagar com cartão?',
            hr: 'Mogu li platiti karticom?',
          },
          right: true,
        },
        {
          text: {
            'pt-BR': 'Tem sacola?',
            hr: 'Imate li vrećicu?',
          },
          why: {
            'pt-BR': 'Sacola é “vrećica”. Ele falou de “kartica”, o cartão.',
          },
        },
      ],
      cards: {
        'pt-hr': ['Mogu li platiti karticom?'],
      },
    },
    {
      type: 'line',
      id: 'bravo',
      speaker: 'kat',
      text: {
        hr: 'Bravo! Sad si pravi Zagrepčanin.',
        'pt-BR': 'Muito bem! Agora você é um zagrebino de verdade.',
      },
    },
    tell('shirt', 'Depois do mercado, Julian quer uma camiseta quadriculada da seleção, para usar no próximo jogo.'),
    say('ducan', 'julian', 'Gdje je najbliži dućan?', 'Onde fica a loja mais perto?'),
    say('corner', 'kat', 'Iza ugla. Ajmo!', 'Ali na esquina. Bora!'),
    tell('shop', 'Na loja, Julian acha a camiseta. Desta vez a vendedora é de verdade.'),
    say('probati', 'julian', 'Mogu li probati?', 'Posso provar?'),
    tell('too-big', 'A camiseta ficou enorme.'),
    ask('smaller', {
      speaker: 'kat',
      said: ['Prevelika je!', 'Tá grande demais!'],
      prompt: 'Julian quer um tamanho menor. O que ele pergunta à vendedora?',
      answerIn: 'target',
      options: [
        ['Preskupo je.', 'Tá caro demais.', 'Isso fala do preço. Ele quer um tamanho menor.'],
        ['Samo gledam.', 'Só tô olhando.', 'Ele já escolheu! Agora quer um número menor.'],
        ['Imate li manji broj?', 'Tem um número menor?'],
      ],
      cards: ['Imate li manji broj?'],
    }),
    note('broj', '“Broj”, número, serve para roupa e sapato. Com quem atende na loja, use “imate”, a forma educada de “Vi”.'),
    say('bag', 'julian', 'Vrećicu, molim.', 'Uma sacola, por favor.'),
    note('bag-note', 'No mercado e em muitas lojas, a sacola é cobrada à parte. Por isso tanta gente anda com a própria.'),
    say('kockasti', 'kat', 'Ha, kockasti! Sad si spreman za utakmicu.', 'Rá, quadriculado! Agora você tá pronto pro jogo.'),
  ],
}
