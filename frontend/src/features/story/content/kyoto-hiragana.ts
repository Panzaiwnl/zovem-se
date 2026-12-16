import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('hr', 'hr-ja')

/** A draft: a native speaker still has to review the Japanese and the Croatian. */
export const hiragana: Episode = {
  id: 'kyoto-hiragana',
  number: 1,
  title: { hr: 'Djevojka s lisicom' },
  place: 'Stanica Kyoto',
  situation: 'hiragana',
  vocabulary: {
    'hr-ja': ['え e', 'わ wa', 'は ha', 'あ a', 'い i', 'ね ne', 'し shi', 'ら ra', 'つ tsu', 'み mi', 'や ya', 'ん n', 'く ku'],
  },
  steps: [
    tell('arrival', 'Kat stiže na stanicu u Kyotu. Julian joj je javio da će je dočekati njegova prijateljica Kimiko, "ona s lisicom na ramenu".', {
      interaction: 'greeting',
    }),
    tell('found', 'Nije ju bilo teško pronaći. Kimiko se lagano nakloni, a lisica mahne repom.', { interaction: 'greeting' }),
    say('hello', 'kat', 'Kimiko?', 'Kimiko?'),
    say('eki', 'kimiko', 'えき、ここ！ようこそ、きょうとへ！', 'Ovo je stanica! Dobro došla u Kyoto!', { interaction: 'greeting' }),
    say('name', 'kimiko', 'わたしは、キミコ。', 'Ja sam Kimiko.'),
    note('bow', 'U Japanu se pri pozdravu lagano naklonite. Rukovanje i poljupci u obraz nisu uobičajeni.'),
    tell('notebook', 'Na kavi Kimiko vadi bilježnicu. Prije bilo koje rečenice, želi da Kat zna čitati.', { interaction: 'explaining' }),
    say('this', 'kimiko', 'これは、ひらがな。', 'Ovo je hiragana.', { interaction: 'explaining' }),
    note('three', 'Japanski ima tri pisma: hiraganu, katakanu i kanji. Hiragana je prva: 46 znakova, i svaki je cijeli slog.'),
    say('first', 'kimiko', 'あめ、いぬ、ねこ。', 'Kiša, pas, mačka.', { interaction: 'explaining' }),
    ask('syllables', {
      speaker: 'kimiko',
      said: ['ねこ', 'Mačka'],
      prompt: 'Koliko znakova ima ねこ, "neko"?',
      answerIn: 'base',
      options: [
        ['ねこ', 'Četiri: n, e, k, o', 'Svaki znak hiragane već je cijeli slog.'],
        ['ねこ', 'Dva: ね, "ne", i こ, "ko"'],
        ['ねこ', 'Jedan, koji se čita "neko"', 'Dva su, po jedan slog: ね i こ.'],
      ],
      cards: ['ね ne'],
    }),
    ask('wa', {
      speaker: 'kimiko',
      said: ['わたしは、キミコ。', 'Ja sam Kimiko.'],
      prompt: 'Kako se u わたしは čita zadnji znak, は?',
      answerIn: 'base',
      options: [
        ['はな', '"Ha", kao u はな, cvijet', 'Unutar riječi da. Iza imenice, kao čestica, postaje "va".'],
        ['は', '"Va", jer je tu čestica'],
        ['は', 'Ne čita se', 'Čita se: tu je "va".'],
      ],
      cards: ['は ha', 'わ wa'],
    }),
    say('food', 'kat', 'すし！', 'Suši!'),
    say('shi', 'kimiko', 'すし。し、は「ši」。', 'Suši. し je "ši".', { interaction: 'explaining' }),
    note('shi-note', 'U retku "s", し je iznimka: uvijek je "ši", nikad "si".'),
    say('sakura', 'kimiko', 'さくら、つき、みず。', 'Trešnja, mjesec, voda.', { interaction: 'explaining' }),
    ask('r', {
      speaker: 'kimiko',
      said: ['さくら', 'Trešnja'],
      prompt: 'Kakvo je "r" u さくら?',
      answerIn: 'base',
      options: [
        ['さくら', 'Kotrljano, kao naše "r"', 'Japansko "r" se ne kotrlja: jezik samo lagano dotakne nepce.'],
        ['さくら', 'Mekano, gotovo kao "l"'],
        ['さくら', 'Nijemo', 'Čuje se, samo vrlo mekano.'],
      ],
      cards: ['ら ra'],
    }),
    note('tsu-note', 'つ u つき zvuči kao naše "cu".'),
    say('mountain', 'kat', 'やま？', 'Planina?'),
    say('yes', 'kimiko', 'そう！ふじさんは、やま。', 'Da! Fuji je planina.'),
    say('book', 'kimiko', 'さいごは、ん。ほん、の「ん」。', 'Zadnji je ん. "N" iz ほん, knjiga.', { interaction: 'explaining' }),
    ask('n', {
      speaker: 'kimiko',
      said: ['ほん', 'Knjiga'],
      prompt: 'Što je posebno kod ん?',
      answerIn: 'base',
      options: [
        ['ほん', 'Jedini je suglasnik koji stoji sam i vrijedi kao slog'],
        ['ほん', 'Dolazi samo na početku riječi', 'Obrnuto: ん nikad ne počinje riječ.'],
        ['ほん', 'Nema glasa', 'Ima: to je "n" koji vrijedi cijeli slog.'],
      ],
      cards: ['ん n'],
    }),
    tell('car', 'Vani zatrubi auto. Kat pokaže prstom i pokuša.'),
    say('kuruma', 'kat', 'くるま！', 'Auto!'),
    say('good', 'kimiko', 'すごい！', 'Bravo!'),
  ],
}
