import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const health: Episode = {
  id: 'buenos-aires-saude',
  number: 14,
  title: { 'pt-BR': 'Resfriado portenho' },
  place: 'San Telmo',
  situation: 'saude',
  vocabulary: {
    'pt-es': [
      'Me siento mal.',
      'Me duele la cabeza.',
      'Tengo fiebre.',
      '¿Dónde hay una farmacia?',
      '¿Tiene algo para el resfrío?',
      'Soy alérgico a la penicilina.',
      'Necesito un médico.',
      'Me duele acá.',
    ],
  },
  steps: [
    tell(
      'rain',
      'Choveu a semana inteira, e Julian andou pela cidade sem guarda-chuva. Na sexta, acorda tremendo. O Facundo liga para combinar o fim de semana.',
    ),
    say('mal', 'julian', 'Me siento mal. Me duele la cabeza.', 'Tô passando mal. Tô com dor de cabeça.'),
    ask('what-mal', {
      speaker: 'julian',
      said: ['Me siento mal.', 'Tô passando mal.'],
      prompt: 'O que o Julian contou ao Facundo?',
      answerIn: 'base',
      options: [
        ['Me siento mal.', 'Que está passando mal.'],
        ['Me siento solo.', 'Que está se sentindo sozinho.', '“Solo” seria sozinho. “Mal” é que ele não está bem.'],
        ['Me siento bien.', 'Que está bem.', '“Bien” seria bem. Ele disse “mal”: não está bem.'],
      ],
      cards: ['Me siento mal.'],
    }),
    say('fever', 'facundo', '¿Tenés fiebre?', 'Tá com febre?'),
    ask('answer-fever', {
      speaker: 'facundo',
      said: ['¿Tenés fiebre?', 'Tá com febre?'],
      prompt: 'O termômetro marca 38,5. O que o Julian responde?',
      answerIn: 'target',
      options: [
        ['Sí, tengo fiebre.', 'Sim, tô com febre.'],
        ['Sí, tengo hambre.', 'Sim, tô com fome.', '“Hambre” é fome. Febre é “fiebre”.'],
        ['Sí, tengo frío.', 'Sim, tô com frio.', 'Frio ele até tem, mas a pergunta era sobre febre.'],
      ],
      cards: ['Tengo fiebre.'],
    }),
    say('coming', 'facundo', 'Voy para allá. Vamos a la farmacia.', 'Tô indo aí. Vamos à farmácia.'),
    tell('street', 'A farmácia de sempre está fechada. Julian, de capuz, pergunta a um jornaleiro.'),
    say('where', 'julian', 'Disculpe, ¿dónde hay una farmacia?', 'Com licença, onde tem uma farmácia?'),
    note(
      'farmacia-note',
      'Em cada bairro há uma “farmacia de turno”, aberta a noite toda e nos feriados. A lista fica colada na porta das outras.',
    ),
    tell('pharmacy', 'Na farmácia de plantão, um senhor de jaleco atende. Facundo cutuca Julian: com ele, “usted”.'),
    ask('cold', {
      speaker: 'facundo',
      said: ['Hablale vos.', 'Fala você.'],
      prompt: 'Como o Julian pede um remédio para resfriado?',
      answerIn: 'target',
      options: [
        ['¿Tiene algo para el resfrío?', 'O senhor tem algo para resfriado?'],
        ['¿Me traés la cuenta?', 'Me traz a conta?', 'Isso é no bar! Ele quer um remédio.'],
        ['¿Tenés un talle más chico?', 'Tem um tamanho menor?', 'Isso é numa loja de roupas.'],
      ],
      cards: ['¿Tiene algo para el resfrío?'],
    }),
    say('allergy', 'julian', 'Ah, y soy alérgico a la penicilina.', 'Ah, e eu sou alérgico a penicilina.'),
    note('allergy-note', 'Diga sempre as suas alergias, mesmo para um remédio simples. No espanhol, igual ao português: “soy alérgico a…”.'),
    tell('worse', 'À noite, a febre sobe e aparece uma dor forte do lado do corpo. Facundo não quer arriscar.'),
    say('medico', 'facundo', 'Necesitás un médico. Vamos a la guardia.', 'Você precisa de um médico. Vamos ao pronto-socorro.'),
    note(
      'guardia-note',
      '“La guardia” é o pronto-socorro. Os hospitais públicos da Argentina atendem estrangeiros, mas a espera pode ser longa.',
    ),
    ask('need-doctor', {
      speaker: 'facundo',
      said: ['Vamos a la guardia.', 'Vamos ao pronto-socorro.'],
      prompt: 'Na recepção, como o Julian diz que precisa de um médico?',
      answerIn: 'target',
      options: [
        ['Necesito un médico.', 'Preciso de um médico.'],
        ['Necesito una mesa.', 'Preciso de uma mesa.', 'Isso é no restaurante. Ele precisa de um médico.'],
        ['Tengo una reserva.', 'Tenho uma reserva.', 'Isso é no hotel. Aqui ele precisa de um médico.'],
      ],
      cards: ['Necesito un médico.'],
    }),
    tell('doctor', 'A médica pergunta onde dói. Julian põe a mão no lado direito da barriga.'),
    say('here', 'julian', 'Me duele acá.', 'Dói aqui.'),
    ask('where-hurts', {
      speaker: 'julian',
      said: ['Me duele acá.', 'Dói aqui.'],
      prompt: 'O que o Julian mostrou à médica?',
      answerIn: 'base',
      options: [
        ['Me duele la cabeza.', 'A dor de cabeça.', 'Isso foi de manhã. Agora ele aponta outro lugar.'],
        ['Me duele acá.', 'O lugar onde dói.'],
        ['Tengo fiebre.', 'A febre.', 'A febre ela mediu. Ele mostrou onde dói.'],
      ],
      cards: ['Me duele acá.', 'Me duele la cabeza.'],
    }),
    tell('fine', 'Não é nada grave: um vírus e uma noite de remédio. Às três da manhã, os dois saem do hospital.'),
    say('thanks', 'julian', 'Gracias, Facu. Sos un hermano.', 'Valeu, Facu. Você é um irmão.'),
  ],
}
