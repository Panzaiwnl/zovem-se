import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const emergency: Episode = {
  id: 'buenos-aires-emergencia',
  number: 16,
  title: { 'pt-BR': 'Tarde agitada na Florida' },
  place: 'Calle Florida',
  situation: 'emergencia',
  vocabulary: {
    'pt-es': [
      '¡Ayuda!',
      'Me robaron el celular.',
      '¡Llamen a la policía!',
      '¡Dejame en paz!',
      'Perdí el pasaporte.',
      'Es una emergencia.',
      '¡Llamen a una ambulancia!',
      '¿Dónde está el hospital?',
    ],
  },
  steps: [
    tell(
      'florida',
      'Julian e Facundo andam pela calle Florida, cheia de lojas e de gente oferecendo câmbio. Julian tira o celular do bolso para uma foto.',
    ),
    tell('grab', 'Em um segundo, um rapaz de bicicleta arranca o celular da mão dele e some na multidão.'),
    say('ayuda', 'julian', '¡Ayuda! ¡Me robaron el celular!', 'Socorro! Roubaram meu celular!'),
    ask('what-robaron', {
      speaker: 'julian',
      said: ['¡Me robaron el celular!', 'Roubaram meu celular!'],
      prompt: 'O que o Julian gritou?',
      answerIn: 'base',
      options: [
        ['Perdí el celular.', 'Perdi meu celular.', '“Perdí” é perdi. “Me robaron” é que alguém roubou.'],
        ['Me robaron el celular.', 'Roubaram meu celular.'],
        ['Se rompió el celular.', 'Meu celular quebrou.', '“Se rompió” é quebrou. Ele foi roubado.'],
      ],
      cards: ['Me robaron el celular.', '¡Ayuda!'],
    }),
    ask('police', {
      speaker: 'facundo',
      said: ['¡Se fue por ahí!', 'Ele foi por ali!'],
      prompt: 'Facundo pede às pessoas em volta para chamarem a polícia. O que ele grita?',
      answerIn: 'target',
      options: [
        ['¡Llamen a la policía!', 'Chamem a polícia!'],
        ['¡Llamen a una ambulancia!', 'Chamem uma ambulância!', 'Ninguém se machucou. Ele quer a polícia.'],
        ['¡Dejame en paz!', 'Me deixa em paz!', 'Isso é para afastar alguém. Ele quer a polícia.'],
      ],
      cards: ['¡Llamen a la policía!'],
    }),
    note(
      'robo-note',
      'Em áreas turísticas, guarde o celular ao andar e tire fotos encostado numa parede. Para a denúncia, a polícia faz um boletim, a “denuncia”.',
    ),
    tell('cambio', 'Enquanto esperam, um homem insiste em oferecer câmbio, puxando Julian pelo braço. Ele já perdeu a paciência.'),
    say('paz', 'julian', '¡Dejame en paz!', 'Me deixa em paz!'),
    note('paz-note', '“¡Dejame en paz!” é firme, sem ser ofensivo. Serve para qualquer pessoa insistente.'),
    tell('passport', 'Julian apalpa a mochila e fica pálido: não sente o passaporte.'),
    say('pasaporte', 'julian', 'No… ¡perdí el pasaporte!', 'Não… perdi o passaporte!'),
    ask('what-pasaporte', {
      speaker: 'julian',
      said: ['¡Perdí el pasaporte!', 'Perdi o passaporte!'],
      prompt: 'O que o Julian acha que aconteceu?',
      answerIn: 'base',
      options: [
        ['Perdí el pasaporte.', 'Que perdeu o passaporte.'],
        ['Me robaron el pasaporte.', 'Que roubaram o passaporte.', '“Me robaron” seria roubo. “Perdí” é perder.'],
        ['Encontré el pasaporte.', 'Que achou o passaporte.', '“Encontré” é achar. É o contrário!'],
      ],
      cards: ['Perdí el pasaporte.'],
    }),
    say('found', 'facundo', 'Pará, pará… ¿y esto qué es? Bolsillo de adentro, boludo.', 'Calma, calma… e isso aqui? Bolso de dentro, mano.'),
    tell('relief', 'O passaporte estava no bolso interno o tempo todo. Os dois riem de nervoso.'),
    tell(
      'faint',
      'Mas logo depois, uma senhora desmaia na frente de uma loja. Juntam pessoas em volta, e ninguém sabe o que fazer.',
    ),
    say('emergencia', 'facundo', '¡Es una emergencia! ¡Llamen a una ambulancia!', 'É uma emergência! Chamem uma ambulância!'),
    note(
      'numbers-note',
      'Na Argentina, o número de emergências médicas é o 107, a polícia é o 911 e os bombeiros, o 100.',
    ),
    ask('ambulance', {
      speaker: 'facundo',
      said: ['¡Es una emergencia!', 'É uma emergência!'],
      prompt: 'O que o Facundo pediu?',
      answerIn: 'base',
      options: [
        ['¡Llamen a la policía!', 'A polícia.', 'Polícia foi antes. Agora ele pediu uma ambulância.'],
        ['¡Llamen a un taxi!', 'Um táxi.', 'Táxi seria “taxi”. Ele pediu uma ambulância.'],
        ['¡Llamen a una ambulancia!', 'Uma ambulância.'],
      ],
      cards: ['¡Llamen a una ambulancia!', 'Es una emergencia.'],
    }),
    tell('paramedic', 'A ambulância chega rápido. A senhora já acordou, e um enfermeiro diz que vão levá-la para exames.'),
    ask('hospital', {
      speaker: 'facundo',
      said: ['¿Adónde la llevan?', 'Pra onde vão levar ela?'],
      prompt: 'A neta da senhora chega correndo. Como ela pergunta onde fica o hospital?',
      answerIn: 'target',
      options: [
        ['¿Dónde está el hospital?', 'Onde fica o hospital?'],
        ['¿Dónde está el subte?', 'Onde fica o metrô?', '“Subte” é o metrô. Ela quer o hospital.'],
        ['¿Dónde hay una farmacia?', 'Onde tem uma farmácia?', 'A senhora vai para o hospital, não para a farmácia.'],
      ],
      cards: ['¿Dónde está el hospital?'],
    }),
    say('day', 'julian', '¡Qué día! Sin celular, pero con pasaporte.', 'Que dia! Sem celular, mas com passaporte.'),
  ],
}
