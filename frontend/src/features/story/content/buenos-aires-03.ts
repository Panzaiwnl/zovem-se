import type { Episode } from '../types'

/** A draft: a native speaker still has to review the Spanish. */
export const atSanTelmo: Episode = {
  id: 'buenos-aires-03',
  number: 3,
  title: {
    'pt-BR': 'Na feira de San Telmo',
  },
  place: 'San Telmo',
  situation: 'compras',
  vocabulary: {
    'pt-es': ['¿Cuánto sale?', 'Está carísimo.', '¿Puedo pagar con tarjeta?', '¿Me lo puedo probar?', 'Solo estoy mirando.'],
  },
  steps: [
    {
      type: 'narration',
      id: 'sunday',
      text: {
        'pt-BR': 'Domingo é dia de feira em San Telmo. Julian quer levar uma camisa do Boca de presente, e Facundo vai junto para ajudar.',
      },
    },
    {
      type: 'line',
      id: 'price',
      speaker: 'julian',
      text: {
        'es-AR': '¿Cuánto sale?',
        'pt-BR': 'Quanto custa?',
      },
    },
    {
      type: 'line',
      id: 'lucas',
      speaker: 'facundo',
      text: {
        'es-AR': 'Esa sale veinte lucas.',
        'pt-BR': 'Essa custa vinte mil.',
      },
    },
    {
      type: 'choice',
      id: 'how-much',
      speaker: 'facundo',
      text: {
        'es-AR': 'Veinte lucas.',
        'pt-BR': 'Vinte mil.',
      },
      prompt: {
        'pt-BR': 'Quanto custa a camisa?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            'pt-BR': 'Vinte pesos.',
            'es-AR': 'Veinte pesos.',
          },
          why: {
            'pt-BR': '“Luca” é gíria para mil pesos.',
          },
        },
        {
          text: {
            'pt-BR': 'Vinte mil pesos.',
            'es-AR': 'Veinte mil pesos.',
          },
          right: true,
        },
        {
          text: {
            'pt-BR': 'Duzentos pesos.',
            'es-AR': 'Doscientos pesos.',
          },
          why: {
            'pt-BR': '“Veinte lucas” são vinte mil: cada “luca” vale mil.',
          },
        },
      ],
      cards: {
        'pt-es': ['¿Cuánto sale?'],
      },
    },
    {
      type: 'note',
      id: 'haggle',
      text: {
        'pt-BR': 'Na feira, pechinchar é normal. Mas com calma e sorrindo.',
      },
    },
    {
      type: 'choice',
      id: 'too-much',
      speaker: 'facundo',
      text: {
        'es-AR': '¿Y? ¿Qué le decís?',
        'pt-BR': 'E aí? O que você diz pra ele?',
      },
      prompt: {
        'pt-BR': 'Ajude o Julian a dizer que está caro.',
      },
      answerIn: 'target',
      options: [
        {
          text: {
            'es-AR': 'Estoy perdido.',
            'pt-BR': 'Estou perdido.',
          },
          why: {
            'pt-BR': 'Isso é “estou perdido”. Ele quer dizer que está caro.',
          },
        },
        {
          text: {
            'es-AR': 'Está carísimo.',
            'pt-BR': 'Está caríssimo.',
          },
          right: true,
        },
        {
          text: {
            'es-AR': 'Tengo fiebre.',
            'pt-BR': 'Estou com febre.',
          },
          why: {
            'pt-BR': 'Isso é “estou com febre”. Ele quer dizer que está caro.',
          },
        },
      ],
      cards: {
        'pt-es': ['Está carísimo.'],
      },
    },
    {
      type: 'line',
      id: 'fifteen',
      speaker: 'facundo',
      text: {
        'es-AR': 'Bueno, quince. ¿Te la llevás?',
        'pt-BR': 'Tá bom, quinze. Vai levar?',
      },
    },
    {
      type: 'line',
      id: 'card',
      speaker: 'julian',
      text: {
        'es-AR': '¡Dale! ¿Puedo pagar con tarjeta?',
        'pt-BR': 'Fechou! Posso pagar com cartão?',
      },
    },
    {
      type: 'choice',
      id: 'what-card',
      speaker: 'julian',
      text: {
        'es-AR': '¿Puedo pagar con tarjeta?',
        'pt-BR': 'Posso pagar com cartão?',
      },
      prompt: {
        'pt-BR': 'O que o Julian perguntou?',
      },
      answerIn: 'base',
      options: [
        {
          text: {
            'pt-BR': 'Posso pagar com cartão?',
            'es-AR': '¿Puedo pagar con tarjeta?',
          },
          right: true,
        },
        {
          text: {
            'pt-BR': 'Posso provar?',
            'es-AR': '¿Me lo puedo probar?',
          },
          why: {
            'pt-BR': 'Provar é “probar”. “Pagar con tarjeta” é pagar com cartão.',
          },
        },
        {
          text: {
            'pt-BR': 'Me dá uma sacola?',
            'es-AR': '¿Me das una bolsa?',
          },
          why: {
            'pt-BR': 'Sacola é “bolsa”. Ele falou de “tarjeta”, o cartão.',
          },
        },
      ],
      cards: {
        'pt-es': ['¿Puedo pagar con tarjeta?'],
      },
    },
    {
      type: 'line',
      id: 'aguante',
      speaker: 'facundo',
      text: {
        'es-AR': '¡Aguante Boca!',
        'pt-BR': 'Vamo, Boca!',
      },
    },
  ],
}
