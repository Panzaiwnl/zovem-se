import scene from '../../../assets/scenes/rio-gostar.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './rio-steps'

/** A draft: a native speaker still has to review the Croatian and the Portuguese. */
export const likingThings: Episode = {
  id: 'rio-gostar',
  number: 6,
  title: { hr: 'Sviđa mi se samba' },
  picture: { image: scene },
  place: 'Lapa',
  situation: 'gostar',
  vocabulary: {
    'hr-pt': [
      'Eu gosto de praia',
      'Você gosta de samba?',
      'Eu gosto de você',
      'Eu gosto do Rio',
      'Eu gostei da festa',
      'Preciso de ajuda',
      'Preciso ir',
      'Preciso do teu número',
    ],
  },
  steps: [
    tell('samba', 'Petak navečer u Lapi. Ispod starih lukova svira samba, a ulica pleše.'),
    ask('like-samba', {
      speaker: 'julian',
      said: ['Você gosta de samba?', 'Voliš li sambu?'],
      prompt: 'Kat je oduševljena. Što odgovara?',
      answerIn: 'target',
      options: [
        ['Samba me gosta!', 'Samba mi se sviđa!', 'To je hrvatska rečenica s portugalskim riječima. Ovdje „ja” volim: „eu gosto”.'],
        ['Gosto samba!', 'Volim sambu!', 'Nedostaje „de”. „Gostar” ga uvijek traži.'],
        ['Gosto de samba!', 'Volim sambu!'],
      ],
      cards: ['Você gosta de samba?'],
    }),
    note('gostar', 'U hrvatskom se nešto sviđa tebi. U portugalskom ti voliš nešto, i uvijek s „de”: „eu gosto de…”.'),
    say('everything', 'kat', 'Eu gosto de praia, eu gosto do Rio, eu gosto de tudo!', 'Volim plažu, volim Rio, volim sve!'),
    note('do', '„De” i „o” spajaju se u „do”, a „de” i „a” u „da”: „gosto do Rio”, „gostei da festa”.'),
    say('dance', 'julian', 'Preciso de ajuda… Eu não sei dançar!', 'Trebam pomoć… Ne znam plesati!'),
    say('carioca', 'kat', 'Um carioca que não samba? Não acredito!', 'Kariok koji ne pleše sambu? Ne vjerujem!'),
    tell('bia', 'Pjevačica Bia siđe s pozornice i pokaže im korake. Nakon tri pjesme ona i Kat već su prijateljice.'),
    say('number', 'kat', 'Bia, preciso do teu número!', 'Bia, trebam tvoj broj!'),
    ask('leaving', {
      speaker: 'julian',
      said: ['Já vai?', 'Već ideš?'],
      prompt: 'Dva su sata u noći i Kat mora ići. Što kaže?',
      answerIn: 'target',
      options: [
        ['Preciso ir.', 'Moram ići.'],
        ['Preciso de ir.', 'Moram ići.', 'U Brazilu je „de” samo ispred stvari i osoba. Ispred glagola ga nema.'],
        ['Preciso vou.', 'Moram ići.', 'Iza „preciso” ide infinitiv: „ir”.'],
      ],
      cards: ['Preciso ir'],
    }),
    tell('next-day', 'Sutradan Julian želi čuti dojmove.'),
    ask('party', {
      speaker: 'julian',
      said: ['E aí, o que achou de ontem?', 'I, kako ti je bilo sinoć?'],
      prompt: 'Zabava je „a festa”. Kako Kat kaže da joj se svidjela?',
      answerIn: 'target',
      options: [
        ['Eu gostei do festa!', 'Svidjela mi se zabava!', '„Festa” je ženskog roda: „de” i „a” daju „da”.'],
        ['Eu gostei da festa!', 'Svidjela mi se zabava!'],
        ['Eu gostei a festa!', 'Svidjela mi se zabava!', 'I u prošlosti „gostar” traži „de”: „da festa”.'],
      ],
      cards: ['Eu gostei da festa'],
    }),
    say('friends', 'kat', 'E a Bia escreveu: “Eu gosto de você, croata!”', 'A Bia je napisala: „Draga si mi, Hrvatice!”'),
    note('friendly', '„Eu gosto de você” može biti i „sviđaš mi se” i prijateljsko „drag si mi”. Razliku čuješ po tonu.'),
  ],
}
