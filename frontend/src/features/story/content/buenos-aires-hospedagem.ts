import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const atTheHotel: Episode = {
  id: 'buenos-aires-hospedagem',
  number: 15,
  title: { 'pt-BR': 'Duas noites em San Telmo' },
  place: 'San Telmo',
  situation: 'hospedagem',
  vocabulary: {
    'pt-es': [
      'Tengo una reserva.',
      'Por dos noches.',
      '¿Puedo dejar la valija acá?',
      '¿Cuál es la clave del wifi?',
      '¿A qué hora es el desayuno?',
      '¿A qué hora hay que dejar la habitación?',
      'La ducha no anda.',
      '¿Me das otra toalla?',
    ],
  },
  steps: [
    tell(
      'full',
      'O hostel lotou para o feriado, e Julian reservou um hotelzinho antigo em San Telmo. Facundo ajuda a carregar a mala pelas ruas de paralelepípedo.',
    ),
    tell('desk', 'Na recepção, uma moça de óculos levanta os olhos do computador.'),
    say('reserva', 'julian', 'Hola, buen día. Tengo una reserva.', 'Oi, bom dia. Tenho uma reserva.'),
    ask('nights', {
      speaker: 'julian',
      said: ['Tengo una reserva.', 'Tenho uma reserva.'],
      prompt: 'A recepcionista pergunta por quantas noites. O que o Julian responde?',
      answerIn: 'target',
      options: [
        ['Para dos.', 'Para dois.', 'Isso parece uma mesa de restaurante. Ele quer dizer as noites.'],
        ['Por dos noches.', 'Por duas noites.'],
        ['A las dos.', 'Às duas.', 'Isso é um horário. Ele quer dizer quantas noites.'],
      ],
      cards: ['Por dos noches.'],
    }),
    note('check-in-note', 'O check-in costuma ser às duas da tarde. Se chegar antes, peça para deixar a mala.'),
    say('early', 'facundo', 'Es temprano. Preguntale si podés dejar la valija.', 'Tá cedo. Pergunta se pode deixar a mala.'),
    ask('valija', {
      speaker: 'facundo',
      said: ['Preguntale si podés dejar la valija.', 'Pergunta se pode deixar a mala.'],
      prompt: 'Como o Julian pergunta se pode deixar a mala ali?',
      answerIn: 'target',
      options: [
        ['¿Puedo dejar la valija acá?', 'Posso deixar a mala aqui?'],
        ['¿Me das una bolsa?', 'Me dá uma sacola?', '“Bolsa” é sacola. Ele quer deixar a mala.'],
        ['Perdí el pasaporte.', 'Perdi o passaporte.', 'Nada disso! Ele só quer deixar a mala.'],
      ],
      cards: ['¿Puedo dejar la valija acá?'],
    }),
    note('valija-note', 'Mala é “valija” na Argentina, e “maleta” em outros países. “Bolsa” é sacola.'),
    say('wifi', 'julian', '¿Cuál es la clave del wifi?', 'Qual é a senha do Wi-Fi?'),
    note('clave-note', '“Clave” é senha: do Wi-Fi, do banco, do cadeado. E se diz “uái-fi”.'),
    say('breakfast', 'facundo', 'Preguntá a qué hora es el desayuno. Acá vienen medialunas.', 'Pergunta que horas é o café. Aqui vem com croissant.'),
    ask('desayuno', {
      speaker: 'facundo',
      said: ['Preguntá por el desayuno.', 'Pergunta do café da manhã.'],
      prompt: 'Como o Julian pergunta a hora do café da manhã?',
      answerIn: 'target',
      options: [
        ['¿A qué hora es el desayuno?', 'Que horas é o café da manhã?'],
        ['¿A qué hora hay que dejar la habitación?', 'Que horas tenho que sair do quarto?', 'Isso é o horário do check-out.'],
        ['¿Qué hora es?', 'Que horas são?', 'Isso pergunta a hora agora. Ele quer saber do café.'],
      ],
      cards: ['¿A qué hora es el desayuno?'],
    }),
    tell('shower', 'De noite, Julian vai tomar banho. A água sai gelada, depois não sai mais. Ele desce enrolado no casaco.'),
    say('ducha', 'julian', 'Disculpe, la ducha no anda.', 'Com licença, o chuveiro não funciona.'),
    ask('what-anda', {
      speaker: 'julian',
      said: ['La ducha no anda.', 'O chuveiro não funciona.'],
      prompt: 'O que o Julian disse do chuveiro?',
      answerIn: 'base',
      options: [
        ['La ducha no anda.', 'Que não funciona.'],
        ['La ducha está fría.', 'Que está frio.', 'Frio seria “fría”. “No anda” é que não funciona.'],
        ['La ducha camina.', 'Que o chuveiro anda.', 'Na Argentina, “andar” também é funcionar: “no anda” é “não funciona”.'],
      ],
      cards: ['La ducha no anda.'],
    }),
    tell('fixed', 'O recepcionista da noite sobe, mexe num registro e a água volta. Mas a toalha de Julian já ficou encharcada.'),
    say('toalla', 'julian', '¿Me das otra toalla?', 'Me dá outra toalha?'),
    tell('leave', 'Dois dias depois, Julian quer aproveitar a última manhã antes de devolver o quarto.'),
    ask('checkout', {
      speaker: 'julian',
      said: ['¿Hasta cuándo puedo quedarme?', 'Até quando posso ficar?'],
      prompt: 'Como ele pergunta o horário do check-out?',
      answerIn: 'target',
      options: [
        ['¿A qué hora es el desayuno?', 'Que horas é o café?', 'O café já foi. Ele quer saber do check-out.'],
        ['¿Cuál es la clave del wifi?', 'Qual é a senha do Wi-Fi?', 'Isso é a senha. Ele quer saber do check-out.'],
        ['¿A qué hora hay que dejar la habitación?', 'Que horas tenho que deixar o quarto?'],
      ],
      cards: ['¿A qué hora hay que dejar la habitación?'],
    }),
    say('noon', 'facundo', 'A las diez, boludo. Ya son las nueve y media. ¡Corré!', 'Às dez, mano. Já são nove e meia. Corre!'),
  ],
}
