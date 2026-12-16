import fushimi from '../../../assets/scenes/kyoto-fushimi-inari.webp'
import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('hr', 'hr-ja')

/** A draft: a native speaker still has to review the Japanese and the Croatian. */
export const transport: Episode = {
  id: 'kyoto-prijevoz',
  number: 5,
  title: { hr: 'Tisuću crvenih vrata' },
  place: 'Fushimi Inari',
  ending: { image: fushimi },
  situation: 'transporte',
  vocabulary: {
    'hr-ja': ['迷った', '地下鉄', '駅', '電車', '伏見稲荷まで', '次の駅', '乗り換え', '駅はどこですか？', 'まっすぐ', '右', '左', '遠い？', '近い', 'タクシー', 'バス', '切符'],
  },
  steps: [
    tell('saturday', 'U subotu se Kimiko i Kat trebaju naći kod svetišta Fushimi Inari. Kat ide sama, metroom. Dvadeset minuta kasnije, Kimikin mobitel zazvoni.'),
    say('lost', 'kat', 'もしもし、キミコ？迷った…', 'Halo, Kimiko? Izgubila sam se...'),
    say('where', 'kimiko', '今、どこ？', 'Gdje si sad?'),
    say('station', 'kat', '地下鉄の駅。どの駅か、わからない！', 'Na stanici metroa. Ne znam kojoj!'),
    say('train', 'kimiko', '大丈夫！電車で伏見稲荷まで。', 'U redu je! Vlakom do Fushimi Inarija.'),
    note('made-note', '"Made" znači "do". S njim kažeš odredište taksistu ili na šalteru stanice.'),
    say('change', 'kimiko', '次の駅で乗り換え。', 'Na sljedećoj stanici presjedaš.'),
    ask('norikae', {
      speaker: 'kimiko',
      said: ['乗り換え', 'Presjedanje'],
      prompt: 'Što Kat mora napraviti na sljedećoj stanici?',
      answerIn: 'base',
      options: [
        ['乗り換え', 'Kupiti novu kartu', '"Norikae" je promjena linije, a ista karta obično vrijedi.'],
        ['乗り換え', 'Promijeniti liniju'],
        ['乗り換え', 'Izaći i uzeti taksi', 'Rekla je "norikae": promijeniti vlak, ne prijevoz.'],
      ],
      cards: ['乗り換え'],
    }),
    tell('exit', 'Kat stiže, ali izađe na krivi izlaz. Zaustavi jednu gospođu na pločniku.'),
    say('ask-way', 'kat', 'すみません、駅はどこですか？', 'Oprostite, gdje je stanica?'),
    tell('lady', 'Gospođa joj mirno objasni, pokazujući rukom. Kat ponovi da ne zaboravi.'),
    say('repeat', 'kat', 'まっすぐ、右…ですね。', 'Ravno, pa desno... je li tako?'),
    note('repeat-note', 'Ponoviti put naglas sasvim je normalno. Ako si krivo shvatila, netko će te ispraviti.'),
    say('doubt', 'kimiko', '右？左じゃない？', 'Desno? Nije li lijevo?'),
    ask('left', {
      speaker: 'kimiko',
      said: ['右？左じゃない？', 'Desno? Nije li lijevo?'],
      prompt: 'Kimiko sumnja. Na koju stranu misli da je?',
      answerIn: 'base',
      options: [
        ['右', 'Desno', '"Migi" je rekla gospođa. Kimiko misli da je "hidari".'],
        ['まっすぐ', 'Samo ravno', '"Massugu" je bio samo početak puta.'],
        ['左', 'Lijevo'],
      ],
      cards: ['右', '左'],
    }),
    say('far', 'kat', '遠い？', 'Je li daleko?'),
    say('near', 'kimiko', 'ううん、近い！もう見えるよ。', 'Ne, blizu je! Već te vidim.'),
    tell('gates', 'Iza ugla počinju tisuće crvenih vrata, jedna za drugima, uz brdo. Lisica s Kimikinog ramena prva ugleda Kat.', {
      picture: { image: fushimi },
    }),
    note('inari-note', 'Fushimi Inari je svetište boga riže, a lisice su njegovi glasnici. Zato su kipovi lisica posvuda.'),
    say('walk', 'kimiko', 'タクシーより、バスより、歩くのがいちばん！', 'Bolje od taksija, bolje od autobusa: pješice!'),
    say('ticket', 'kimiko', '切符、まだある？', 'Imaš li još kartu?'),
    say('yes', 'kat', 'うん、ある！', 'Imam!'),
  ],
}
