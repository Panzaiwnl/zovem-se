import celebration from '../../../assets/scenes/zagreb-comemoracao.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const football: Episode = {
  id: 'croatia-futebol',
  number: 10,
  title: { 'pt-BR': 'Os Vatreni no telão' },
  place: 'Trg bana Jelačića',
  ending: { image: celebration },
  situation: 'futebol',
  vocabulary: {
    'pt-hr': [
      'Za koga navijaš?',
      'Navijam za Hajduk',
      'Torcida',
      'Ajmo, naši!',
      'Kakva utakmica!',
      'Koliko je?',
      'Sudac je slijep',
      'Izgubili smo',
      'Vatreni',
      'Kockasti',
    ],
  },
  steps: [
    tell(
      'screen',
      'Noite de jogo da seleção. A praça central está lotada, com um telão e um mar de camisas quadriculadas, vermelhas e brancas.',
    ),
    say('vatreni', 'kat', 'Večeras igraju Vatreni!', 'Hoje à noite jogam os Vatreni!'),
    note('vatreni-note', '“Vatreni”, os de fogo, é o apelido da seleção. Por causa do xadrez da camisa, também se diz “kockasti”, os quadriculados.'),
    say('kockasti', 'julian', 'Kockasti! Kao moja majica.', 'Os quadriculados! Igual à minha camiseta.'),
    ask('club', {
      speaker: 'kat',
      said: ['A u Hrvatskoj… za koga navijaš?', 'E aqui na Croácia… tu torce pra quem?'],
      prompt: 'Julian quer provocar a Kat, que é de Zagreb. O que ele responde?',
      answerIn: 'target',
      options: [
        ['Navijam za Brazil!', 'Torço pro Brasil!', 'Até é verdade, mas a Kat perguntou do clube daqui. E a provocação é o Hajduk.'],
        ['Navijam za Hajduk!', 'Torço pro Hajduk!'],
        ['Kakva utakmica!', 'Que jogão!', 'Isso comenta o jogo, não diz o time.'],
      ],
      cards: ['Za koga navijaš?', 'Navijam za Hajduk'],
    }),
    say('dinamo', 'kat', 'Hajduk?! Ja sam za Dinamo!', 'Hajduk?! Eu sou Dinamo!'),
    note(
      'rivals',
      'Dinamo é de Zagreb; Hajduk, de Split. Entre amigos, dá para provocar. Com desconhecidos, melhor não.',
    ),
    note('torcida-note', 'A organizada do Hajduk se chama “Torcida”, em português mesmo, por causa dos brasileiros na Copa de 1950.'),
    say('torcida', 'julian', 'Torcida? To je portugalski!', 'Torcida? Isso é português!'),
    tell('kickoff', 'O jogo começa. A praça inteira canta junto.'),
    say('nasi', 'kat', 'Ajmo, naši!', 'Bora, time!'),
    tell('foul', 'Um atacante croata cai na área. O juiz manda seguir.'),
    say('sudac', 'julian', 'Sudac je slijep!', 'Tá cego, juiz?'),
    ask('sudac-q', {
      speaker: 'julian',
      said: ['Sudac je slijep!', 'Tá cego, juiz?'],
      prompt: 'O que Julian gritou?',
      answerIn: 'base',
      options: [
        ['Sudac je super.', 'Que o juiz é ótimo.', 'É o contrário: “slijep” é cego. É a reclamação universal.'],
        ['Utakmica je gotova.', 'Que o jogo acabou.', 'Ainda não acabou. Ele reclamou do juiz, o “sudac”.'],
        ['Sudac je slijep.', 'Que o juiz é cego.'],
      ],
      cards: ['Sudac je slijep'],
    }),
    tell('water', 'Julian vai comprar água e perde um lance. Na volta, todo mundo está gritando.'),
    ask('score', {
      speaker: 'julian',
      said: ['Koliko je?', 'Tá quanto?'],
      prompt: 'O que Julian está perguntando?',
      answerIn: 'base',
      options: [
        ['Koliko je?', 'Quanto está o jogo.'],
        ['Koliko košta voda?', 'Quanto custa a água.', '“Koliko je?” também serve para preço, mas aqui, no meio do jogo, é o placar.'],
        ['Koliko još minuta?', 'Quantos minutos faltam.', 'Ele quer saber o placar: “koliko je?”, tá quanto?'],
      ],
      cards: ['Koliko je?'],
    }),
    say('one-one', 'kat', 'Jedan-jedan!', 'Um a um!'),
    say('last-time', 'kat', 'Zadnji put? Izgubili smo. Ali danas, ne!', 'Da última vez? A gente perdeu. Mas hoje, não!'),
    tell('goal', 'No último minuto, gol da Croácia. A praça explode.'),
    say('kakva', 'kat', 'Kakva utakmica!', 'Que jogão!'),
    say('cheers', 'julian', 'Živjeli! Za Vatrene!', 'Saúde! Aos Vatreni!'),
  ],
}
