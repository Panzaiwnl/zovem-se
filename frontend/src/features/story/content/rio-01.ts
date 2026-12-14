import type { Episode } from '../types'

/**
 * A draft: a native speaker still has to review the Croatian. The name in
 * {kat} may change, so keep it in the nominative.
 */
export const firstDay: Episode = {
  id: 'rio-01',
  number: 1,
  title: { hr: 'Prvi dan u Riju' },
  situation: 'cumprimentos',
  vocabulary: {
    'hr-pt': ['Oi', 'Tudo bem?', 'Tô bem', 'Qual é o seu nome?', 'Prazer', 'Valeu', 'Falou!', 'A gente se vê'],
  },
  steps: [
    {
      type: 'narration',
      id: 'arrival',
      text: { hr: '{kat} je upravo stigla u Rio de Janeiro. Zna tek nekoliko portugalskih riječi, ali odlučila je: danas govori samo portugalski.' },
    },
    {
      type: 'narration',
      id: 'sees-julian',
      text: { hr: 'Blizu plaže vidi mladića s velikim osmijehom. Pravi trenutak za vježbu!' },
    },
    {
      type: 'line',
      id: 'hello',
      speaker: 'kat',
      text: { 'pt-BR': 'Oi! Tudo bem?', hr: 'Bok! Sve dobro?' },
    },
    {
      type: 'line',
      id: 'fine',
      speaker: 'julian',
      text: { 'pt-BR': 'Oi! Tô bem, e você?', hr: 'Bok! Dobro sam, a ti?' },
    },
    {
      type: 'choice',
      id: 'what-julian-said',
      speaker: 'julian',
      text: { 'pt-BR': 'Tô bem, e você?', hr: 'Dobro sam, a ti?' },
      prompt: { hr: 'Što je Julian odgovorio?' },
      answerIn: 'base',
      options: [
        {
          text: { hr: 'Laku noć!', 'pt-BR': 'Boa noite!' },
          why: { hr: 'Laku noć je „boa noite”. Julian je rekao da je „bem”, dakle dobro.' },
        },
        {
          text: { hr: 'Ne znam.', 'pt-BR': 'Não sei.' },
          why: { hr: 'Ne znam je „não sei”. Obrati pažnju na „bem”, što znači dobro.' },
        },
        { text: { hr: 'Dobro sam, a ti?', 'pt-BR': 'Tô bem, e você?' }, right: true },
      ],
      cards: { 'hr-pt': ['Tô bem'] },
    },
    {
      type: 'note',
      id: 'tudo-bem',
      text: { hr: '„Tudo bem” je i pitanje i odgovor. Kad te netko pita „Tudo bem?”, možeš jednostavno reći: „Tudo bem!”' },
    },
    {
      type: 'line',
      id: 'name',
      speaker: 'julian',
      text: { 'pt-BR': 'Eu me chamo Julian. Qual é o seu nome?', hr: 'Zovem se Julian. Kako se zoveš?' },
    },
    {
      type: 'choice',
      id: 'answer-name',
      speaker: 'julian',
      text: { 'pt-BR': 'Qual é o seu nome?', hr: 'Kako se zoveš?' },
      prompt: { hr: 'Pomozi joj odgovoriti.' },
      answerIn: 'target',
      options: [
        {
          text: { 'pt-BR': 'Obrigada!', hr: 'Hvala!' },
          why: { hr: '„Obrigada” znači hvala. Julian je pitao za ime.' },
        },
        { text: { 'pt-BR': 'Eu me chamo {kat}.', hr: 'Zovem se {kat}.' }, right: true },
        {
          text: { 'pt-BR': 'A gente se vê!', hr: 'Vidimo se!' },
          why: { hr: '„A gente se vê” kažeš na odlasku. Julian je pitao za ime.' },
        },
      ],
      cards: { 'hr-pt': ['Qual é o seu nome?'] },
    },
    {
      type: 'line',
      id: 'kat',
      speaker: 'kat',
      text: { 'pt-BR': 'Eu me chamo {kat}.', hr: 'Zovem se {kat}.' },
    },
    {
      type: 'choice',
      id: 'nice-to-meet',
      speaker: 'julian',
      text: { 'pt-BR': 'Prazer!', hr: 'Drago mi je!' },
      prompt: { hr: 'Što to znači?' },
      answerIn: 'base',
      options: [
        { text: { hr: 'Drago mi je!', 'pt-BR': 'Prazer!' }, right: true },
        {
          text: { hr: 'Oprosti!', 'pt-BR': 'Desculpa!' },
          why: { hr: 'Oprosti je „desculpa”. Sjeti se što se kaže kad nekoga upoznaš.' },
        },
        {
          text: { hr: 'Vidimo se!', 'pt-BR': 'A gente se vê!' },
          why: { hr: 'To je „a gente se vê”. Njih dvoje tek su se upoznali.' },
        },
      ],
      cards: { 'hr-pt': ['Prazer'] },
    },
    {
      type: 'line',
      id: 'where-from',
      speaker: 'julian',
      text: { 'pt-BR': 'Você é de onde?', hr: 'Odakle si?' },
    },
    {
      type: 'line',
      id: 'from-croatia',
      speaker: 'kat',
      text: { 'pt-BR': 'Da Croácia! Eu falo… um pouquinho de português.', hr: 'Iz Hrvatske! Govorim… malo portugalski.' },
    },
    {
      type: 'line',
      id: 'compliment',
      speaker: 'julian',
      text: { 'pt-BR': 'Um pouquinho? Você fala muito bem!', hr: 'Malo? Govoriš jako dobro!' },
    },
    {
      type: 'choice',
      id: 'thanks',
      speaker: 'julian',
      text: { 'pt-BR': 'Você fala muito bem!', hr: 'Govoriš jako dobro!' },
      prompt: { hr: 'Kako će mu se opušteno zahvaliti?' },
      answerIn: 'target',
      options: [
        {
          text: { 'pt-BR': 'Foi mal!', hr: 'Sorry, moja greška!' },
          why: { hr: '„Foi mal” je isprika. Ovdje nema ništa za ispričati se!' },
        },
        {
          text: { 'pt-BR': 'Quanto é?', hr: 'Koliko košta?' },
          why: { hr: '„Quanto é?” pitaš kad nešto plaćaš. Kompliment je besplatan.' },
        },
        { text: { 'pt-BR': 'Valeu!', hr: 'Hvala!' }, right: true },
      ],
      cards: { 'hr-pt': ['Valeu'] },
    },
    {
      type: 'note',
      id: 'valeu',
      text: { hr: '„Valeu” je opušteno „hvala”, za prijatelje. Uljudnije je „obrigada”. Tako kaže žena, a muškarac kaže „obrigado”.' },
    },
    {
      type: 'narration',
      id: 'leaving',
      text: { hr: 'Vrijeme je za polazak. Julian se pozdravlja onako kako se govori u Riju.' },
    },
    {
      type: 'line',
      id: 'bye',
      speaker: 'julian',
      text: { 'pt-BR': 'Falou! A gente se vê!', hr: 'Ajde, bok! Vidimo se!' },
    },
    {
      type: 'choice',
      id: 'answer-bye',
      speaker: 'julian',
      text: { 'pt-BR': 'A gente se vê!', hr: 'Vidimo se!' },
      prompt: { hr: 'Pomozi joj pozdraviti se.' },
      answerIn: 'target',
      options: [
        {
          text: { 'pt-BR': 'Oi!', hr: 'Bok!' },
          why: { hr: '„Oi” je „bok” samo kad dolaziš. Ona sada odlazi.' },
        },
        { text: { 'pt-BR': 'Falou! Tchau!', hr: 'Ajde, bok!' }, right: true },
        {
          text: { 'pt-BR': 'Qual é o seu nome?', hr: 'Kako se zoveš?' },
          why: { hr: 'To je pitanje za ime, a njegovo ime već zna.' },
        },
      ],
      cards: { 'hr-pt': ['A gente se vê', 'Falou!'] },
    },
    {
      type: 'note',
      id: 'oi',
      text: { hr: 'Hrvatsko „bok” vrijedi i za dolazak i za odlazak, a „oi” samo za dolazak. Kad odlaziš, reci „tchau” ili „falou”.' },
    },
  ],
}
