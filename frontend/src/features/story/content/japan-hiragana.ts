import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('pt-BR', 'pt-ja')

/** A draft: a native speaker still has to review the Japanese. */
export const hiragana: Episode = {
  id: 'japao-hiragana',
  number: 1,
  title: { 'pt-BR': 'A moça da raposinha' },
  place: 'Estação de Tóquio',
  situation: 'hiragana',
  vocabulary: {
    'pt-ja': ['え e', 'わ wa', 'は ha', 'あ a', 'い i', 'ね ne', 'し shi', 'ら ra', 'つ tsu', 'み mi', 'や ya', 'ん n', 'く ku'],
  },
  steps: [
    tell('arrival', 'Julian acaba de chegar a Tóquio. Na estação, as placas misturam três tipos de letra, e ele não lê nenhum.'),
    tell('fox', 'Ao lado dele, uma moça com uma raposinha no ombro segura o riso. Ela já viu essa cara de perdido antes.'),
    say('help', 'kimiko', 'だいじょうぶ？', 'Tudo bem aí?'),
    say('lost', 'julian', 'Eki…?', 'A estação...?', { interaction: 'thinking' }),
    say('eki', 'kimiko', 'えき？ここ！', 'A estação? É aqui!'),
    say('name', 'kimiko', 'わたしは、キミコ。', 'Eu sou a Kimiko.'),
    tell('notebook', 'Kimiko tira um caderninho da bolsa. Antes de qualquer frase, ela quer que ele leia.', { interaction: 'explaining' }),
    say('this', 'kimiko', 'これは、ひらがな。', 'Isto é hiragana.', { interaction: 'explaining' }),
    note('three', 'O japonês usa três escritas: hiragana, katakana e kanji. O hiragana vem primeiro: são 46 letras, e cada uma é uma sílaba inteira.'),
    say('first', 'kimiko', 'あめ、いぬ、ねこ。', 'Chuva, cachorro, gato.', { interaction: 'explaining' }),
    ask('syllables', {
      speaker: 'kimiko',
      said: ['ねこ', 'Gato'],
      prompt: 'Quantas letras tem ねこ, "neko"?',
      answerIn: 'base',
      options: [
        ['ねこ', 'Quatro: n, e, k, o', 'Cada letra do hiragana já é uma sílaba inteira.'],
        ['ねこ', 'Duas: ね, "ne", e こ, "ko"'],
        ['ねこ', 'Uma só, que se lê "neko"', 'São duas, uma sílaba cada: ね e こ.'],
      ],
      cards: ['ね ne'],
    }),
    ask('wa', {
      speaker: 'kimiko',
      said: ['わたしは、キミコ。', 'Eu sou a Kimiko.'],
      prompt: 'Em わたしは, como se lê o は do fim?',
      answerIn: 'base',
      options: [
        ['はな', '"Ha", como em はな, flor', 'Dentro de uma palavra, sim. Depois de um nome, como partícula, vira "wa".'],
        ['は', '"Wa", porque ali é partícula'],
        ['は', 'Não se lê', 'Se lê, sim: ali é "wa".'],
      ],
      cards: ['は ha', 'わ wa'],
    }),
    say('food', 'julian', 'すし！', 'Sushi!'),
    say('shi', 'kimiko', 'すし。し、は「xi」。', 'Sushi. O し é "xi".', { interaction: 'explaining' }),
    note('shi-note', 'Na linha do "s", o し foge da regra: é sempre "xi", nunca "si".'),
    say('sakura', 'kimiko', 'さくら、つき、みず。', 'Cerejeira, lua, água.', { interaction: 'explaining' }),
    ask('r', {
      speaker: 'kimiko',
      said: ['さくら', 'Cerejeira'],
      prompt: 'Com que "r" se diz o ら de さくら?',
      answerIn: 'base',
      options: [
        ['さくら', 'O "r" forte de "rato"', 'Em japonês o "r" é sempre leve, até no começo da palavra.'],
        ['さくら', 'O "r" leve de "caro"'],
        ['さくら', 'Um "l" bem marcado', 'Chega perto, mas a língua só encosta de leve. É o "r" de "caro".'],
      ],
      cards: ['ら ra'],
    }),
    note('tsu-note', 'O つ de つき é um "t" e um "s" de uma vez só, como em "tsunami".'),
    say('mountain', 'julian', 'やま？', 'Montanha?'),
    say('yes', 'kimiko', 'そう！ふじさんは、やま。', 'Isso! O monte Fuji é uma montanha.'),
    say('book', 'kimiko', 'さいごは、ん。ほん、の「ん」。', 'A última é ん. O "n" de ほん, livro.', { interaction: 'explaining' }),
    ask('n', {
      speaker: 'kimiko',
      said: ['ほん', 'Livro'],
      prompt: 'O que o ん tem de especial?',
      answerIn: 'base',
      options: [
        ['ほん', 'É a única consoante sozinha, e vale uma sílaba'],
        ['ほん', 'Só aparece no começo das palavras', 'É o contrário: o ん nunca abre uma palavra.'],
        ['ほん', 'Não tem som', 'Tem, sim: é um "n" que vale uma sílaba inteira.'],
      ],
      cards: ['ん n'],
    }),
    tell('car', 'Um carro buzina lá fora. Julian aponta e arrisca.'),
    say('kuruma', 'julian', 'くるま！', 'Carro!'),
    say('good', 'kimiko', 'すごい！', 'Incrível!'),
    tell('number', 'Kimiko anota o número dela no caderno de Julian, em hiragana, para ele treinar. Amanhã ela mostra a cidade.'),
  ],
}
