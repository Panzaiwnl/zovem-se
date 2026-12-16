import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const atTheBar: Episode = {
  id: 'buenos-aires-bar',
  number: 5,
  title: { 'pt-BR': 'Cortado de tarde, fernet de noite' },
  place: 'Palermo',
  situation: 'bar',
  vocabulary: {
    'pt-es': [
      'Una mesa para dos',
      'Mozo',
      'Un cortado, por favor',
      '¿Tomamos unos mates?',
      '¿Tomamos una birra?',
      'Fernet con coca',
      '¡Salud!',
      'Otra ronda',
      'Invito yo',
      '¿Me traés la cuenta?',
      '¿Cuánto es?',
      'Quedate con el vuelto',
    ],
  },
  steps: [
    tell(
      'cafe',
      'O bar do Facundo é um café antigo de esquina, com mesas de madeira e garçons de colete. De tarde é café; de noite, vira bar.',
    ),
    say('table', 'julian', 'Una mesa para dos, por favor.', 'Uma mesa para dois, por favor.'),
    ask('call', {
      speaker: 'facundo',
      said: ['Llamá al mozo.', 'Chama o garçom.'],
      prompt: 'Como o Julian chama o garçom?',
      answerIn: 'target',
      options: [
        ['¡Mozo!', 'Garçom!'],
        ['¡Che, boludo!', 'Ô, mano!', '“Boludo” é para amigo. Ao garçom, “mozo” ou “disculpá”.'],
        ['¡Salud!', 'Saúde!', '“¡Salud!” é para brindar, não para chamar o garçom.'],
      ],
      cards: ['Mozo'],
    }),
    say('mozo', 'julian', 'Mozo, un cortado, por favor.', 'Garçom, um café com um pouco de leite, por favor.'),
    note(
      'cortado-note',
      '“Cortado” é o café pingado: expresso com um pouco de leite. Com as “medialunas”, é o lanche da tarde de Buenos Aires.',
    ),
    say('mates', 'facundo', 'Para mí también. Mañana tomamos unos mates en casa, ¿eh?', 'Pra mim também. Amanhã a gente toma uns mates em casa, hein?'),
    note(
      'mate-note',
      'O mate não se pede em bar: se toma em casa, na praça, no trabalho. Uma cuia só passa de mão em mão. Dizer “gracias” quer dizer “não quero mais”.',
    ),
    ask('what-mates', {
      speaker: 'facundo',
      said: ['¿Tomamos unos mates?', 'Vamos tomar uns mates?'],
      prompt: 'O que o Facundo está propondo?',
      answerIn: 'base',
      options: [
        ['¿Tomamos una birra?', 'Tomar uma cerveja.', '“Birra” é cerveja. Ele falou de mate.'],
        ['¿Comemos algo?', 'Comer alguma coisa.', 'Ele não falou de comida.'],
        ['¿Tomamos unos mates?', 'Tomar mate juntos.'],
      ],
      cards: ['¿Tomamos unos mates?'],
    }),
    tell('night', 'As horas passam, as luzes mudam, e as mesas se enchem. Chega a hora do bar.'),
    say('birra', 'facundo', 'Bueno, ¿tomamos una birra? ¿O un fernet con coca?', 'Bom, vamos de cerveja? Ou um fernet com Coca?'),
    note(
      'fernet-note',
      'O fernet é um licor amargo italiano, mas foi a Argentina que o adotou, sempre com Coca-Cola. Para os argentinos, é quase uma religião.',
    ),
    ask('order-fernet', {
      speaker: 'facundo',
      said: ['¿O un fernet con coca?', 'Ou um fernet com Coca?'],
      prompt: 'Julian quer experimentar a bebida típica. O que ele pede?',
      answerIn: 'target',
      options: [
        ['Un cortado, por favor.', 'Um café pingado, por favor.', 'Isso é café. Ele quer a bebida da noite.'],
        ['Fernet con coca, por favor.', 'Fernet com Coca, por favor.'],
        ['Una mesa para dos.', 'Uma mesa para dois.', 'Eles já estão na mesa. Ele quer pedir a bebida.'],
      ],
      cards: ['Fernet con coca'],
    }),
    say('salud', 'facundo', '¡Salud, Brasil!', 'Saúde, Brasil!'),
    say('salud-back', 'julian', '¡Salud! Es amargo… pero rico.', 'Saúde! É amargo… mas gostoso.'),
    say('ronda', 'facundo', 'Mozo, otra ronda. Invito yo.', 'Garçom, outra rodada. Essa é por minha conta.'),
    ask('who-pays', {
      speaker: 'facundo',
      said: ['Otra ronda. Invito yo.', 'Outra rodada. Essa é por minha conta.'],
      prompt: 'Quem vai pagar a segunda rodada?',
      answerIn: 'base',
      options: [
        ['Invito yo.', 'O Facundo.'],
        ['Invitás vos.', 'O Julian.', '“Invito yo” é “eu convido”: quem paga é o Facundo.'],
        ['Paga el mozo.', 'O garçom.', 'O garçom só traz. “Invito yo” é “eu pago”.'],
      ],
      cards: ['Invito yo', 'Otra ronda'],
    }),
    tell('bill', 'Perto da meia-noite, Julian insiste em pagar a última. Faz sinal para o garçom.'),
    say('cuenta', 'julian', '¿Me traés la cuenta? ¿Cuánto es?', 'Me traz a conta? Quanto é?'),
    note('cuenta-note', 'Na Argentina, a conta não vem sozinha: é preciso pedir. Gorjeta de uns 10% é o costume, e nem sempre vem incluída.'),
    ask('tip', {
      speaker: 'julian',
      said: ['¿Cuánto es?', 'Quanto é?'],
      prompt: 'Julian paga com uma nota maior e quer deixar o troco de gorjeta. O que ele diz?',
      answerIn: 'target',
      options: [
        ['¿Tenés cambio?', 'Tem troco?', 'Isso pede o troco. Ele quer deixar o troco.'],
        ['Quedate con el vuelto.', 'Fica com o troco.'],
        ['¿Me traés la cuenta?', 'Me traz a conta?', 'A conta já veio. Agora é a gorjeta.'],
      ],
      cards: ['Quedate con el vuelto'],
    }),
    say('thanks', 'facundo', 'Ya sos un porteño de bar, hermano.', 'Você já é um portenho de bar, irmão.'),
  ],
}
