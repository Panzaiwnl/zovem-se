import matcha from '../../../assets/scenes/kyoto-matcha.webp'
import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('hr', 'hr-ja')

/** A draft: a native speaker still has to review the Japanese and the Croatian. */
export const numbers: Episode = {
  id: 'kyoto-brojevi',
  number: 7,
  title: { hr: 'Dvije karte za Tokio' },
  place: 'Konbini u Kyotu',
  ending: { image: matcha },
  situation: 'numeros',
  vocabulary: {
    'hr-ja': ['二つ', '三', '百', '円', '六', '千円', '千', '三時半', '何時？', '一', '二', '四', '五', '七', '八', '九', '十', '一つ'],
  },
  steps: [
    tell('konbini', 'U konbiniju Kat uzima dva sladoleda od matche. Blagajnik prebrzo kaže cijenu.'),
    say('how-much', 'kat', '二つ、いくら？', 'Koliko su dva?'),
    say('price', 'kimiko', '三百円が二つで、六百円。', 'Dva po tristo jena: šesto jena.'),
    note('hundreds-note', 'Stotice se spajaju s brojem: "sanbjaku" je tristo, "roppjaku" šesto. Zvuk se malo mijenja, logika ne.'),
    ask('pay', {
      speaker: 'kimiko',
      said: ['六百円', 'Šesto jena'],
      prompt: 'Koliko Kat mora platiti?',
      answerIn: 'base',
      options: [
        ['六十円', '60 jena', '"Hjaku" je sto: "roppjaku" je šesto.'],
        ['六百円', '600 jena'],
        ['六千円', '6000 jena', 'Tisuću bi bilo "sen". Rekla je "hjaku", sto.'],
      ],
      cards: ['六', '百', '円'],
    }),
    say('note', 'kat', '千円で。', 'S tisućicom.'),
    note('tray-note', 'Novac se stavlja na pladanj na pultu, ne u ruku blagajniku. I ostatak se vraća na pladanj.'),
    tell('tokyo', 'Vani Kimiko kaže da sutra ide u Tokio, gdje ih čeka Julian. I Kat ide s njom.'),
    say('train', 'kimiko', 'あしたの電車、三時半。', 'Sutrašnji vlak polazi u pola četiri.'),
    say('what-time', 'kat', '何時？もう一回！', 'U koliko? Još jednom!'),
    say('again', 'kimiko', '三時半！', 'U pola četiri!'),
    ask('time', {
      speaker: 'kimiko',
      said: ['三時半', 'Pola četiri'],
      prompt: 'U koliko sati polazi vlak?',
      answerIn: 'base',
      options: [
        ['三時', 'Točno u tri', 'Rekla je i "han", pola sata.'],
        ['八時半', 'U pola devet', '"San" je tri. Osam bi bilo "hači".'],
        ['三時半', 'U pola četiri'],
      ],
      cards: ['三時半'],
    }),
    note('half-note', 'Pazi: "sandži han" je tri i pol, dakle 15:30. Kod nas je to "pola četiri", a ne "pola tri".'),
    tell('count', 'Kat broji na prste, na japanskom, da ništa ne zaboravi.'),
    say('one-five', 'kat', '一、二、三、四、五…', 'Jedan, dva, tri, četiri, pet...'),
    say('six-ten', 'kimiko', '六、七、八、九、十！', 'Šest, sedam, osam, devet, deset!'),
    ask('yon', {
      speaker: 'kimiko',
      said: ['四', 'Četiri'],
      prompt: 'Zašto gotovo svi za četiri kažu "jon", a ne "ši"?',
      answerIn: 'base',
      options: [
        ['四', 'Jer "ši" zvuči kao "smrt"'],
        ['四', 'Jer se "ši" samo piše', 'Oba se govore. "Ši" se izbjegava jer podsjeća na "smrt".'],
        ['四', 'Jer je "jon" pristojnije', 'Nije stvar pristojnosti, nego zvuka "ši", kao "smrt".'],
      ],
      cards: ['四'],
    }),
    note('four-note', 'Zato mnogi hoteli i bolnice preskaču četvrti kat, kao što neke zgrade preskaču trinaesti.'),
    say('tickets', 'kimiko', '切符、一つ？二つ？', 'Jedna karta? Dvije?'),
    say('two', 'kat', '二つ！', 'Dvije!'),
    tell('fox', 'Lisica skoči s Kimikinog ramena na Katino. Izgleda da i ona ide u Tokio.'),
  ],
}
