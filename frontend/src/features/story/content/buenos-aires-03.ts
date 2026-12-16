import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const atSanTelmo: Episode = {
  id: 'buenos-aires-03',
  number: 13,
  title: {
    'pt-BR': 'Na feira de San Telmo',
  },
  place: 'San Telmo',
  situation: 'compras',
  vocabulary: {
    'pt-es': ['¿Cuánto sale?', 'Está carísimo.', '¿Puedo pagar con tarjeta?', '¿Me lo puedo probar?', 'Solo estoy mirando.', '¿Tenés un talle más chico?', '¿Me das una bolsa?', '¿Dónde hay un súper?'],
  },
  steps: [
    {
      type: 'narration',
      id: 'sunday',
      text: {
        'pt-BR': 'Domingo é dia de feira em San Telmo. Julian quer levar uma camisa do Boca de presente, e Facundo vai junto para ajudar.',
      },
    },
    tell('stall', 'Na primeira banca, o vendedor já vem oferecendo tudo: copos, discos, bandeiras.'),
    say('mirando', 'julian', 'Solo estoy mirando, gracias.', 'Só tô olhando, obrigado.'),
    note('mirando-note', '“Solo estoy mirando” é a frase para andar pela feira em paz. Ninguém se ofende.'),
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
    tell('buzo', 'Ao lado das camisas há um moletom do Boca. Julian se anima.'),
    say('probar', 'julian', '¿Y este buzo? ¿Me lo puedo probar?', 'E esse moletom? Posso provar?'),
    tell('big', 'O moletom fica enorme: as mangas cobrem as mãos.'),
    ask('talle', {
      speaker: 'facundo',
      said: ['¡Parecés un fantasma!', 'Você parece um fantasma!'],
      prompt: 'Como o Julian pede um tamanho menor?',
      answerIn: 'target',
      options: [
        ['¿Tenés un talle más chico?', 'Tem um tamanho menor?'],
        ['¿Me das una bolsa?', 'Me dá uma sacola?', 'Isso pede sacola. Ele quer um tamanho menor.'],
        ['Está carísimo.', 'Está caríssimo.', 'Isso é sobre o preço. O problema é o tamanho.'],
      ],
      cards: ['¿Tenés un talle más chico?'],
    }),
    note('talle-note', 'Tamanho de roupa é “talle” na Argentina, e “talla” em outros países. “Chico” é pequeno.'),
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
    say('bolsa', 'julian', '¿Me das una bolsa?', 'Me dá uma sacola?'),
    {
      type: 'line',
      id: 'aguante',
      speaker: 'facundo',
      text: {
        'es-AR': '¡Aguante Boca!',
        'pt-BR': 'Vamo, Boca!',
      },
    },
    tell('water', 'Na volta para o hostel, Julian quer comprar água e frutas para a semana.'),
    say('super', 'julian', '¿Dónde hay un súper?', 'Onde tem um mercado?'),
    say('chino', 'facundo', 'Ahí, en la esquina. Le decimos “el chino”.', 'Ali, na esquina. A gente chama de “o chinês”.'),
    note('chino-note', 'Os mercadinhos de bairro, muitos de famílias chinesas, são chamados de “el chino”. Há um em quase toda esquina.'),
  ],
}
