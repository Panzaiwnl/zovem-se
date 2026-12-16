import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const greetings: Episode = {
  id: 'buenos-aires-cumprimentos',
  number: 2,
  title: { 'pt-BR': 'Bom dia, San Telmo' },
  place: 'San Telmo',
  situation: 'cumprimentos',
  vocabulary: {
    'pt-es': [
      'Hola',
      'Che, ¿todo bien?',
      '¿Cómo andás?',
      'Todo piola',
      'Acá andamos',
      '¿Y vos?',
      '¿Qué onda?',
      'Todo tranqui',
      'Buen día',
      'Un gusto',
      '¿De dónde sos?',
      'Soy de Brasil',
      'No hay drama',
      'Disculpá',
      'Dale, nos vemos',
      'Chau',
    ],
  },
  steps: [
    tell(
      'plaza',
      'Dois dias depois, Facundo marca com Julian na Plaza Dorrego, em San Telmo. Julian chega cedo e o encontra tomando sol num banco.',
    ),
    say('buen-dia', 'julian', '¡Hola! Buen día.', 'Oi! Bom dia.'),
    say('che', 'facundo', '¡Brasil! Che, ¿todo bien?', 'Brasil! Ei, tudo bem?'),
    note(
      'che-note',
      '“Che” é o jeito portenho de chamar alguém, um “ei” ou “ô”. Os argentinos usam tanto que, no Brasil, viraram “os che”.',
    ),
    ask('answer-che', {
      speaker: 'facundo',
      said: ['Che, ¿todo bien?', 'Ei, tudo bem?'],
      prompt: 'Ajude o Julian a dizer que está tudo tranquilo.',
      answerIn: 'target',
      options: [
        ['Todo piola.', 'Tudo tranquilo.'],
        ['¿De dónde sos?', 'De onde você é?', 'Isso pergunta de onde a pessoa é. Ele quer dizer que está tudo bem.'],
        ['Chau.', 'Tchau.', '“Chau” é tchau. A conversa nem começou!'],
      ],
      cards: ['Todo piola'],
    }),
    say('y-vos', 'julian', 'Todo piola. ¿Y vos? ¿Cómo andás?', 'Tudo tranquilo. E você? Como vai?'),
    say('aca', 'facundo', 'Acá andamos, tomando sol.', 'Vamos levando, tomando sol.'),
    note(
      'andas-note',
      '“¿Cómo andás?” é o “como vai?” do dia a dia. “Acá andamos” é a resposta de quem está bem, sem novidade: “vamos levando”.',
    ),
    ask('what-andas', {
      speaker: 'julian',
      said: ['¿Cómo andás?', 'Como vai?'],
      prompt: 'O que o Julian perguntou?',
      answerIn: 'base',
      options: [
        ['¿Adónde vas?', 'Aonde você vai?', 'Isso seria “¿Adónde vas?”. “¿Cómo andás?” pergunta como a pessoa está.'],
        ['¿Cómo andás?', 'Como você está?'],
        ['¿Caminás mucho?', 'Você anda muito?', '“Andar” aqui não é caminhar: é estar, levar a vida.'],
      ],
      cards: ['¿Cómo andás?'],
    }),
    tell(
      'tourist',
      'Uma turista de chapéu se aproxima com um mapa. Pergunta algo em espanhol bem devagar, e Julian tenta ajudar.',
    ),
    say('disculpa', 'julian', 'Disculpá, no soy de acá. Soy de Brasil.', 'Desculpa, não sou daqui. Sou do Brasil.'),
    note(
      'disculpa-note',
      '“Disculpá” serve para pedir licença e para pedir desculpas. Com alguém mais velho, “disculpe” soa mais respeitoso.',
    ),
    say('drama', 'facundo', 'No hay drama, yo la ayudo.', 'Não tem problema, eu ajudo ela.'),
    ask('where-from', {
      speaker: 'facundo',
      said: ['¿Y vos? ¿De dónde sos?', 'E você? De onde você é?'],
      prompt: 'A turista pergunta de onde o Julian é. O que ele responde?',
      answerIn: 'target',
      options: [
        ['Soy de Brasil.', 'Sou do Brasil.'],
        ['Un gusto.', 'Prazer.', '“Un gusto” é “prazer”. Ela quer saber de onde ele é.'],
        ['Acá andamos.', 'Vamos levando.', 'Isso responde “como vai?”. Ela perguntou de onde ele é.'],
      ],
      cards: ['¿De dónde sos?', 'Soy de Brasil'],
    }),
    tell('friend', 'Logo depois chega o Nico, amigo do Facundo, de bicicleta. Os dois se cumprimentam com um beijo no rosto.'),
    note(
      'kiss-note',
      'Em Buenos Aires, homens amigos também se cumprimentam com um beijo no rosto, um só. Não estranhe: é carinho de amigo.',
    ),
    say('que-onda', 'facundo', '¡Nico! ¿Qué onda?', 'Nico! E aí?'),
    say('tranqui', 'facundo', 'Dice que todo tranqui. Nico, él es Julian.', 'Ele diz que tá tudo tranquilo. Nico, esse é o Julian.'),
    ask('nice-to-meet', {
      speaker: 'facundo',
      said: ['Nico, él es Julian.', 'Nico, esse é o Julian.'],
      prompt: 'O que o Julian diz ao conhecer o Nico?',
      answerIn: 'target',
      options: [
        ['¿Qué onda?', 'E aí?', '“¿Qué onda?” cabe entre amigos, mas para quem acabou de conhecer, “un gusto” é melhor.'],
        ['Un gusto.', 'Prazer.'],
        ['No hay drama.', 'Não tem problema.', '“No hay drama” é “não tem problema”. Aqui ele está se apresentando.'],
      ],
      cards: ['Un gusto'],
    }),
    say('gusto', 'julian', 'Un gusto, Nico.', 'Prazer, Nico.'),
    tell('leave', 'O sol esquenta e Julian precisa voltar ao hostel. Combina de ver o Facundo de novo no fim de semana.'),
    ask('goodbye', {
      speaker: 'facundo',
      said: ['¿El sábado, entonces?', 'No sábado, então?'],
      prompt: 'Ajude o Julian a confirmar e se despedir.',
      answerIn: 'target',
      options: [
        ['Buen día.', 'Bom dia.', '“Buen día” é para chegar, de manhã. Ele está indo embora.'],
        ['¿Cómo andás?', 'Como vai?', 'Isso começa uma conversa. Ele quer se despedir.'],
        ['Dale, nos vemos.', 'Combinado, a gente se vê.'],
      ],
      cards: ['Dale, nos vemos'],
    }),
    say('chau', 'facundo', '¡Chau, Brasil!', 'Tchau, Brasil!'),
  ],
}
