import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const messages: Episode = {
  id: 'buenos-aires-whatsapp',
  number: 7,
  title: { 'pt-BR': 'O ingresso chegou' },
  situation: 'whatsapp',
  vocabulary: {
    'pt-es': ['q onda?', 'tmb', 'xq', 'jaja', 'finde', 'Dale', '¿En qué andás?', 'Estoy llegando', 'Avisame', 'Pasame la ubicación', 'Me clavó el visto', 'Colgué'],
  },
  steps: [
    tell(
      'phone',
      'Quarta-feira, de noite. Julian está no hostel quando o celular apita. É o Facundo, no WhatsApp.',
    ),
    say('onda', 'facundo', 'q onda? en qué andás?', 'e aí? fazendo o quê?'),
    note(
      'onda-note',
      'No WhatsApp, os argentinos cortam tudo: “q onda?” é “¿qué onda?”, “tmb” é “también”, “xq” é “por qué” ou “porque”.',
    ),
    say('nada', 'julian', 'nada, acá en el hostel. vos?', 'nada, aqui no hostel. e você?'),
    say('news', 'facundo', 'tengo dos entradas para Boca este finde!!', 'tenho dois ingressos para o Boca nesse fim de semana!!'),
    ask('what-finde', {
      speaker: 'facundo',
      said: ['tengo dos entradas para Boca este finde!!', 'tenho dois ingressos para o Boca nesse fim de semana!!'],
      prompt: 'Quando é o jogo?',
      answerIn: 'base',
      options: [
        ['esta noche', 'Hoje à noite.', '“Finde” é o fim de semana.'],
        ['este finde', 'No fim de semana.'],
        ['al final del mes', 'No fim do mês.', '“Finde” é “fin de semana”, não fim do mês.'],
      ],
      cards: ['finde'],
    }),
    say('jaja', 'julian', 'jajaja posta?? xq tenés dos?', 'hahaha sério?? por que você tem dois?'),
    note('jaja-note', 'Em espanhol a risada é “jaja”, porque o “j” soa como o nosso “rr”. “kkkk” um argentino não entende.'),
    say('why', 'facundo', 'mi primo no puede ir. vos tmb sos hincha ahora, no?', 'meu primo não pode ir. você também é torcedor agora, né?'),
    ask('what-tmb', {
      speaker: 'facundo',
      said: ['vos tmb sos hincha ahora, no?', 'você também é torcedor agora, né?'],
      prompt: 'O que quer dizer “tmb”?',
      answerIn: 'base',
      options: [
        ['tmb', 'Também.'],
        ['tampoco', 'Também não.', 'Isso seria “tampoco”. “Tmb” é “también”.'],
        ['te mando', 'Te mando.', '“Tmb” é a abreviação de “también”.'],
      ],
      cards: ['tmb'],
    }),
    ask('accept', {
      speaker: 'facundo',
      said: ['¿Venís?', 'Você vem?'],
      prompt: 'Ajude o Julian a aceitar o convite do jeito mais portenho.',
      answerIn: 'target',
      options: [
        ['Colgué.', 'Me distraí.', '“Colgué” é “me distraí, esqueci”. Ele quer aceitar.'],
        ['¡Dale!', 'Bora!'],
        ['Me clavó el visto.', 'Ele me deixou no vácuo.', 'Isso é reclamar de quem não responde. Ele quer aceitar.'],
      ],
      cards: ['Dale'],
    }),
    say('dale', 'julian', 'dale!! gracias, hermano', 'bora!! valeu, irmão'),
    say('avisame', 'facundo', 'el domingo te paso a buscar. avisame cuando estés listo', 'no domingo eu passo pra te buscar. me avisa quando estiver pronto'),
    tell('sunday', 'Domingo de manhã, Julian manda a localização do hostel, mas o Facundo não responde por meia hora.'),
    say('ubicacion', 'julian', 'te pasé la ubicación, la viste?', 'te mandei a localização, você viu?'),
    say('visto', 'julian', 'Me clavó el visto…', 'Ele visualizou e não respondeu…'),
    note(
      'visto-note',
      '“Clavar el visto” é deixar no vácuo: ver a mensagem e não responder. É uma das ofensas mais graves da vida moderna argentina.',
    ),
    say('colgue', 'facundo', 'perdón, colgué! estoy llegando', 'desculpa, me distraí! tô chegando'),
    ask('what-llegando', {
      speaker: 'facundo',
      said: ['estoy llegando', 'tô chegando'],
      prompt: 'O que o Facundo diz no fim?',
      answerIn: 'base',
      options: [
        ['estoy llorando', 'Estou chorando.', '“Llorando” seria chorando. Ele está “llegando”: chegando.'],
        ['estoy llegando', 'Estou chegando.'],
        ['estoy saliendo', 'Estou saindo.', '“Saliendo” seria saindo de casa. “Llegando” é chegando.'],
      ],
      cards: ['Estoy llegando'],
    }),
    note(
      'llegando-note',
      '“Estoy llegando” é o “tô chegando” brasileiro: pode querer dizer que está na esquina ou que nem saiu de casa.',
    ),
    ask('pasame', {
      speaker: 'facundo',
      said: ['no te encuentro', 'não tô te achando'],
      prompt: 'Facundo se perdeu. Como ele pede a localização de novo?',
      answerIn: 'target',
      options: [
        ['Pasame la ubicación.', 'Me manda a localização.'],
        ['Avisame.', 'Me avisa.', '“Avisame” é “me avisa”. Ele quer a localização.'],
        ['q onda?', 'e aí?', 'Isso é um cumprimento. Ele quer a localização.'],
      ],
      cards: ['Pasame la ubicación'],
    }),
  ],
}
