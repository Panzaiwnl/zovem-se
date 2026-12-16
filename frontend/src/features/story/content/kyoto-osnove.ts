import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('hr', 'hr-ja')

/** A draft: a native speaker still has to review the Japanese and the Croatian. */
export const basics: Episode = {
  id: 'kyoto-osnove',
  number: 4,
  title: { hr: 'Govori polako!' },
  place: 'Mala izakaja u Pontočou',
  situation: 'basicos',
  vocabulary: {
    'hr-ja': [
      'わかった',
      'ううん',
      'わからない',
      'ゆっくり話して',
      'もう一回',
      '何？',
      'どこ？',
      'いつ？',
      '誰？',
      'なんで？',
      'はい',
      'これ',
      '大丈夫',
      'ほんま？',
      'ちょっと待って',
    ],
  },
  steps: [
    tell('izakaya', 'Navečer se nađu u izakaji, malom baru s hranom, u uskoj ulici uz rijeku. Kimiko otvara bilježnicu: danas uči riječi koje spašavaju svaki razgovor.', {
      interaction: 'explaining',
    }),
    say('got-it', 'kimiko', 'わかった？', 'Razumiješ?', { interaction: 'explaining' }),
    say('no', 'kat', 'ううん、わからない。', 'Ne, ne razumijem.', { interaction: 'thinking' }),
    note('no-note', 'Među prijateljima "ne" je "uun", uz odmahivanje glavom. "Iie" iz udžbenika u razgovoru zvuči grubo.'),
    say('slowly', 'kat', 'ゆっくり話して！', 'Govori polako!'),
    say('again', 'kimiko', 'いいよ。もう一回。', 'Može. Još jednom.', { interaction: 'explaining' }),
    ask('repeat', {
      speaker: 'kimiko',
      said: ['もう一回', 'Još jednom'],
      prompt: 'Kat i dalje ne razumije. Kako zamoli da ponovi?',
      answerIn: 'target',
      options: [
        ['いくら？', 'Koliko košta?', '"Ikura" je za cijenu.'],
        ['これ', 'Ovo', '"Kore" pokazuje na stvar. Ne traži ponavljanje.'],
        ['もう一回', 'Još jednom'],
      ],
      cards: ['もう一回'],
    }),
    tell('questions', 'Kimiko pokazuje pitanja u bilježnici, jedno po jedno.', { interaction: 'explaining' }),
    say('what-where', 'kimiko', '何？どこ？いつ？誰？', 'Što? Gdje? Kada? Tko?', { interaction: 'explaining' }),
    say('why', 'kat', 'なんで？', 'Zašto?'),
    say('yes', 'kimiko', 'はい、それも。', 'Da, i to.'),
    note('questions-note', 'Sama, s upitnom intonacijom, već rade. Strancima dodaj "des ka": "doko des ka?".'),
    tell('plate', 'Konobar ostavi na stolu tanjurić koji nitko nije naručio.'),
    say('this', 'kat', 'これ、何？', 'Što je ovo?'),
    say('free', 'kimiko', 'お通しだよ。大丈夫、みんなに出るの。', 'To je predjelo kuće. U redu je, svi ga dobiju.'),
    note('otoshi-note', 'U izakaji to predjelo stigne samo od sebe i ulazi u račun. Tako je posvuda, nitko se ne buni.'),
    ask('no-thanks', {
      speaker: 'kimiko',
      said: ['お水、もっと？', 'Još vode?'],
      prompt: 'Konobar nudi još vode, a Kat ne želi. Što kaže?',
      answerIn: 'target',
      options: [
        ['なんで？', 'Zašto?', 'Zvuči kao da sumnja u konobara.'],
        ['大丈夫です', 'Ne treba, hvala'],
        ['いくら？', 'Koliko košta?', 'Voda je besplatna. A ona samo želi odbiti: "daidžoobu" to radi pristojno.'],
      ],
      cards: ['大丈夫'],
    }),
    tell('fox-story', 'Kimiko priča da se lisica jednom popela na krov cijelog hrama.'),
    say('really', 'kat', 'ほんま？', 'Stvarno?'),
    say('kyoto', 'kimiko', 'ほんま！それ、京都の言葉だよ。', 'Stvarno! Ej, to je iz Kyota.'),
    note('honma-note', 'Kat je pokupila njezin "honma": to je "stvarno?" iz Kyota i Osake. U Tokiju bi rekli "hontoo?".'),
    tell('phone', 'Kimiko pogleda mobitel i skoči.'),
    say('wait', 'kimiko', 'ちょっと待って！もう電車の時間！', 'Čekaj malo! Već je vrijeme za vlak!'),
    say('ok', 'kat', 'わかった！じゃあね！', 'Važi! Bok!'),
  ],
}
