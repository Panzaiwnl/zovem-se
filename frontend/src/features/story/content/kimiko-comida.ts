import ramen from '../../../assets/scenes/toquio-ramen.webp'
import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('ja', 'ja-pt', 'pt-BR')

/** A draft: a native speaker still has to review the Japanese. */
export const food: Episode = {
  id: 'kimiko-pt-comida',
  number: 5,
  title: { ja: 'ラーメンとシュラスコ' },
  place: 'ラーメン屋',
  picture: { image: ramen },
  situation: 'comida',
  vocabulary: {
    'ja-pt': ['Tô com fome', 'Tô morto de fome', 'Bora comer?', 'Tá bom demais', 'Churrasco', 'Podrão', 'PF', 'Pão de queijo', 'Açaí', 'Sem carne, por favor'],
  },
  steps: [
    tell('hungry', '練習のあと、二人はおなかがぺこぺこ。'),
    say('fome', 'kimiko', 'Tô com fome.', 'おなかすいた。'),
    say('morto', 'julian', 'Eu tô morto de fome! Bora comer?', '僕はもう腹ぺこで死にそう！食べに行こうか？'),
    note('bora-note', 'Bora は vamos embora の短い形。「行こう」「やろう」の気軽な誘い方です。'),
    tell('ramen', 'カウンターだけの小さなラーメン屋に入った。', { picture: { image: ramen } }),
    say('good', 'julian', 'Tá bom demais!', 'うますぎ！'),
    say('menu', 'kimiko', 'E no Rio, o que eu como?', 'リオでは何を食べればいい？'),
    say('list', 'julian', 'Churrasco, pão de queijo, açaí...', 'シュラスコ、チーズパン、アサイー…', { interaction: 'explaining' }),
    note('acai-note', 'ブラジルのアサイーは、凍らせてシャーベットのようにして食べます。バナナやグラノーラをのせるのが定番です。'),
    say('pf', 'julian', 'E o PF: arroz, feijão, carne e salada.', 'それから定食：ご飯、豆、肉、サラダ。'),
    ask('pf-q', {
      speaker: 'julian',
      said: ['PF', '定食'],
      prompt: 'PF とは？',
      answerIn: 'base',
      options: [
        ['PF', 'ご飯、豆、肉、サラダがのった一皿'],
        ['PF', 'デザートの名前', 'prato feito の略で、定食のような一皿です。'],
        ['PF', '屋台のジャンクフード', 'それは podrão です。'],
      ],
      cards: ['PF'],
    }),
    say('podrao', 'julian', 'De madrugada, tem o podrão.', '夜中には、屋台のジャンクフードがある。'),
    note('podrao-note', 'Podrão はリオの言葉。ホットドッグやハンバーガーの屋台で、夜遅くまで開いています。'),
    say('meat', 'kimiko', 'Churrasco é muita carne, né?', 'シュラスコって、肉ばっかりだよね？'),
    ask('no-meat', {
      speaker: 'julian',
      said: ['Churrasco', 'シュラスコ'],
      prompt: '肉を食べない友達のために、なんて頼む？',
      answerIn: 'target',
      options: [
        ['Tá bom demais', 'うますぎ', 'それは食べたあとのほめ言葉です。'],
        ['Bora comer?', '食べに行こうか？', 'それは誘うときの言葉です。'],
        ['Sem carne, por favor', '肉なしでお願いします'],
      ],
      cards: ['Sem carne, por favor'],
    }),
    say('no-meat-kimiko', 'kimiko', 'Sem carne, por favor!', '肉なしでお願いします！'),
    tell('slurp', 'キミコが麺をすすると、ジュリアンも真似をした。リオでは、すすらないほうがいいと教えながら。'),
    note('noise-note', 'ブラジルでは、音を立てて食べるのは失礼とされます。ラーメンは日本で楽しもう。'),
  ],
}
