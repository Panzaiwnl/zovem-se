import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('hr', 'hr-ja')

/** A draft: a native speaker still has to review the Japanese and the Croatian. */
export const katakana: Episode = {
  id: 'kyoto-katakana',
  number: 2,
  title: { hr: 'Jelovnik poznatih riječi' },
  place: 'Kafić na stanici',
  situation: 'katakana',
  vocabulary: {
    'hr-ja': ['コ ko', 'ケ ke', 'ア a', 'ン n', 'ラ ra', 'ル ru', 'チ chi', 'ト to', 'サ sa', 'テ te', 'シ shi', 'ホ ho', 'カ ka'],
  },
  steps: [
    tell('menu', 'Na zidu kafića visi jelovnik, pun ravnih, šiljastih slova.'),
    say('hiragana', 'kat', 'これも、ひらがな？', 'Je li i ovo hiragana?', { interaction: 'thinking' }),
    say('katakana', 'kimiko', 'ううん、カタカナ。', 'Ne, ovo je katakana.', { interaction: 'explaining' }),
    note('katakana-note', 'Katakana ima iste slogove kao hiragana, samo drukčije pisane. Njome se pišu riječi koje su došle izvana, a mnoge već znaš.'),
    say('coffee', 'kimiko', 'コーヒー、ケーキ、アイス。', 'Kava, torta, sladoled.', { interaction: 'explaining' }),
    ask('long', {
      speaker: 'kimiko',
      said: ['コーヒー', 'Kava'],
      prompt: 'Što radi crtica ー u コーヒー?',
      answerIn: 'base',
      options: [
        ['コーヒー', 'Odvaja slogove', 'Ništa ne odvaja: produži samoglasnik ispred, "koohii".'],
        ['コーヒー', 'Produži samoglasnik ispred: "koohii"'],
        ['コーヒー', 'Označava stanku', 'Stanka je mali ッ. Crtica ー samo produži samoglasnik.'],
      ],
      cards: ['コ ko'],
    }),
    say('bread', 'kimiko', 'それから、パン。', 'I još kruh.'),
    say('pan', 'kat', 'パン？', 'Pan?'),
    say('portugal', 'kimiko', 'そう！ポルトガルから来たことば。', 'Da! Ta je riječ došla iz Portugala.'),
    note('pan-note', '"Pan" su donijeli portugalski pomorci u 16. stoljeću, zajedno s "tabako".'),
    ask('n', {
      speaker: 'kimiko',
      said: ['パン', 'Kruh'],
      prompt: 'Koje je od ovih slova ン iz パン?',
      answerIn: 'base',
      options: [
        ['ソ', 'ソ, s crtom koja ide odozgo', 'To je "so". U ン duga crta ide odozdo prema gore.'],
        ['ン', 'ン, s crtom koja ide odozdo'],
        ['シ', 'シ, s tri crte', 'To je "ši". ン ima samo dvije crte.'],
      ],
      cards: ['ン n'],
    }),
    tell('more', 'Kat počinje sama čitati zid, polako, slog po slog.'),
    say('read', 'kat', 'ラーメン、ビール、チーズ、トマト！', 'Ramen, pivo, sir, rajčica!'),
    say('wow', 'kimiko', 'じょうず！', 'Odlično!'),
    note('loan-note', 'Mnoge riječi dolaze iz engleskog, ali zvuk se prilagodi: "biiru" je pivo, od "beer". Kad pročitaš naglas, prepoznaš je.'),
    say('tv', 'kimiko', 'テレビで、サッカー！', 'Nogomet na televiziji!'),
    say('soccer', 'kat', 'サッカー！クロアチア！', 'Nogomet! Hrvatska!'),
    ask('shi-tsu', {
      speaker: 'kimiko',
      said: ['タクシー', 'Taksi'],
      prompt: 'Na natpisu vani piše タクシー. Koje slovo zvuči "ši"?',
      answerIn: 'base',
      options: [
        ['ツ', 'ツ, s uspravnim crticama', 'To je "cu". Crtice u シ leže više vodoravno.'],
        ['シ', 'シ, s crticama koje leže'],
        ['ン', 'ン, s dvije crte', 'To je "n", kao u パン.'],
      ],
      cards: ['シ shi'],
    }),
    note('shi-note', 'シ i ツ najčešće se brkaju u katakani. Čak i Japanci ponekad napišu krivo.'),
    say('hotel', 'kat', 'タクシーで、ホテル。', 'Taksijem do hotela.'),
    say('camera', 'kimiko', 'カメラ、だして！', 'Izvadi fotoaparat!'),
    tell('photo', 'Slikaju se s lisicom, koja na fotki zatvori oči. Dogovore se za sutra ujutro.'),
  ],
}
