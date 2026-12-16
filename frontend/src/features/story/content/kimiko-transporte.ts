import shibuya from '../../../assets/scenes/toquio-shibuya.webp'
import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('ja', 'ja-pt', 'pt-BR')

/** A draft: a native speaker still has to review the Japanese. */
export const transport: Episode = {
  id: 'kimiko-pt-transporte',
  number: 4,
  title: { ja: '渋谷をリオだと思って' },
  place: '渋谷',
  picture: { image: shibuya },
  situation: 'transporte',
  vocabulary: {
    'ja-pt': [
      'Tô perdido.',
      'Onde fica a estação de metrô?',
      'Onde fica o ponto de ônibus?',
      'Esse ônibus vai pro Centro?',
      'Uma passagem, por favor.',
      'Quanto é a passagem?',
      'Pode parar aqui, por favor.',
      'Pode chamar um táxi pra mim?',
    ],
  },
  steps: [
    tell('game', 'ジュリアンがゲームを考えた。今日の渋谷はリオ。キミコは、ポルトガル語だけで目的地まで行かなければならない。'),
    say('lost', 'julian', 'Imagina: você chega no Rio e fala... Tô perdido.', '想像して。リオに着いて、こう言う…「道に迷った」。'),
    note('perdida-note', '女性は perdida と言います。キミコなら Tô perdida。カードは男性の形です。'),
    say('metro', 'kimiko', 'Onde fica a estação de metrô?', '地下鉄の駅はどこですか？'),
    say('bus-stop', 'kimiko', 'E onde fica o ponto de ônibus?', 'それと、バス停はどこですか？'),
    say('centro', 'julian', 'Agora pergunta pro motorista: Esse ônibus vai pro Centro?', '次は運転手に聞いて：「このバスはセントロに行きますか？」'),
    note('centro-note', 'リオの中心街は Centro と呼ばれます。旧市街や美術館があるあたりです。'),
    ask('ticket', {
      speaker: 'julian',
      said: ['Esse ônibus vai pro Centro?', 'このバスはセントロに行きますか？'],
      prompt: 'バスに乗った。切符を1枚買うには？',
      answerIn: 'target',
      options: [
        ['Uma passagem, por favor.', '切符を1枚お願いします'],
        ['Pode parar aqui, por favor.', 'ここで止めてください', 'それは降りるときです。'],
        ['Tô perdido.', '道に迷った', 'それでは切符は買えません。'],
      ],
      cards: ['Uma passagem, por favor.'],
    }),
    say('price', 'kimiko', 'Quanto é a passagem?', '運賃はいくらですか？'),
    note('card-note', 'リオのバスは、カードやスマホで払えることが多いです。現金は細かいお金を用意しておくと安心です。'),
    ask('stop', {
      speaker: 'julian',
      said: ['Chegamos!', '着いた！'],
      prompt: '降りたい場所に着いた。運転手になんて言う？',
      answerIn: 'target',
      options: [
        ['Quanto é a passagem?', '運賃はいくらですか？', 'それは乗るときに聞くことです。'],
        ['Pode parar aqui, por favor.', 'ここで止めてください'],
        ['Onde fica o ponto de ônibus?', 'バス停はどこですか？', 'もうバスに乗っています。'],
      ],
      cards: ['Pode parar aqui, por favor.'],
    }),
    tell('tired', '一時間歩いて、キミコはもう足が痛い。'),
    say('taxi', 'kimiko', 'Pode chamar um táxi pra mim?', 'タクシーを呼んでもらえますか？'),
    say('done', 'julian', 'Perfeito! Você já sabe andar no Rio.', '完璧！もうリオを動き回れるね。'),
  ],
}
