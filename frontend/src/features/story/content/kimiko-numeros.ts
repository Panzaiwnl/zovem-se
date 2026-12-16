import shibuya from '../../../assets/scenes/toquio-shibuya.webp'
import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('ja', 'ja-pt', 'pt-BR')

/** A draft: a native speaker still has to review the Japanese. */
export const numbers: Episode = {
  id: 'kimiko-pt-numeros',
  number: 6,
  title: { ja: '出発の日' },
  place: '成田空港へ向かう電車',
  ending: { image: shibuya },
  situation: 'numeros',
  vocabulary: {
    'ja-pt': ['Um, dois, três', 'Dez', 'Vinte', 'Cem', 'Que horas são?', 'São três horas.', 'Às oito e meia', 'Hoje, amanhã, ontem', 'Tem troco?', 'A conta, por favor.'],
  },
  steps: [
    tell('day', 'ついに出発の日。空港へ向かう電車で、ジュリアンが最後の授業をする。'),
    say('count', 'julian', 'Um, dois, três... dez, vinte, cem!', '1、2、3… 10、20、100！', { interaction: 'explaining' }),
    say('time', 'kimiko', 'Que horas são?', '何時ですか？'),
    say('three', 'julian', 'São três horas.', '3時です。'),
    ask('flight', {
      speaker: 'julian',
      said: ['O voo sai às oito e meia.', '飛行機は8時半に出発。'],
      prompt: '飛行機は何時に出発する？',
      answerIn: 'base',
      options: [
        ['Às oito e meia', '8時半'],
        ['São três horas.', '3時', 'それは今の時間です。'],
        ['Às oito', '8時ちょうど', 'e meia は「半」です。'],
      ],
      cards: ['Às oito e meia'],
    }),
    say('days', 'julian', 'Hoje, amanhã, ontem.', '今日、明日、昨日。'),
    ask('tomorrow', {
      speaker: 'julian',
      said: ['Hoje, amanhã, ontem', '今日、明日、昨日'],
      prompt: '「明日」はどれ？',
      answerIn: 'base',
      options: [
        ['hoje', 'hoje', 'hoje は「今日」です。'],
        ['amanhã', 'amanhã'],
        ['ontem', 'ontem', 'ontem は「昨日」です。'],
      ],
      cards: ['Hoje, amanhã, ontem'],
    }),
    note('amanha-note', 'Amanhã は「明日」ですが、「朝」は manhã。似ているので注意しましょう。'),
    say('money', 'julian', 'No bar, você pede: A conta, por favor.', 'バーでは、こう頼む：「お会計お願いします」。'),
    note('tip-note', 'ブラジルのレストランでは、10%のサービス料が会計に入っていることがよくあります。'),
    ask('change', {
      speaker: 'julian',
      said: ['Só tenho cem reais.', '100レアルしかない。'],
      prompt: '大きなお札しかない。お店の人になんて聞く？',
      answerIn: 'target',
      options: [
        ['Tem troco?', 'おつりはありますか？'],
        ['Que horas são?', '何時ですか？', 'それは時間を聞く言葉です。'],
        ['A conta, por favor.', 'お会計お願いします', 'それは会計を頼む言葉。おつりのことは聞いていません。'],
      ],
      cards: ['Tem troco?'],
    }),
    tell('station', '電車が空港に着いた。キミコは、キツネをそっと肩に乗せ直した。'),
    say('bye', 'kimiko', 'Valeu, Julian! A gente se vê no Rio!', 'ありがとう、ジュリアン！リオで会おうね！', { interaction: 'greeting' }),
    say('bye-julian', 'julian', 'Boa viagem!', 'いい旅を！', { interaction: 'greeting' }),
  ],
}
