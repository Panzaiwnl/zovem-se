import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const newHostel: Episode = {
  id: 'london-hospedagem',
  number: 15,
  title: { 'pt-BR': 'O hostel novo' },
  place: "King's Cross",
  situation: 'hospedagem',
  vocabulary: {
    'pt-en': [
      "I've got a booking.",
      "What's the wifi password?",
      "What time's breakfast?",
      "What time's check-out?",
      "The shower's not working.",
      'Can I leave my bags here?',
      'Could I have another towel?',
      'For two nights.',
    ],
  },
  steps: [
    tell(
      'snoring',
      'O tornozelo melhorou, mas o Julian não dorme há três noites: o novo colega de beliche ronca como um trem. Ele achou um hostel mais tranquilo perto de King’s Cross e vai se mudar hoje.',
    ),
    say('check-out', 'julian', "Morning! What time's check-out?", 'Bom dia! Que horas é o check-out?'),
    tell('eleven', 'O recepcionista aponta o relógio: onze horas. São dez e cinquenta e oito. Julian sobe a escada voando.'),
    tell(
      'porter',
      'Na porta, o Archie já espera. Ele insiste em levar a mala do Julian, com a postura de um carregador de hotel antigo.',
    ),
    say('heavy', 'archie', 'What on earth have you got in here? Bricks?', 'O que é que você tem aqui dentro? Tijolos?'),
    say('souvenirs', 'julian', 'Souvenirs. And the T-shirt from Camden.', 'Lembrancinhas. E a camiseta de Camden.'),
    tell('arrival', 'No hostel novo, a recepcionista sorri e pergunta em que pode ajudar.'),
    ask('booking', {
      speaker: 'julian',
      said: ['Hello! Erm…', 'Olá! Hã…'],
      prompt: 'Julian fez a reserva pela internet. O que ele diz?',
      answerIn: 'target',
      options: [
        ["I've got a booking.", 'Tenho uma reserva.'],
        ["I've got a meeting.", 'Tenho uma reunião.', '“Meeting” é reunião. Reserva é “booking”.'],
        ["I've got a headache.", 'Estou com dor de cabeça.', 'Isso é dor de cabeça. Ele quer fazer o check-in.'],
      ],
      cards: ["I've got a booking."],
    }),
    note('booking-note', 'Reserva de hotel ou restaurante, em inglês britânico, é “booking”.'),
    say('nights', 'julian', 'For two nights. And then, if I like it, for two more.', 'Para duas noites. E depois, se eu gostar, mais duas.'),
    tell('not-ready', 'O quarto só fica pronto às duas da tarde. Ainda é meio-dia.'),
    ask('leave-bags', {
      speaker: 'archie',
      said: ['My arms would like a rest.', 'Meus braços gostariam de um descanso.'],
      prompt: 'O que o Julian pergunta à recepcionista?',
      answerIn: 'target',
      options: [
        ['Can I leave my bags here?', 'Posso deixar as malas aqui?'],
        ['Can I try it on?', 'Posso provar?', 'Isso é para roupa.'],
        ['Can I pay by card?', 'Posso pagar com cartão?', 'Ele já pagou. Quer deixar as malas.'],
      ],
      cards: ['Can I leave my bags here?'],
    }),
    say('wifi', 'julian', "What's the wifi password?", 'Qual é a senha do Wi-Fi?'),
    tell('password', 'A senha está num papel colado no balcão: “CupOfTea99”.'),
    say('approve', 'archie', 'Now that is a password I can respect.', 'Essa sim é uma senha que eu respeito.'),
    say('breakfast', 'julian', "And what time's breakfast?", 'E que horas é o café da manhã?'),
    tell('breakfast-time', 'Das sete às nove e meia. Torrada, feijão e chá à vontade. Julian já está feliz.'),
    tell(
      'shower',
      'Às duas, o quarto fica pronto. Julian entra no banho e sai trinta segundos depois, enrolado na toalha, tremendo. Do chuveiro só sai um fiozinho de água gelada.',
    ),
    say(
      'complaint',
      'archie',
      "Leave it to me. \"I'm terribly sorry to bother you, but I'm afraid the shower's not working.\"",
      'Deixa comigo. “Mil desculpas pelo incômodo, mas receio que o chuveiro não esteja funcionando.”',
    ),
    note(
      'complaint-note',
      'Reclamação à britânica: pedir desculpas antes, dizer “I’m afraid” e nunca levantar a voz. Funciona melhor do que parece.',
    ),
    ask('what-shower', {
      speaker: 'archie',
      said: ["I'm afraid the shower's not working.", 'Receio que o chuveiro não esteja funcionando.'],
      prompt: 'O que o Archie disse à recepcionista?',
      answerIn: 'base',
      options: [
        ["The shower's not working.", 'Que o chuveiro não está funcionando.'],
        ["The shower's lovely.", 'Que o chuveiro é ótimo.', 'Pelo jeito do Julian tremendo, não é.'],
        ["The wifi's not working.", 'Que o Wi-Fi não está funcionando.', 'O Wi-Fi está ótimo. O problema é o chuveiro.'],
      ],
      cards: ["The shower's not working."],
    }),
    tell(
      'fixed',
      'Em dez minutos, um técnico conserta tudo e a recepcionista pede desculpas três vezes. O Archie pede desculpas quatro. Ninguém ganha.',
    ),
    say(
      'towel',
      'julian',
      "Sorry, could I have another towel? This one's soaked.",
      'Desculpa, pode me dar outra toalha? Essa tá encharcada.',
    ),
    say('sorry-learned', 'archie', 'Did you hear that? You said sorry first. You are becoming British.', 'Ouviu isso? Você pediu desculpas primeiro. Está virando britânico.'),
    tell('view', 'Da janela do quarto novo dá para ver a estação de King’s Cross, toda iluminada. Julian fica olhando os trens saírem para o norte.'),
    say('trains', 'julian', 'Where do all those trains go?', 'Para onde vão todos esses trens?'),
    say('north', 'archie', 'North. To places where even I need subtitles.', 'Para o norte. Para lugares onde até eu preciso de legenda.'),
  ],
}
