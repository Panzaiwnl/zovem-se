import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const atTheHotel: Episode = {
  id: 'croatia-hospedagem',
  number: 21,
  title: { 'pt-BR': 'Um quarto perto da estação' },
  situation: 'hospedagem',
  vocabulary: {
    'pt-hr': [
      'Imam rezervaciju.',
      'Koja je lozinka za wifi?',
      'Kada je doručak?',
      'Do kada se treba odjaviti?',
      'Tuš ne radi.',
      'Mogu li ostaviti kofer ovdje?',
      'Možete li mi dati još jedan ručnik?',
      'Za dvije noći.',
    ],
  },
  steps: [
    tell(
      'move',
      'Para os últimos dias, Julian troca o albergue por um hotelzinho perto da estação. Kat vai junto.',
    ),
    say('reservation', 'julian', 'Dobar dan! Imam rezervaciju.', 'Boa tarde! Tenho uma reserva.'),
    say('relay', 'kat', 'Pita koliko noći.', 'Ela está perguntando quantas noites.'),
    ask('nights', {
      speaker: 'kat',
      said: ['Koliko noći?', 'Quantas noites?'],
      prompt: 'Julian vai ficar duas noites. O que ele responde?',
      answerIn: 'target',
      options: [
        ['Za dvije osobe.', 'Para duas pessoas.', '“Osobe” são pessoas. Noites são “noći”.'],
        ['Za dvije noći.', 'Para duas noites.'],
        ['Laku noć.', 'Boa noite.', 'Isso é para a hora de dormir. Ele quer dizer “duas noites”.'],
      ],
      cards: ['Za dvije noći.'],
    }),
    tell('not-ready', 'O quarto só fica pronto às duas da tarde. Julian não quer passear arrastando a mala.'),
    ask('suitcase', {
      speaker: 'kat',
      said: ['A kofer?', 'E a mala?'],
      prompt: 'Como Julian pede para deixar a mala no hotel?',
      answerIn: 'target',
      options: [
        ['Pun mi je kufer!', 'Tô de saco cheio!', 'Haha, isso é gíria para “tô de saco cheio”. Ele só quer deixar a mala.'],
        ['Mogu li platiti karticom?', 'Posso pagar com cartão?', 'Isso é sobre pagar. Ele quer deixar a mala.'],
        ['Mogu li ostaviti kofer ovdje?', 'Posso deixar a mala aqui?'],
      ],
      cards: ['Mogu li ostaviti kofer ovdje?'],
    }),
    note('kofer', '“Kofer” é a mala. O “kufer” da gíria “pun mi je kufer” é a mesma palavra, do jeito de Zagreb.'),
    say('wifi', 'julian', 'Koja je lozinka za wifi?', 'Qual é a senha do Wi-Fi?'),
    note('wifi-note', 'Os croatas dizem “vajfaj”, como em inglês. A senha é a “lozinka”.'),
    say('breakfast', 'julian', 'Kada je doručak?', 'Que horas é o café da manhã?'),
    say('seven', 'kat', 'Od sedam do deset.', 'Das sete às dez.'),
    say('checkout', 'julian', 'A do kada se treba odjaviti?', 'E até que horas é o check-out?'),
    tell('room', 'À tarde, no quarto, Julian abre o chuveiro. Nada. Só um fio de água gelada.'),
    ask('shower', {
      speaker: 'julian',
      said: ['Hladno!', 'Gelado!'],
      prompt: 'Julian volta à recepção. Como ele avisa que o chuveiro não funciona?',
      answerIn: 'target',
      options: [
        ['Tuš ne radi.', 'O chuveiro não funciona.'],
        ['Wifi ne radi.', 'O Wi-Fi não funciona.', 'O problema é o chuveiro, o “tuš”.'],
        ['Ja ne radim.', 'Eu não trabalho.', '“Ne radi” é “não funciona”, mas precisa dizer o quê: “tuš ne radi”.'],
      ],
      cards: ['Tuš ne radi.'],
    }),
    note('radi', '“Radi” quer dizer “funciona” e também “trabalha”. “Ne radi” serve para tudo que quebrou: o chuveiro, o Wi-Fi, a luz.'),
    say('towel', 'julian', 'I… možete li mi dati još jedan ručnik?', 'E… pode me dar outra toalha?'),
    note('towel-note', 'Com quem trabalha no hotel, “možete li…?” é o pedido educado, da forma “Vi”.'),
    say('thanks', 'julian', 'Hvala lijepa!', 'Muito obrigado!'),
  ],
}
