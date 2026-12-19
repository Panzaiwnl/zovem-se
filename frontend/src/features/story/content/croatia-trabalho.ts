import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const atWork: Episode = {
  id: 'croatia-trabalho',
  number: 24,
  title: { 'pt-BR': 'Um dia no trabalho da Kat' },
  situation: 'trabalho',
  vocabulary: {
    'pt-hr': [
      'Drago mi je.',
      'Čime se baviš?',
      'Radim od kuće.',
      'Imam sastanak.',
      'Čujemo se kasnije?',
      'Poslat ću ti mail.',
      'Ja sam student.',
      'Kad završavaš s poslom?',
    ],
  },
  steps: [
    tell('coworking', 'Sem celular, Julian passa o dia no coworking da Kat, usando o notebook. É a chance de ver como ela fala no trabalho.'),
    say('when', 'julian', 'Kad završavaš s poslom?', 'Que horas você sai do trabalho?'),
    say('five', 'kat', 'U pet. Ali prvo imam sastanak.', 'Às cinco. Mas antes eu tenho uma reunião.'),
    tell('petra', 'Uma colega da Kat, a Petra, se aproxima para conhecer o brasileiro.'),
    say('intro', 'kat', 'Petra, ovo je Julian, moj prijatelj iz Brazila.', 'Petra, esse é o Julian, meu amigo do Brasil.'),
    ask('pleased', {
      speaker: 'kat',
      said: ['Julian, ovo je Petra.', 'Julian, essa é a Petra.'],
      prompt: 'Como Julian cumprimenta a Petra?',
      answerIn: 'target',
      options: [
        ['Laku noć.', 'Boa noite.', 'Isso é para a hora de dormir. Ao conhecer alguém, “drago mi je”.'],
        ['Drago mi je.', 'Muito prazer.'],
        ['Ajde, vidimo se!', 'Valeu, a gente se vê!', 'Isso é despedida, e eles acabaram de se conhecer.'],
      ],
      cards: ['Drago mi je.'],
    }),
    note('ti-at-work', 'No escritório, entre colegas da mesma idade, o croata passa rápido para o “ti”. Com o chefe ou com clientes, comece com “Vi”.'),
    say('relay', 'kat', 'Petra pita: čime se baviš?', 'A Petra está perguntando: você trabalha com quê?'),
    ask('student', {
      speaker: 'kat',
      said: ['Čime se baviš?', 'Você trabalha com quê?'],
      prompt: 'Julian estuda na faculdade. O que ele responde?',
      answerIn: 'target',
      options: [
        ['Imam sastanak.', 'Tenho uma reunião.', 'Isso é compromisso, não profissão. Ele estuda: “ja sam student”.'],
        ['Ja sam iz Brazila.', 'Eu sou do Brasil.', 'Isso diz de onde ele é. A pergunta é com o que ele se ocupa.'],
        ['Ja sam student.', 'Sou estudante.'],
      ],
      cards: ['Čime se baviš?', 'Ja sam student.'],
    }),
    note('cime', '“Čime se baviš?” é, ao pé da letra, “com o que você se ocupa?”. É o jeito educado de perguntar a profissão de alguém.'),
    say('every-day', 'julian', 'A ti, Kat? Radiš ovdje svaki dan?', 'E você, Kat? Trabalha aqui todo dia?'),
    say('home', 'kat', 'Ne, ponedjeljkom radim od kuće.', 'Não, às segundas eu trabalho de casa.'),
    tell('meeting', 'A reunião vai começar. Antes de entrar na sala, Kat combina o resto do dia com o Julian.'),
    say('later', 'kat', 'Čujemo se kasnije?', 'A gente se fala depois?'),
    ask('later-q', {
      speaker: 'kat',
      said: ['Čujemo se kasnije?', 'A gente se fala depois?'],
      prompt: 'O que a Kat propôs?',
      answerIn: 'base',
      options: [
        ['Čujemo se kasnije.', 'Conversar depois.'],
        ['Slušamo glazbu kasnije.', 'Ouvir música depois.', '“Čuti” é ouvir, mas “čujemo se” é “a gente se fala”.'],
        ['Ručamo kasnije.', 'Almoçar depois.', 'Ela não falou de comida. “Čujemo se” é “a gente se fala”.'],
      ],
      cards: ['Čujemo se kasnije?'],
    }),
    say('mail', 'julian', 'Može. Nemam mobitel, pa… poslat ću ti mail.', 'Fechou. Tô sem celular, então… te mando um e-mail.'),
    say('lp', 'kat', 'Ha! I potpiši se s „lp“.', 'Haha! E não esquece de assinar com “lp”.'),
  ],
}
