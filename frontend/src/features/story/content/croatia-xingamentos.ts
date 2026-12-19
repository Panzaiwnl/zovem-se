import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** Only for who chose to see swearing. */
const strong = { profanity: true }

/** A draft: a native speaker still has to review the Croatian. */
export const badDay: Episode = {
  id: 'croatia-xingamentos',
  number: 14,
  title: { 'pt-BR': 'Um dia daqueles' },
  situation: 'xingamentos',
  vocabulary: {
    'pt-hr': [
      'Ma daj',
      'Kvragu',
      'Budalo',
      'Zezaš me?',
      'Boli me briga',
      'Jebiga',
      'Sranje',
      'Kreten',
      'Zajebavaš me?',
      'Boli me kurac',
      'Odjebi',
    ],
  },
  steps: [
    tell('rain', 'Segunda-feira. Chove, o bonde atrasou e Julian esqueceu o guarda-chuva. Kat chega tão molhada quanto ele.'),
    say('madaj', 'kat', 'Ma daj, opet kiša!', 'Ah, qual é, chuva de novo!'),
    note('madaj-note', '“Ma daj” é um “ah, vai!”, “qual é!”. Serve para reclamar, duvidar ou se espantar, e não ofende ninguém.'),
    tell('battery', 'Julian tenta ver o horário do próximo bonde. O celular desliga: bateria zerada.'),
    say('kvragu', 'julian', 'Kvragu!', 'Droga!'),
    note('kvragu-note', '“Kvragu” é “que diabo!”, “droga!”. É um xingamento bem leve, que dá para soltar quase em qualquer lugar.'),
    ask('zezas', {
      speaker: 'kat',
      said: ['Zezaš me? Opet?', 'Tá de zoeira? De novo?'],
      prompt: 'O que a Kat quis dizer?',
      answerIn: 'base',
      options: [
        ['Psuješ me?', 'Você está me xingando?', 'Ela não se ofendeu: “zezaš me?” é “tá de brincadeira?”.'],
        ['Kasniš?', 'Você está atrasado?', 'Atrasado é “kasniš”. Ela perguntou se ele está de brincadeira.'],
        ['Zezaš me?', 'Você está brincando comigo?'],
      ],
      cards: ['Zezaš me?'],
    }),
    tell('puddle', 'Um carro passa rápido numa poça e molha os dois da cabeça aos pés. O motorista nem olha para trás.'),
    say('budalo', 'julian', 'Budalo!', 'Otário!'),
    note('budalo-note', '“Budalo” é “bobo!”, “otário!”. É leve, mas é xingamento: grite para o carro que já foi, não na cara de alguém.'),
    say('briga', 'kat', 'Boli me briga. Ionako smo mokri!', 'Tô nem aí. A gente já tá molhado mesmo!'),
    ask('briga-q', {
      speaker: 'kat',
      said: ['Boli me briga.', 'Tô nem aí.'],
      prompt: 'Como a Kat reagiu?',
      answerIn: 'base',
      options: [
        ['Boli me glava.', 'Que está com dor.', '“Boli” é dói, mas “boli me briga” é “nem ligo”. Dor de cabeça seria “boli me glava”.'],
        ['Boli me briga.', 'Que não liga.'],
        ['Ljuta sam.', 'Que está brava com o motorista.', 'Ela deu de ombros: “boli me briga”, tô nem aí.'],
      ],
      cards: ['Boli me briga'],
    }),
    note('strong-intro', 'Você ligou os palavrões, então a Kat também mostra os mais fortes, e quando não usar cada um.', strong),
    say('jebiga', 'kat', 'Jebiga. Što ćeš.', 'Fazer o quê. É a vida.', strong),
    note('jebiga-note', '“Jebiga” é um “fazer o quê” bem resignado. Entre amigos passa; com estranhos e no trabalho, não.', strong),
    say('sranje', 'julian', 'Sranje! Moje cipele!', 'Que merda! Meus sapatos!', strong),
    note('sranje-note', '“Sranje” é “merda”. Entre amigos, passa; no trabalho e perto de gente mais velha, não.', strong),
    say('kreten', 'kat', 'Taj vozač je kreten.', 'Aquele motorista é um babaca.', strong),
    note('kreten-note', 'Chamar de “kreten” quem já foi embora é desabafo. Na cara da pessoa, vira briga.', strong),
    tell('one-percent', 'O celular do Julian liga de novo, sozinho… com 1% de bateria. E desliga.', strong),
    say('zajebavas', 'julian', 'Zajebavaš me? Jedan posto?!', 'Tá de sacanagem comigo? Um por cento?!', strong),
    ask('lighter', {
      speaker: 'julian',
      said: ['Zajebavaš me?', 'Tá de sacanagem comigo?'],
      prompt: 'Kat quer dizer a mesma coisa, mas sem palavrão. Qual ela escolhe?',
      answerIn: 'target',
      options: [
        ['Zezaš me?', 'Tá de zoeira?'],
        ['Zajebavaš me?', 'Tá de sacanagem?', 'Esse tem palavrão, e só vale entre amigos. A forma leve é “zezaš me?”.'],
        ['Odjebi!', 'Vai se foder!', 'Esse ofende de verdade e pode dar briga. A forma leve é “zezaš me?”.'],
      ],
      cards: ['Zezaš me?'],
      ...strong,
    }),
    say(
      'heard',
      'kat',
      'Na ulici ćeš čuti i „odjebi“ i „boli me kurac“. Ti to ne govori!',
      'Na rua você vai ouvir “odjebi” e “boli me kurac”. Você não diz isso!',
      strong,
    ),
    note(
      'heard-note',
      '“Odjebi” é “vai se foder”, e “boli me kurac”, “tô pouco me fodendo”. Bom reconhecer; melhor não dizer.',
      strong,
    ),
    tell('sun', 'No fim da tarde, o sol volta. Sentados num café, os dois riem do dia inteiro.'),
    say('end', 'julian', 'Ma daj, ipak je dobar dan!', 'Ah, no fim foi um bom dia!'),
    note(
      'tone',
      '“Ma daj”, “kvragu” e “zezaš me?” cabem em quase toda conversa. Os pesados, guarde para os íntimos.',
    ),
  ],
}
