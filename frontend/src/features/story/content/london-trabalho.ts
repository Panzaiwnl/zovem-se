import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const archiesWork: Episode = {
  id: 'london-trabalho',
  number: 17,
  title: { 'pt-BR': 'What do you do?' },
  place: 'Cecil Court',
  situation: 'trabalho',
  vocabulary: {
    'pt-en': [
      'Pleased to meet you.',
      'What do you do?',
      'I work from home.',
      "I've got a meeting.",
      'Can we catch up later?',
      "I'll drop you an email.",
      "I'm a student.",
      'What time do you finish work?',
    ],
  },
  steps: [
    tell(
      'secret',
      'Depois de tantas semanas, Julian percebe que não sabe uma coisa básica sobre o amigo. No café, ele finalmente pergunta.',
    ),
    say('what-do-you-do', 'julian', 'Archie, what do you do?', 'Archie, você trabalha com quê?'),
    note('what-do-note', '“What do you do?” pergunta a profissão, não o que a pessoa está fazendo agora.'),
    ask('meaning', {
      speaker: 'julian',
      said: ['What do you do?', 'Você trabalha com quê?'],
      prompt: 'O que o Julian quer saber?',
      answerIn: 'base',
      options: [
        ['What do you do?', 'Qual é a profissão do Archie.'],
        ['What are you doing?', 'O que o Archie está fazendo agora.', 'Isso seria “What are you doing?”. Ele quer saber a profissão.'],
        ['What do you want?', 'O que o Archie quer.', 'Isso seria “What do you want?”.'],
      ],
      cards: ['What do you do?'],
    }),
    say('come-and-see', 'archie', 'Come and see. It is easier to show you.', 'Vem ver. É mais fácil mostrar.'),
    tell(
      'shop',
      'Cecil Court, uma travessa estreita perto de Leicester Square, cheia de livrarias antigas. Archie abre a porta de uma loja de vitrine verde: “Pemberton & Sons, mapas e gravuras, desde 1887”. Um sininho toca.',
    ),
    tell(
      'maps',
      'Lá dentro, mapas por todo lado: em gavetas, em molduras, enrolados em tubos. Archie trabalha aqui há oito anos. Ele restaura mapas antigos, com pincéis finíssimos e muita paciência.',
    ),
    tell('boss', 'Lá do fundo vem o senhor Pemberton, de uns oitenta anos, colete de tweed e óculos na ponta do nariz.'),
    ask('pleased', {
      speaker: 'archie',
      said: ['Mr Pemberton, this is my friend Julian, from Brazil.', 'Senhor Pemberton, este é meu amigo Julian, do Brasil.'],
      prompt: 'O que o Julian diz ao senhor Pemberton?',
      answerIn: 'target',
      options: [
        ['Pleased to meet you.', 'Muito prazer.'],
        ['Alright, mate?', 'E aí, cara?', 'Informal demais para o chefe do Archie, de oitenta anos.'],
        ['Leave me alone!', 'Me deixa em paz!', 'Isso é “me deixa em paz”. Nada a ver.'],
      ],
      cards: ['Pleased to meet you.'],
    }),
    note('pleased-note', '“Pleased to meet you” é o “muito prazer” mais formal. Combina com chefes, avós e senhores de colete.'),
    say('and-you', 'archie', 'Mr Pemberton wants to know what you do, Julian.', 'O senhor Pemberton quer saber com o que você trabalha, Julian.'),
    say(
      'student',
      'julian',
      "I'm a student. Of English, mostly. And of Archie.",
      'Sou estudante. De inglês, principalmente. E do Archie.',
    ),
    tell('laughs', 'O senhor Pemberton ri e diz que o Archie é o melhor professor que ele conhece. Archie fica vermelho.'),
    say(
      'from-home',
      'archie',
      'Twice a week I work from home. My flat is so full of maps that Nan calls it a museum.',
      'Duas vezes por semana eu trabalho de casa. Meu apartamento tem tanto mapa que a vovó chama de museu.',
    ),
    tell('phone-rings', 'O telefone da loja toca. É um colecionador, que quer ver um mapa hoje à tarde.'),
    say('meeting', 'archie', "I'm terribly sorry, Julian. I've got a meeting.", 'Mil desculpas, Julian. Tenho uma reunião.'),
    say('catch-up', 'archie', 'Can we catch up later?', 'A gente se fala depois?'),
    ask('finish', {
      speaker: 'julian',
      said: ['Sure. But…', 'Claro. Mas…'],
      prompt: 'Julian quer encontrar o Archie depois do trabalho. O que ele pergunta?',
      answerIn: 'target',
      options: [
        ['What time do you finish work?', 'Que horas você sai do trabalho?'],
        ["What time's check-out?", 'Que horas é o check-out?', 'Isso é no hotel.'],
        ['How much is a ticket?', 'Quanto é a passagem?', 'Isso é preço de passagem.'],
      ],
      cards: ['What time do you finish work?'],
    }),
    say(
      'email',
      'archie',
      "Half five. I'll drop you an email with the details.",
      'Às cinco e meia. Te mando um e-mail com os detalhes.',
    ),
    ask('just-text', {
      speaker: 'archie',
      said: ["I'll drop you an email.", 'Te mando um e-mail.'],
      prompt: 'O que o Julian responde, sabendo como o Archie escreve?',
      answerIn: 'target',
      options: [
        ["Just text me, Archie. And don't sign it \"Kind regards\".", 'Me manda mensagem, Archie. E não assina “atenciosamente”.'],
        ["I've got a booking.", 'Tenho uma reserva.', 'Isso é para hotel ou restaurante.'],
        ['Pleased to meet you.', 'Muito prazer.', 'Os dois já se conhecem faz tempo.'],
      ],
      cards: ["I'll drop you an email."],
    }),
    tell(
      'old-map',
      'Antes de sair, o senhor Pemberton abre uma gaveta e mostra ao Julian um mapa das ferrovias da Grã-Bretanha, de 1890. Uma linha vermelha sobe de Londres até a Escócia.',
    ),
    say(
      'edinburgh',
      'archie',
      "King's Cross to Edinburgh. My grandad took that train every summer.",
      'De King’s Cross a Edimburgo. Meu avô pegava esse trem todo verão.',
    ),
    say('idea', 'julian', 'Archie… I think I have an idea.', 'Archie… acho que eu tive uma ideia.'),
  ],
}
