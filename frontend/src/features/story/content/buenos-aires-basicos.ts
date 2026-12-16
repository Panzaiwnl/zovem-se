import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const basics: Episode = {
  id: 'buenos-aires-basicos',
  number: 3,
  title: { 'pt-BR': 'Vos, usted e o quiosque da dona Rosa' },
  place: 'San Telmo',
  situation: 'basicos',
  vocabulary: {
    'pt-es': ['Yo', 'Vos', 'Usted', 'Nosotros', 'Ir', 'Saber', '¿Dónde?', '¿Qué?', '¿Cuándo?', '¿Por qué?', '¿Cuánto?', 'Pero', 'Porque', 'Dale'],
  },
  steps: [
    tell(
      'sim',
      'Julian precisa de um chip de celular argentino. Facundo conhece um quiosque na esquina, da dona Rosa, que vende de tudo.',
    ),
    say('where', 'julian', '¿Dónde compro un chip?', 'Onde eu compro um chip?'),
    say('rosa', 'facundo', 'Acá, en lo de doña Rosa. Pero hablale de usted, eh.', 'Aqui, na dona Rosa. Mas fala com ela de “senhora”, hein.'),
    note(
      'usted-note',
      '“Usted” é o “senhor” ou “senhora”: para gente mais velha ou que você não conhece. Entre amigos e jovens, todo mundo é “vos”.',
    ),
    ask('which-usted', {
      speaker: 'facundo',
      said: ['Hablale de usted.', 'Fala com ela de “senhora”.'],
      prompt: 'Como o Julian pergunta à dona Rosa se ela tem chip?',
      answerIn: 'target',
      options: [
        ['¿Usted tiene chips?', 'A senhora tem chip?'],
        ['¿Vos tenés chips?', 'Você tem chip?', '“Vos” é para amigos. Com a dona Rosa, “usted”.'],
        ['¿Nosotros tenemos chips?', 'Nós temos chip?', '“Nosotros” é “nós”. Ele está falando com ela.'],
      ],
      cards: ['Usted'],
    }),
    tell('rosa-yes', 'Dona Rosa sorri, satisfeita com o “usted”, e tira um chip da gaveta.'),
    say('how-much', 'julian', '¿Cuánto es?', 'Quanto é?'),
    note('cuanto-note', '“¿Cuánto?” pergunta quantidade e preço. Com o verbo: “¿cuánto es?”, “¿cuánto sale?”.'),
    say('after', 'facundo', 'Ahora tenés que cargar crédito. ¿Querés que te ayude?', 'Agora você tem que colocar crédito. Quer que eu te ajude?'),
    say('dale', 'julian', '¡Dale! Yo no sé cómo se hace.', 'Valeu! Eu não sei como faz.'),
    note('dale-note', '“Dale” é a palavra mais útil de Buenos Aires: “beleza”, “bora”, “pode ser”, “vai!”.'),
    ask('what-dale', {
      speaker: 'julian',
      said: ['¡Dale!', 'Valeu!'],
      prompt: 'O que o Julian quis dizer com “dale”?',
      answerIn: 'base',
      options: [
        ['¡Dale!', 'Beleza, pode ser!'],
        ['¡Dame!', 'Me dá!', '“Dame” é “me dá”. “Dale” é concordar.'],
        ['¡Dejá!', 'Deixa!', '“Dejá” é “deixa”. “Dale” é dizer que sim.'],
      ],
      cards: ['Dale'],
    }),
    tell('questions', 'Enquanto o crédito não entra, Julian enche o Facundo de perguntas.'),
    say('why', 'julian', '¿Por qué todos dicen “vos”?', 'Por que todo mundo diz “vos”?'),
    say('because', 'facundo', 'Porque acá es así. Vos sos, vos tenés, vos querés.', 'Porque aqui é assim. Você é, você tem, você quer.'),
    note(
      'porque-note',
      'Igual ao português: “¿por qué?”, separado e com acento, pergunta; “porque”, junto, responde.',
    ),
    ask('which-because', {
      speaker: 'julian',
      said: ['¿Por qué todos dicen “vos”?', 'Por que todo mundo diz “vos”?'],
      prompt: 'Com que palavra o Facundo começa a explicar?',
      answerIn: 'target',
      options: [
        ['¿Por qué?', 'Por quê?', 'Essa é a pergunta. A resposta começa com “porque”, junto.'],
        ['Porque', 'Porque'],
        ['Pero', 'Mas', '“Pero” é “mas”, não “porque”.'],
      ],
      cards: ['Porque'],
    }),
    say('when', 'julian', '¿Y cuándo puedo ir a la cancha con vos?', 'E quando eu posso ir ao estádio com você?'),
    say('soon', 'facundo', 'Pronto. Nosotros vamos a ir juntos, pero primero necesitás saber las canciones.', 'Logo. Nós vamos juntos, mas primeiro você precisa saber as músicas.'),
    ask('what-need', {
      speaker: 'facundo',
      said: ['Necesitás saber las canciones.', 'Você precisa saber as músicas.'],
      prompt: 'O que o Julian precisa fazer antes do jogo?',
      answerIn: 'base',
      options: [
        ['Necesitás comprar la camiseta.', 'Comprar a camisa.', '“Camiseta” é camisa. Ele falou de “canciones”.'],
        ['Necesitás saber las canciones.', 'Saber as músicas.'],
        ['Necesitás ir temprano.', 'Chegar cedo.', '“Temprano” seria cedo. Ele falou de saber as músicas.'],
      ],
      cards: ['Saber'],
    }),
    tell('signal', 'O celular vibra: chegou o crédito. Julian manda a primeira mensagem do número novo, para o Facundo.'),
    say('what', 'facundo', '¿Qué me mandaste? ¿Un corazón?', 'O que você me mandou? Um coração?'),
    say('ok', 'julian', 'Era un pulgar… Pero bueno.', 'Era um joinha… Mas tudo bem.'),
  ],
}
