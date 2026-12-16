import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('ja', 'ja-pt', 'pt-BR')

/** A draft: a native speaker still has to review the Japanese. */
export const basics: Episode = {
  id: 'kimiko-pt-basicos',
  number: 3,
  title: { ja: '質問ぜめ' },
  place: '代々木公園',
  situation: 'basicos',
  vocabulary: {
    'ja-pt': ['Eu', 'Você', 'A gente', 'Quem?', 'O quê?', 'Onde?', 'Quando?', 'Por quê?', 'Quanto?', 'Querer', 'Ir', 'Poder', 'Precisar', 'Né?', 'Mas', 'Porque'],
  },
  steps: [
    tell('park', '公園のベンチで、キミコはノートを開いた。今日は質問の言葉を覚える日。', { interaction: 'learning' }),
    say('questions', 'julian', 'Quem? O quê? Onde? Quando? Por quê?', '誰？何？どこ？いつ？なぜ？', { interaction: 'explaining' }),
    note('questions-note', '質問の言葉は、一つだけでも使えます。語尾を上げれば、それで質問になります。'),
    say('where', 'kimiko', 'Onde?', 'どこ？'),
    say('rio', 'julian', 'No Rio! Quando você vai?', 'リオだよ！いつ行くの？'),
    say('month', 'kimiko', 'Eu vou mês que vem.', '来月行くよ。'),
    ask('why', {
      speaker: 'julian',
      said: ['Por quê?', 'なぜ？'],
      prompt: 'ジュリアンは理由を聞きたい。なんて聞く？',
      answerIn: 'target',
      options: [
        ['Quanto?', 'いくら？', 'それは値段や量を聞く言葉です。'],
        ['Por quê?', 'なぜ？'],
        ['Quem?', '誰？', 'それは人を聞く言葉です。'],
      ],
      cards: ['Por quê?'],
    }),
    say('because', 'kimiko', 'Porque eu quero ver o Carnaval!', 'カーニバルが見たいから！'),
    note('porque-note', '質問の por quê? は二語、答えの porque は一語。聞いたときの音はほとんど同じです。'),
    say('we', 'julian', 'A gente pode ir junto, né?', '一緒に行けるよね？'),
    note('ne-note', 'Né? は日本語の「ね？」とそっくり。相手に同意を求めるときに、文の最後につけます。'),
    ask('a-gente', {
      speaker: 'julian',
      said: ['A gente', '私たち'],
      prompt: '会話で A gente はどういう意味？',
      answerIn: 'base',
      options: [
        ['A gente', '人々', '辞書ではそうですが、会話では「私たち」です。'],
        ['A gente', '私たち'],
        ['A gente', 'あなた', 'あなたは você です。'],
      ],
      cards: ['A gente'],
    }),
    tell('price', 'キミコはスマホで飛行機の値段を見て、ため息をついた。'),
    say('how-much', 'julian', 'Quanto?', 'いくら？'),
    say('expensive', 'kimiko', 'Muito. Mas eu preciso ir!', 'すごく高い。でも、行かなきゃ！'),
    ask('mas', {
      speaker: 'julian',
      said: ['Mas', 'でも'],
      prompt: 'Mas は日本語で？',
      answerIn: 'base',
      options: [
        ['Mas', 'もっと', '「もっと」は mais。音は似ていますが、別の言葉です。'],
        ['Mas', 'だから', '「なぜなら」は porque です。'],
        ['Mas', 'でも'],
      ],
      cards: ['Mas'],
    }),
    say('what', 'julian', 'E você precisa de quê?', 'で、何が必要？'),
    say('you', 'kimiko', 'Eu preciso de você! Você é meu professor.', 'ジュリアンが必要！先生だもん。'),
    tell('laugh', 'ジュリアンは笑った。キツネが、キミコのノートの上で丸くなった。'),
  ],
}
