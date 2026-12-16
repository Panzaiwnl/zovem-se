import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('ja', 'ja-pt', 'pt-BR')

/** A draft: a native speaker still has to review the Japanese. */
export const greetings: Episode = {
  id: 'kimiko-pt-cumprimentos',
  number: 2,
  title: { ja: 'Coé? リオのあいさつ' },
  place: '渋谷のスクランブル交差点',
  situation: 'cumprimentos',
  vocabulary: {
    'ja-pt': ['Oi', 'Tudo bem?', 'Tô bem', 'E aí?', 'Coé?', 'Fala, mermão!', 'Tranquilo', 'Qual é o seu nome?', 'Eu me chamo Ana', 'Prazer', 'Valeu', 'Falou!', 'A gente se vê', 'Foi mal'],
  },
  steps: [
    tell('meet', '次の日、二人は渋谷で待ち合わせ。ジュリアンは今日、ポルトガル語しか話さないと決めた。', { interaction: 'greeting' }),
    say('hello', 'julian', 'Oi, Kimiko! Tudo bem?', 'やあ、キミコ！元気？', { interaction: 'greeting' }),
    ask('reply', {
      speaker: 'julian',
      said: ['Tudo bem?', '元気？'],
      prompt: 'キミコはなんて答える？',
      answerIn: 'target',
      options: [
        ['Prazer', 'はじめまして', '二人はもう知り合いです。Prazer は初対面で使います。'],
        ['Tô bem', '元気だよ'],
        ['Falou!', 'じゃあね！', 'それは別れのあいさつです。'],
      ],
      cards: ['Tô bem'],
    }),
    say('fine', 'kimiko', 'Tô bem!', '元気だよ！'),
    note('to-note', 'Tô は estou の短い形。会話では、ほとんどの人が tô と言います。'),
    say('street', 'julian', 'No Rio, a gente fala assim: E aí? Coé? Fala, mermão!', 'リオでは、こう言うんだ。「で、どう？」「よう！」「よう、兄弟！」', { interaction: 'explaining' }),
    note('coe-note', 'Coé? は qual é の短い形で、リオらしいあいさつ。友達同士で使います。'),
    say('tranquilo', 'kimiko', 'Tranquilo!', '問題なし！'),
    say('wow', 'julian', 'Isso! Muito bem!', 'そう！いいね！'),
    tell('stranger', 'そこへ、ブラジル人の観光客が地図を持って近づいてきた。キミコが話しかけてみる。'),
    say('name', 'kimiko', 'Oi! Qual é o seu nome?', 'こんにちは！お名前は？'),
    say('ana', 'julian', 'Ela vai dizer: Eu me chamo Ana.', '彼女はこう言うよ：「アナといいます」。'),
    ask('prazer', {
      speaker: 'julian',
      said: ['Eu me chamo Ana', 'アナといいます'],
      prompt: '初めて会った人に「はじめまして」と言うには？',
      answerIn: 'target',
      options: [
        ['Prazer', 'はじめまして'],
        ['Foi mal', 'ごめん', 'それは軽く謝るときの言葉です。'],
        ['Coé?', 'よう！', '初対面の人には、くだけすぎています。'],
      ],
      cards: ['Prazer'],
    }),
    say('prazer-kimiko', 'kimiko', 'Prazer!', 'はじめまして！'),
    note('kiss-note', 'リオでは、初対面でも頬にキスをすることがよくあります。片方だけのことも、両方のこともあります。'),
    tell('bump', '人ごみの中で、キミコは誰かにぶつかってしまった。'),
    say('sorry', 'kimiko', 'Foi mal!', 'ごめん！'),
    say('thanks', 'julian', 'Valeu, Kimiko! Você aprende rápido.', 'ありがとう、キミコ！覚えるのが早いね。'),
    ask('valeu', {
      speaker: 'julian',
      said: ['Valeu', 'ありがとう'],
      prompt: 'Valeu はどんなときに使う？',
      answerIn: 'base',
      options: [
        ['Valeu', '目上の人へのていねいなお礼', 'ていねいなら obrigado / obrigada。Valeu は軽い言い方です。'],
        ['Valeu', '友達への軽い「ありがとう」、別れぎわにも'],
        ['Valeu', '謝るとき', '謝るなら Foi mal です。'],
      ],
      cards: ['Valeu'],
    }),
    say('bye', 'julian', 'A gente se vê amanhã. Falou!', 'また明日ね。じゃあね！'),
    say('bye-kimiko', 'kimiko', 'Falou!', 'じゃあね！'),
  ],
}
