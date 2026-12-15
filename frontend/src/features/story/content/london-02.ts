import type { Episode } from '../types'

/** A draft: a native speaker still has to review the English. */
export const mindTheGap: Episode = {
  id: 'london-02',
  number: 2,
  title: {
    'pt-BR': 'Mind the gap',
  },
  place: 'Camden',
  situation: 'transporte',
  vocabulary: {
    'pt-en': [
      "Where's the bus stop?",
      'Does this bus go to the city centre?',
      "Where's the nearest Tube station?",
      'A single to Victoria, please.',
      "I'm lost.",
    ],
  },
  steps: [
    {
      type: 'narration',
      id: 'camden',
      text: {
        'pt-BR': 'Archie convidou Julian para conhecer Camden. O jeito mais rápido é de metrô, que os londrinos chamam de Tube.',
      },
    },
    {
      type: 'choice',
      id: 'where-tube',
      speaker: 'archie',
      text: {
        'en-GB': 'Shall we take the Tube?',
        'pt-BR': 'Vamos de metrô?',
      },
      prompt: {
        'pt-BR': 'Ajude o Julian a perguntar onde fica a estação.',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            'en-GB': "Where's the nearest chemist?",
            'pt-BR': 'Onde fica a farmácia mais perto?',
          },
          why: {
            'pt-BR': '“Chemist” é farmácia. Ele quer a estação de metrô.',
          },
        },
        {
          text: {
            'en-GB': 'Can I try it on?',
            'pt-BR': 'Posso provar?',
          },
          why: {
            'pt-BR': 'Isso é para provar roupa. Ele quer a estação de metrô.',
          },
        },
        {
          text: {
            'en-GB': "Where's the nearest Tube station?",
            'pt-BR': 'Onde fica a estação de metrô mais perto?',
          },
          right: true,
        },
      ],
      cards: {
        'pt-en': ["Where's the nearest Tube station?"],
      },
    },
    {
      type: 'line',
      id: 'oyster',
      speaker: 'archie',
      text: {
        'en-GB': 'Just round the corner. Have you got an Oyster card?',
        'pt-BR': 'Logo ali. Você tem um Oyster?',
      },
    },
    {
      type: 'note',
      id: 'oyster-note',
      text: {
        'pt-BR': 'O Oyster é o cartão do transporte de Londres. Também dá para pagar encostando o cartão do banco na catraca.',
      },
    },
    {
      type: 'narration',
      id: 'gap',
      text: {
        'pt-BR': 'Na plataforma, uma voz repete: “Mind the gap”. Julian acha graça e pergunta o que é.',
      },
    },
    {
      type: 'line',
      id: 'gap-means',
      speaker: 'archie',
      text: {
        'en-GB': 'It means watch your step, mate.',
        'pt-BR': 'Quer dizer: cuidado com o vão, amigo.',
      },
    },
    {
      type: 'narration',
      id: 'alone',
      text: {
        'pt-BR': 'Na volta, Julian pega sozinho um ônibus vermelho de dois andares e quer ter certeza da direção.',
      },
    },
    {
      type: 'choice',
      id: 'ask-driver',
      speaker: 'archie',
      text: {
        'en-GB': 'Ask the driver, go on!',
        'pt-BR': 'Pergunta pro motorista, vai!',
      },
      prompt: {
        'pt-BR': 'O que o Julian pergunta?',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            'en-GB': 'Does this bus go to the city centre?',
            'pt-BR': 'Esse ônibus vai pro centro?',
          },
          right: true,
        },
        {
          text: {
            'en-GB': 'What time do you finish work?',
            'pt-BR': 'Que horas você sai do trabalho?',
          },
          why: {
            'pt-BR': 'Isso pergunta do trabalho do motorista. Ele quer saber a direção.',
          },
        },
        {
          text: {
            'en-GB': "I'm a student.",
            'pt-BR': 'Sou estudante.',
          },
          why: {
            'pt-BR': 'Isso é “sou estudante”. Ele quer saber a direção.',
          },
        },
      ],
      cards: {
        'pt-en': ['Does this bus go to the city centre?'],
      },
    },
    {
      type: 'line',
      id: 'call-me',
      speaker: 'archie',
      text: {
        'en-GB': 'If you get lost, just ring me.',
        'pt-BR': 'Se você se perder, é só me ligar.',
      },
    },
    {
      type: 'choice',
      id: 'say-lost',
      speaker: 'archie',
      text: {
        'en-GB': 'If you get lost, just ring me.',
        'pt-BR': 'Se você se perder, é só me ligar.',
      },
      prompt: {
        'pt-BR': 'Como o Julian diria que está perdido?',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            'en-GB': "I've got a meeting.",
            'pt-BR': 'Tenho uma reunião.',
          },
          why: {
            'pt-BR': 'Isso é “tenho uma reunião”.',
          },
        },
        {
          text: {
            'en-GB': "I'm lost.",
            'pt-BR': 'Estou perdido.',
          },
          right: true,
        },
        {
          text: {
            'en-GB': "I'm a student.",
            'pt-BR': 'Sou estudante.',
          },
          why: {
            'pt-BR': 'Isso é “sou estudante”.',
          },
        },
      ],
      cards: {
        'pt-en': ["I'm lost."],
      },
    },
    {
      type: 'line',
      id: 'cheers',
      speaker: 'julian',
      text: {
        'en-GB': 'Cheers, mate!',
        'pt-BR': 'Valeu, amigo!',
      },
    },
  ],
}
