import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const emergency: Episode = {
  id: 'croatia-emergencia',
  number: 16,
  title: { 'pt-BR': 'Um dia difícil' },
  situation: 'emergencia',
  vocabulary: {
    'pt-hr': [
      'Upomoć!',
      'Zovite policiju!',
      'Zovite hitnu!',
      'Izgubio sam putovnicu.',
      'Ukrali su mi mobitel.',
      'Gdje je bolnica?',
      'Hitno je!',
      'Ostavi me na miru!',
    ],
  },
  steps: [
    tell('tram', 'Num bonde lotado, na hora do rush, Julian sente um empurrão. Ao descer, o bolso está vazio: o celular sumiu.'),
    say('stolen', 'julian', 'Kat… ukrali su mi mobitel.', 'Kat… roubaram meu celular.'),
    say('police', 'kat', 'Idemo na policiju. Odmah.', 'Vamos à polícia. Agora.'),
    note('112', 'Na Croácia, o número de emergência para tudo, polícia, ambulância e bombeiros, é o 112. Também atendem em inglês.'),
    tell('station', 'Na delegacia, Julian procura os documentos na mochila para registrar a ocorrência. O passaporte também não está lá.'),
    ask('passport', {
      speaker: 'kat',
      said: ['Imaš putovnicu?', 'Você está com o passaporte?'],
      prompt: 'O passaporte também sumiu. O que Julian diz ao policial?',
      answerIn: 'target',
      options: [
        ['Izgubio sam se.', 'Me perdi.', 'Isso é “me perdi”. Ele perdeu o passaporte, a “putovnica”.'],
        ['Izgubio sam putovnicu.', 'Perdi meu passaporte.'],
        ['Ukrali su mi mobitel.', 'Roubaram meu celular.', 'Isso ele já contou. Agora é o passaporte.'],
      ],
      cards: ['Izgubio sam putovnicu.'],
    }),
    note('passport-note', 'Sem passaporte, o próximo passo é a embaixada do Brasil, levando o registro feito na polícia.'),
    tell('cyclist', 'Na saída da delegacia, um ciclista cai bem na frente deles e não consegue levantar. Kat corre para ajudar.'),
    say('ambulance', 'kat', 'Zovite hitnu!', 'Chamem uma ambulância!'),
    ask('hitna', {
      speaker: 'kat',
      said: ['Zovite hitnu!', 'Chamem uma ambulância!'],
      prompt: 'O que a Kat está pedindo às pessoas?',
      answerIn: 'base',
      options: [
        ['Zovite policiju!', 'Que chamem a polícia.', 'Polícia é “policiju”. “Hitna” é a ambulância, o socorro médico.'],
        ['Polako!', 'Que tenham calma.', 'Ela pediu socorro médico: “hitna” é a ambulância.'],
        ['Zovite hitnu!', 'Que chamem uma ambulância.'],
      ],
      cards: ['Zovite hitnu!'],
    }),
    say('call', 'julian', 'Halo? Hitno je! Biciklist je pao.', 'Alô? É urgente! Um ciclista caiu.'),
    note('hitno', '“Hitno je!”, é urgente, faz as pessoas reagirem rápido. “Hitna” é a ambulância e também o pronto-socorro.'),
    tell('arrived', 'A ambulância chega rápido. O ciclista está acordado e fala com os socorristas.'),
    say('hospital', 'julian', 'Gdje je bolnica? Idemo s njim?', 'Onde fica o hospital? A gente vai com ele?'),
    say('no-need', 'kat', 'Ne treba, oni znaju što rade.', 'Não precisa, eles sabem o que estão fazendo.'),
    tell('walk', 'No caminho de volta, ainda nervosa, Kat ensina o que dizer se acontecer de novo.'),
    say(
      'learn',
      'kat',
      'Zapamti: ako je opasno, „Upomoć!“ i „Zovite policiju!“',
      'Guarde isto: se for perigoso, “Socorro!” e “Chamem a polícia!”',
    ),
    note('upomoc', '“Upomoć!” é para perigo de verdade, gritado alto, para quem estiver perto ouvir.'),
    ask('leave-me', {
      speaker: 'kat',
      said: ['A ako te netko ne pušta na miru?', 'E se alguém não te deixa em paz?'],
      prompt: 'Um homem insiste em segui-lo pedindo dinheiro. O que Julian diz, firme?',
      answerIn: 'target',
      options: [
        ['Ostavi me na miru!', 'Me deixa em paz!'],
        ['Nema frke!', 'Sem estresse!', 'Isso é “tranquilo”, e ele não quer conversa. Diga firme: “ostavi me na miru”.'],
        ['Ja častim!', 'É por minha conta!', 'Isso é oferecer! Para afastar alguém, “ostavi me na miru”.'],
      ],
      cards: ['Ostavi me na miru!'],
    }),
    note('firm', 'Diga “ostavi me na miru” alto e claro, e siga para um lugar com gente. Se a pessoa continuar, ligue para o 112.'),
    tell(
      'found',
      'À noite, a polícia liga: alguém devolveu o passaporte. O celular não voltou, mas Julian respira aliviado.',
    ),
    say('thanks', 'julian', 'Hvala ti. Bez tebe… ne znam.', 'Obrigado. Sem você… não sei.'),
  ],
}
