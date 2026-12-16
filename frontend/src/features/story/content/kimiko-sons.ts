import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('ja', 'ja-pt', 'pt-BR')

/** A draft: a native speaker still has to review the Japanese. */
export const sounds: Episode = {
  id: 'kimiko-pt-sons',
  number: 1,
  title: { ja: 'リオに行きたい！' },
  place: '東京の喫茶店',
  situation: 'alfabeto',
  vocabulary: {
    'ja-pt': ['R inicial', 'S final', 'Ti ti', 'Di di', 'Ão ão', 'Lh lh', 'Nh nh', 'L final', 'J j'],
  },
  steps: [
    tell('ticket', 'キミコは来月、初めてリオデジャネイロに行く。チケットはもう取った。足りないのは、ポルトガル語だけ。'),
    tell('julian', 'そこで、東京に住むリオ出身の友達、ジュリアンに頼むことにした。', { interaction: 'greeting' }),
    say('rio-kimiko', 'kimiko', 'Rio!', 'リオ！'),
    say('rio-julian', 'julian', 'Quase! No Rio, o R do começo é assim: Rio.', 'おしい！リオでは、最初の R はこう：「ヒオ」。', { interaction: 'explaining' }),
    note('r-note', '語頭の R は、のどから息を出す「ハ」に近い音。日本語の「ラ」で言うと、別の言葉に聞こえることもあります。'),
    ask('r', {
      speaker: 'julian',
      said: ['Rio', 'リオ'],
      prompt: 'Rio の最初の音は、どれに近い？',
      answerIn: 'base',
      options: [
        ['Rio', '日本語の「ラ」行', '日本語の「ラ」は、ポルトガル語では語中の軽い r の音です。'],
        ['Rio', 'のどから出す「ハ」'],
        ['Rio', '英語の r', '英語の r は舌を巻きますが、リオの語頭の R はのどの音です。'],
      ],
      cards: ['R inicial'],
    }),
    say('more', 'julian', 'Quer mais?', 'もっとやる？'),
    note('s-note', 'mais の最後の s は、リオでは「シュ」。「マイシュ」と聞こえます。'),
    say('tia', 'julian', 'Minha tia mora no Rio. Todo dia ela vai à praia.', '僕のおばはリオに住んでる。毎日ビーチに行くんだ。'),
    ask('ti', {
      speaker: 'julian',
      said: ['tia', 'おば'],
      prompt: 'tia はどう読む？',
      answerIn: 'base',
      options: [
        ['tia', '「ティア」', 'リオでは ti は「チ」になります。'],
        ['tia', '「チア」'],
        ['tia', '「シア」', 's の音ではなく「チ」です。'],
      ],
      cards: ['Ti ti'],
    }),
    note('di-note', '同じように、dia は「ジア」。ti は「チ」、di は「ジ」になります。'),
    tell('bread', 'ジュリアンは、テーブルのパンを指さした。', { interaction: 'explaining' }),
    say('pao', 'julian', 'Pão.', 'パン。'),
    say('pao-kimiko', 'kimiko', 'Pan?', 'パン？'),
    note('ao-note', 'ão は鼻に抜ける「アォン」。日本語の「パン」は、16世紀にポルトガル人が持ってきたこの pão から来ました。'),
    ask('ao', {
      speaker: 'julian',
      said: ['Pão', 'パン'],
      prompt: 'pão の「ão」はどう言う？',
      answerIn: 'base',
      options: [
        ['pão', '「アオ」とはっきり二つ', '二つに分けず、鼻に抜けるひとつの音です。'],
        ['pão', '鼻に抜ける「アォン」'],
        ['pão', '「アン」', '近いですが、最後に「ウ」の響きが残ります。'],
      ],
      cards: ['Ão ão'],
    }),
    say('family', 'julian', 'Meu filho vai tomar banho.', '僕の息子はお風呂に入る。'),
    note('lh-note', 'lh は「リャ」行、nh は「ニャ」行。filho は「フィーリョ」、banho は「バーニョ」です。'),
    say('brazil', 'julian', 'Brasil!', 'ブラジル！'),
    ask('l', {
      speaker: 'julian',
      said: ['Brasil', 'ブラジル'],
      prompt: 'Brasil の最後の l は、どう聞こえる？',
      answerIn: 'base',
      options: [
        ['Brasil', '「ル」', '語末の l は「ル」ではなく「ウ」になります。'],
        ['Brasil', '「ウ」：ブラジウ'],
        ['Brasil', '発音しない', '発音します。「ウ」の音です。'],
      ],
      cards: ['L final'],
    }),
    say('window', 'julian', 'Abre a janela!', '窓を開けて！'),
    note('j-note', 'j は「ジュ」。janela は「ジャネーラ」です。'),
    tell('practice', 'キミコはノートに全部書いて、小さな声で何度も言ってみた。キツネが首をかしげている。', { interaction: 'learning' }),
  ],
}
