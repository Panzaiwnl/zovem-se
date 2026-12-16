import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const food: Episode = {
  id: 'buenos-aires-comida',
  number: 6,
  title: { 'pt-BR': 'Domingo de asado' },
  place: 'Avellaneda',
  situation: 'comida',
  vocabulary: {
    'pt-es': [
      'Tengo hambre',
      'Me muero de hambre',
      'Morfar',
      'Asado',
      'Choripán',
      'Medialunas',
      'Facturas',
      'Una porción de muzza',
      '¡Qué rico!',
      'Frutilla',
      'Palta',
      'Sin carne, por favor',
    ],
  },
  steps: [
    tell(
      'invite',
      'Domingo. A família do Facundo faz asado toda semana, no quintal da casa do pai dele, e Julian é o convidado. Ele chega com uma caixa da padaria.',
    ),
    say('facturas', 'julian', 'Traje facturas y medialunas.', 'Trouxe doces e croissants.'),
    note(
      'facturas-note',
      '“Facturas” são os doces de padaria, e as “medialunas”, os croissants pequenos e doces. Chegar com uma dúzia é o presente perfeito.',
    ),
    say('rico', 'facundo', '¡Qué rico! Mi viejo te va a adoptar.', 'Que delícia! Meu pai vai te adotar.'),
    tell('grill', 'No quintal, a churrasqueira já solta fumaça. O pai do Facundo, o assador, cuida da brasa como quem cuida de um filho.'),
    say('hungry', 'julian', 'Tengo hambre…', 'Estou com fome…'),
    say('muero', 'facundo', '¿Hambre? Yo me muero de hambre. Pero el asado se espera.', 'Fome? Eu estou morrendo de fome. Mas o asado se espera.'),
    note('asado-note', 'O “asado” é bem mais que um churrasco: leva horas, junta a família inteira e tem um assador só, que ninguém interrompe.'),
    ask('what-asado', {
      speaker: 'facundo',
      said: ['El asado se espera.', 'O asado se espera.'],
      prompt: 'O que é o “asado”?',
      answerIn: 'base',
      options: [
        ['Una pizza.', 'Uma pizza.', 'Pizza é “pizza”, ou “muzza” se for de muçarela.'],
        ['El asado.', 'O churrasco.'],
        ['Un postre.', 'Uma sobremesa.', 'Nada de doce: “asado” é a carne na brasa.'],
      ],
      cards: ['Asado'],
    }),
    say('chori', 'facundo', 'Mientras tanto, un choripán. Para abrir el apetito.', 'Enquanto isso, um choripán. Para abrir o apetite.'),
    note('chori-note', '“Choripán” é linguiça (chorizo) no pão (pan), com chimichurri. É a entrada do asado e o lanche de todo estádio.'),
    ask('morfar', {
      speaker: 'facundo',
      said: ['¡A morfar!', 'Bora comer!'],
      prompt: 'O que o Facundo está chamando todo mundo para fazer?',
      answerIn: 'base',
      options: [
        ['¡A morfar!', 'Comer.'],
        ['¡A dormir!', 'Dormir.', '“Morfar” é comer, na gíria.'],
        ['¡A bailar!', 'Dançar.', '“Morfar” é comer, não dançar.'],
      ],
      cards: ['Morfar'],
    }),
    tell(
      'cousin',
      'A prima do Facundo, a Sofi, é vegetariana. O pai separa um canto da grelha para os legumes. Julian quer ajudar a servir.',
    ),
    ask('no-meat', {
      speaker: 'facundo',
      said: ['¿Qué le doy a la Sofi?', 'O que eu dou pra Sofi?'],
      prompt: 'Como a Sofi pede o prato sem carne?',
      answerIn: 'target',
      options: [
        ['Sin carne, por favor.', 'Sem carne, por favor.'],
        ['Con palta, por favor.', 'Com abacate, por favor.', 'Isso pede abacate. Ela quer o prato sem carne.'],
        ['Me muero de hambre.', 'Estou morrendo de fome.', 'Isso é fome, não um pedido sem carne.'],
      ],
      cards: ['Sin carne, por favor'],
    }),
    say('palta', 'julian', 'Hay ensalada con palta, también.', 'Tem salada com abacate também.'),
    note('palta-note', 'Abacate é “palta” na Argentina, e “aguacate” em outros países. E morango é “frutilla”, não “fresa”.'),
    tell('dessert', 'Depois de três horas de comida, chega a sobremesa: uma torta de morango que a avó do Facundo fez.'),
    ask('frutilla', {
      speaker: 'facundo',
      said: ['Es torta de frutilla.', 'É torta de morango.'],
      prompt: 'De que é a torta da avó?',
      answerIn: 'base',
      options: [
        ['De palta.', 'De abacate.', '“Palta” é abacate. “Frutilla” é morango.'],
        ['De frutilla.', 'De morango.'],
        ['De dulce de leche.', 'De doce de leite.', 'Boa ideia, mas é “frutilla”, morango.'],
      ],
      cards: ['Frutilla'],
    }),
    say('full', 'julian', '¡Qué rico todo! No puedo más.', 'Que delícia tudo! Não aguento mais.'),
    say('pizza', 'facundo', '¿No podés más? A la noche vamos por una porción de muzza.', 'Não aguenta mais? À noite a gente vai comer uma fatia de pizza.'),
    note(
      'muzza-note',
      'Buenos Aires tem pizza de sobra, herança italiana. A “muzza” é a de muçarela, alta e cheia de queijo, comida em pé no balcão.',
    ),
  ],
}
