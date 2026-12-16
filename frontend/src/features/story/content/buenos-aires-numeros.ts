import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const numbers: Episode = {
  id: 'buenos-aires-numeros',
  number: 18,
  title: { 'pt-BR': 'Alfajores para a viagem' },
  place: 'San Telmo',
  situation: 'numeros',
  vocabulary: {
    'pt-es': [
      'Uno, dos, tres',
      'Diez',
      'Veinte',
      'Cien',
      'Una luca',
      '¿Tenés cambio?',
      '¿Qué hora es?',
      'Son las tres.',
      'A las ocho y media',
      'Hoy, mañana, ayer',
    ],
  },
  steps: [
    tell(
      'last',
      'Último dia de Julian em Buenos Aires. O voo sai à noite, e ele quer levar alfajores para o Rio. Facundo conhece a melhor padaria do bairro.',
    ),
    say('days', 'facundo', 'Hoy, mañana, ayer… ¡Qué rápido pasó el mes!', 'Hoje, amanhã, ontem… Que rápido passou o mês!'),
    tell('bakery', 'Na padaria, a vitrine está cheia de alfajores de doce de leite, de chocolate e de maisena.'),
    say('how-many', 'julian', 'Quiero diez alfajores… no, veinte.', 'Quero dez alfajores… não, vinte.'),
    ask('how-many-q', {
      speaker: 'julian',
      said: ['No, veinte.', 'Não, vinte.'],
      prompt: 'Quantos alfajores o Julian pediu no fim?',
      answerIn: 'base',
      options: [
        ['Diez.', 'Dez.', 'Ele começou com “diez”, mas mudou para “veinte”.'],
        ['Veinte.', 'Vinte.'],
        ['Cien.', 'Cem.', '“Cien” seria cem. Nem o Julian come tanto!'],
      ],
      cards: ['Veinte', 'Diez'],
    }),
    say('count', 'facundo', 'Contalos bien: uno, dos, tres…', 'Conta direito: um, dois, três…'),
    say('price', 'julian', '¿Cuánto es?', 'Quanto é?'),
    say('lucas', 'facundo', 'Dice que son veinte lucas. Una luca cada uno.', 'Ela diz que são vinte mil. Mil cada um.'),
    ask('what-luca', {
      speaker: 'facundo',
      said: ['Una luca cada uno.', 'Mil cada um.'],
      prompt: 'Quanto custa cada alfajor?',
      answerIn: 'base',
      options: [
        ['Cien pesos.', 'Cem pesos.', 'Uma “luca” é mais: mil pesos.'],
        ['Mil pesos.', 'Mil pesos.'],
        ['Diez pesos.', 'Dez pesos.', '“Luca” é gíria para mil pesos.'],
      ],
      cards: ['Una luca'],
    }),
    note(
      'luca-note',
      '“Una luca” é mil pesos, e “un palo”, um milhão. Com a inflação, os argentinos fazem conta de cabeça o dia inteiro.',
    ),
    tell('bill', 'Julian só tem uma nota grande. A moça do caixa faz cara feia.'),
    ask('change', {
      speaker: 'julian',
      said: ['Solo tengo este billete.', 'Só tenho essa nota.'],
      prompt: 'Como a moça pergunta se ele tem trocado?',
      answerIn: 'target',
      options: [
        ['¿Tenés cambio?', 'Você tem trocado?'],
        ['¿Me traés la cuenta?', 'Me traz a conta?', 'Isso é o cliente que diz, no bar.'],
        ['Quedate con el vuelto.', 'Fica com o troco.', 'Isso é deixar o troco. Ela quer saber se ele tem trocado.'],
      ],
      cards: ['¿Tenés cambio?'],
    }),
    note('cambio-note', 'Na Argentina falta troco o tempo todo. “¿Tenés cambio?” é pergunta que se ouve em todo caixa.'),
    tell('street', 'Na saída, os dois sentam num banco da Plaza Dorrego, onde se reencontraram no começo do mês.'),
    say('time', 'julian', '¿Qué hora es? No quiero perder el vuelo.', 'Que horas são? Não quero perder o voo.'),
    say('three', 'facundo', 'Son las tres. ¿A qué hora sale el avión?', 'São três horas. Que horas sai o avião?'),
    ask('flight', {
      speaker: 'facundo',
      said: ['¿A qué hora sale el avión?', 'Que horas sai o avião?'],
      prompt: 'O voo sai às 20h30. O que o Julian responde?',
      answerIn: 'target',
      options: [
        ['Son las tres.', 'São três horas.', 'Isso é a hora agora. O voo é mais tarde.'],
        ['A las ocho y media.', 'Às oito e meia.'],
        ['Cien.', 'Cem.', 'Isso é um número, não um horário.'],
      ],
      cards: ['A las ocho y media', 'Son las tres.'],
    }),
    note('hora-note', 'Para a hora atual, “son las tres”. Para um horário marcado, “a las ocho y media”: “a las” é o nosso “às”.'),
    say('gift', 'facundo', 'Tomá. Para que no te olvides de la Bombonera.', 'Toma. Pra você não esquecer da Bombonera.'),
    tell('scarf', 'É o cachecol azul e amarelo do Facundo, o mesmo do dia em que se conheceram em La Boca.'),
    say('bye', 'julian', 'Gracias, hermano. El año que viene vuelvo. ¡Aguante Boca!', 'Valeu, irmão. Ano que vem eu volto. Força, Boca!'),
    say('cien', 'facundo', 'Te espero. Cien por ciento.', 'Te espero. Cem por cento.'),
  ],
}
