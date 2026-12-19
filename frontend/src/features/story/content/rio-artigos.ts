import scene from '../../../assets/scenes/rio-artigos.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './rio-steps'

/** A draft: a native speaker still has to review the Croatian and the Portuguese. */
export const genders: Episode = {
  id: 'rio-artigos',
  number: 5,
  title: { hr: 'Kofer je ženskog roda' },
  picture: { image: scene },
  place: 'Santa Teresa',
  situation: 'artigos',
  vocabulary: {
    'hr-pt': [
      'O chope tá gelado',
      'A praia é linda',
      'Um café e uma água',
      'O problema é esse',
      'Minha mala é preta',
      'Essa cidade é linda',
      'Duas águas, por favor',
      'O dia tá bonito',
    ],
  },
  steps: [
    tell('notes', 'U kafiću u četvrti Santa Teresa Julian lijepi papiriće po stolu: plave za „o”, crvene za „a”.'),
    say('cold-beer', 'julian', 'O chope tá gelado!', 'Pivo je ledeno!'),
    note('no-articles', 'U hrvatskom članova nema, a u portugalskom su svugdje. „O” i „um” idu uz muški rod, „a” i „uma” uz ženski.'),
    ask('order', {
      speaker: 'julian',
      said: ['O que você quer?', 'Što želiš?'],
      prompt: 'Kat želi jednu kavu i jednu vodu. Pazi: rod nije isti kao u hrvatskom!',
      answerIn: 'target',
      options: [
        ['Uma café e uma água.', 'Jednu kavu i jednu vodu.', 'Na hrvatskom je kava ženska, ali „café” je muškog roda: „um café”.'],
        ['Um café e uma água.', 'Jednu kavu i jednu vodu.'],
        ['Um café e um água.', 'Jednu kavu i jednu vodu.', '„Água” je ženskog roda, kao i voda: „uma água”.'],
      ],
      cards: ['Um café e uma água'],
    }),
    say('beach', 'kat', 'A praia é linda. O mar é lindo.', 'Plaža je prekrasna. More je prekrasno.'),
    say('city', 'julian', 'Isso! E essa cidade é linda.', 'Tako je! I ovaj grad je prekrasan.'),
    note('dade', 'Riječi na „-dade” i „-agem” uvijek su ženske: a cidade, a viagem. Na „-o” su gotovo uvijek muške.'),
    ask('day', {
      speaker: 'julian',
      said: ['E o dia?', 'A dan?'],
      prompt: 'Vani je sunčano. Kako Kat kaže da je dan lijep?',
      answerIn: 'target',
      options: [
        ['O dia tá bonito.', 'Dan je lijep.'],
        ['A dia tá bonita.', 'Dan je lijep.', '„Dia” završava na „-a”, ali je muškog roda: „o dia”.'],
        ['O dia tá bonita.', 'Dan je lijep.', 'Pridjev prati riječ: „o dia” traži „bonito”.'],
      ],
      cards: ['O dia tá bonito'],
    }),
    say('problem', 'julian', 'O problema é esse: “dia” engana!', 'U tome je problem: „dia” vara!'),
    note('problema', 'Dobra vijest: „problema”, „sistema” i „programa” muškog su roda kao i u hrvatskom.'),
    tell('suitcases', 'Kat se danas seli u drugi smještaj pa je kofer ostavila kraj vrata. Sad ih ondje stoje tri.'),
    ask('suitcase', {
      speaker: 'julian',
      said: ['Qual é a sua mala?', 'Koji je tvoj kofer?'],
      prompt: 'Katin je kofer crn. Što kaže?',
      answerIn: 'target',
      options: [
        ['Meu mala é preto.', 'Moj kofer je crn.', 'Kofer je muški, ali „mala” je ženskog roda: „minha mala é preta”.'],
        ['Minha mala é preto.', 'Moj kofer je crn.', 'Skoro! I boja prati riječ: „preta”.'],
        ['Minha mala é preta.', 'Moj kofer je crn.'],
      ],
      cards: ['Minha mala é preta'],
    }),
    say('two-waters', 'kat', 'Duas águas, por favor! Pensar dá sede.', 'Dvije vode, molim! Od razmišljanja se ožedni.'),
  ],
}
