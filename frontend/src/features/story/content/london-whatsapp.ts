import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const texting: Episode = {
  id: 'london-whatsapp',
  number: 7,
  title: { 'pt-BR': 'Kind regards, Archie' },
  situation: 'whatsapp',
  vocabulary: {
    'pt-en': ['lol', 'x', 'omw', 'brb', 'cba', 'wyd', 'idk', 'tbh', 'ngl', 'rn', 'u ok?', 'gr8'],
  },
  steps: [
    tell(
      'sunday',
      'Domingo de manhã, dia do assado na casa da avó do Archie. Julian ainda está na cama do hostel quando o celular apita. É o Archie, no WhatsApp.',
    ),
    say(
      'regards',
      'archie',
      "Good morning, Julian. I do hope you slept well. My nan expects us at one o'clock. Kind regards, Archie.",
      'Bom dia, Julian. Espero que tenha dormido bem. Minha avó nos espera à uma hora. Atenciosamente, Archie.',
    ),
    note(
      'regards-note',
      'Archie escreve no WhatsApp como quem manda uma carta: “Good morning”, “Kind regards” e ponto final em tudo. Até os ingleses mais educados acham demais.',
    ),
    say(
      'lol',
      'julian',
      'lol you text like my bank. idk where your nan lives tbh',
      'kkkk você escreve igual ao meu banco. na moral, sei lá onde sua avó mora',
    ),
    say(
      'code',
      'archie',
      'I beg your pardon? "lol", "idk", "tbh"… Is this some sort of code?',
      'Como é? “lol”, “idk”, “tbh”… Isso é algum tipo de código?',
    ),
    note(
      'lol-note',
      'Hoje quem ensina é o Julian. “lol” é o “kkkk” do inglês (“laughing out loud”). “idk” é “I don’t know”, sei lá. E “tbh” é “to be honest”, na moral.',
    ),
    ask('what-idk', {
      speaker: 'julian',
      said: ['idk where your nan lives', 'sei lá onde sua avó mora'],
      prompt: 'O que quer dizer “idk”?',
      answerIn: 'base',
      options: [
        ['idk', 'Sei lá.'],
        ["I don't care", 'Tanto faz.', 'Isso seria “idc”. “idk” é “I don’t know”: sei lá.'],
        ['I did it', 'Eu consegui.', 'Não: “idk” é “I don’t know”, sei lá.'],
      ],
      cards: ['idk'],
    }),
    say(
      'address',
      'archie',
      'How extraordinary. I shall send you the address. And what are you doing at present?',
      'Que extraordinário. Vou te mandar o endereço. E o que você está fazendo no momento?',
    ),
    say('wyd', 'julian', 'Archie, nobody writes "at present". Just write "wyd"', 'Archie, ninguém escreve “no momento”. É só escrever “wyd”'),
    note('wyd-note', '“wyd” é “what you doing?”, “fazendo o quê?”. E “rn” é “right now”, agora.'),
    ask('which-wyd', {
      speaker: 'archie',
      said: ['What are you doing at present?', 'O que você está fazendo no momento?'],
      prompt: 'Archie quer perguntar a mesma coisa do jeito curto. O que ele escreve?',
      answerIn: 'target',
      options: [
        ['brb?', 'Já volta?', '“brb” é “be right back”, já volto. Ele quer saber o que o Julian está fazendo.'],
        ['wyd?', 'Fazendo o quê?'],
        ['omw?', 'Tá vindo?', '“omw” é “on my way”, tô indo. Ele quer saber o que o Julian está fazendo.'],
      ],
      cards: ['wyd'],
    }),
    say('archie-wyd', 'archie', 'wyd?', 'fazendo o quê?'),
    say('cba', 'julian', 'still in bed rn. cba to get up lol', 'ainda na cama agora. que preguiça de levantar kkkk'),
    say(
      'nan-approve',
      'archie',
      'I am not familiar with "cba", Julian, but I suspect my nan would not approve.',
      'Não conheço esse “cba”, Julian, mas desconfio que minha avó não aprovaria.',
    ),
    note(
      'cba-note',
      '“cba” é “can’t be arsed”: que preguiça, não tô a fim. É informal e meio grosseiro. Melhor não usar com a avó de ninguém.',
    ),
    ask('what-cba', {
      speaker: 'julian',
      said: ['cba to get up', 'que preguiça de levantar'],
      prompt: 'Como o Julian está?',
      answerIn: 'base',
      options: [
        ['ill', 'Doente.', 'Ele não disse que está doente. “cba” é preguiça.'],
        ['late', 'Atrasado.', 'Ainda não: “cba” é “can’t be arsed”, preguiça.'],
        ['cba', 'Com preguiça.'],
      ],
      cards: ['cba'],
    }),
    tell('jump', 'Dez minutos depois, Julian pula da cama.'),
    say('brb', 'julian', 'ok ok brb, shower', 'tá bom, tá bom, já volto, banho'),
    say('omw', 'julian', 'omw!!', 'tô indo!!'),
    say(
      'ngl',
      'julian',
      "ngl I'm a bit nervous about meeting your nan",
      'papo reto, tô meio nervoso de conhecer sua avó',
    ),
    say('u-ok', 'archie', 'u ok? (Is that correct?) She is very kind. Mostly.', 'tudo bem? (Escrevi certo?) Ela é muito gentil. Quase sempre.'),
    say('gr8', 'julian', "gr8!! you're learning fast lol", 'show!! você aprende rápido kkkk'),
    say('kiss', 'archie', 'Splendid. See you at one. x', 'Esplêndido. Até a uma. bj'),
    say('wait', 'julian', 'wait… an x? a kiss??', 'pera… um x? um beijo??'),
    say(
      'everyone',
      'archie',
      'Everyone signs off with an x, Julian. Even my nan. Especially my nan.',
      'Todo mundo termina com um x, Julian. Até minha avó. Principalmente minha avó.',
    ),
    note('x-note', 'Na Inglaterra, o “x” no fim da mensagem é um beijinho, e ninguém estranha: amigos, colegas de trabalho e até a avó do Archie mandam.'),
    ask('what-x', {
      speaker: 'archie',
      said: ['See you at one. x', 'Até a uma. bj'],
      prompt: 'O que é o “x” no fim da mensagem do Archie?',
      answerIn: 'base',
      options: [
        ['a typo', 'Um erro de digitação.', 'Não foi erro: os britânicos fecham as mensagens com “x”.'],
        ['x', 'Um beijinho, normal até entre amigos.'],
        ['a vote', 'Um voto, como numa cédula.', 'Nada disso: é o beijinho que os britânicos mandam até para colegas.'],
      ],
      cards: ['x'],
    }),
    tell(
      'early',
      'Julian se veste correndo e, pela primeira vez em Londres, chega adiantado. Archie já está no portão, de gravata, com flores para a avó.',
    ),
  ],
}
