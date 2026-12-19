import cafe from '../../../assets/scenes/zagreb-cafe.webp'
import celebration from '../../../assets/scenes/zagreb-comemoracao.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const numbers: Episode = {
  id: 'croatia-numeros',
  number: 26,
  title: { 'pt-BR': 'Um bilhete para o mar' },
  place: 'Glavni kolodvor',
  ending: { image: celebration },
  situation: 'numeros',
  vocabulary: {
    'pt-hr': [
      'Jedan, dva, tri',
      'Deset',
      'Dvadeset',
      'Sto',
      'Koliko je sati?',
      'Tri su sata.',
      'U pola devet',
      'Danas, sutra, jučer',
      'Imate li sitno?',
      'Euro',
    ],
  },
  steps: [
    tell('station', 'É hora de seguir viagem: Julian vai para o litoral. Kat vai com ele à estação comprar o bilhete para Split.'),
    say('time', 'julian', 'Koliko je sati?', 'Que horas são?'),
    say('three', 'kat', 'Tri su sata.', 'São três horas.'),
    say('train', 'kat', 'Vlak ide sutra u pola devet.', 'O trem sai amanhã às oito e meia.'),
    ask('half', {
      speaker: 'kat',
      said: ['U pola devet.', 'Às oito e meia.'],
      prompt: 'A que horas sai o trem?',
      answerIn: 'base',
      options: [
        ['U pola deset.', 'Às nove e meia.', 'Pegadinha! Em croata a meia hora olha para a frente: “pola devet” é meia para as nove, 8h30.'],
        ['U pola devet.', 'Às oito e meia.'],
        ['U devet.', 'Às nove em ponto.', 'Ela disse “pola”, meia: falta meia hora para as nove.'],
      ],
      cards: ['U pola devet'],
    }),
    note('half-note', 'Em croata, “pola devet”, metade para as nove, é 8h30. Muito brasileiro já perdeu trem por causa disso.'),
    say('price', 'julian', 'Koliko košta karta?', 'Quanto custa a passagem?'),
    say('twenty', 'kat', 'Dvadeset eura.', 'Vinte euros.'),
    say('euro', 'julian', 'Euro? Ne kuna?', 'Euro? Não é kuna?'),
    note('euro-note', 'O euro chegou em 2023. A velha kuna ainda aparece nas conversas de quem converte tudo de cabeça.'),
    tell('hundred', 'Julian entrega uma nota de cem. O caixa faz uma careta.'),
    say('sto', 'julian', 'Imam samo sto.', 'Só tenho cem.'),
    ask('change', {
      speaker: 'kat',
      said: ['Pita: imate li sitno?', 'Ele está perguntando: tem trocado?'],
      prompt: 'O que o caixa quer saber?',
      answerIn: 'base',
      options: [
        ['Trebate li povratnu kartu?', 'Se Julian quer passagem de volta.', 'Não é sobre a passagem: “sitno” é o dinheiro miúdo, o trocado.'],
        ['Žurite li?', 'Se Julian está com pressa.', 'Ele perguntou do “sitno”: as moedas, o trocado.'],
        ['Imate li sitno?', 'Se Julian tem dinheiro trocado.'],
      ],
      cards: ['Imate li sitno?'],
    }),
    say('count', 'julian', 'Čekaj… jedan, dva, tri… deset, dvadeset!', 'Espera… um, dois, três… dez, vinte!'),
    note('sitno', 'Notas grandes nem sempre são aceitas em quiosques e bondes. Ter “sitno”, trocado, facilita a vida.'),
    tell('last-night', 'Na última noite, os dois voltam ao café onde se conheceram de verdade.', { picture: { image: cafe } }),
    say('days', 'kat', 'Danas, sutra, jučer… sve je prebrzo.', 'Hoje, amanhã, ontem… passou tudo rápido demais.'),
    say('promise', 'julian', 'Sutra idem na more. Ali vratit ću se!', 'Amanhã eu vou pro mar. Mas eu vou voltar!'),
    ask('goodbye', {
      speaker: 'julian',
      said: ['Vratit ću se!', 'Eu vou voltar!'],
      prompt: 'Como a Kat se despede, do jeito de amigos?',
      answerIn: 'target',
      options: [
        ['Dobar tek!', 'Bom apetite!', 'Isso é antes de comer. Para se despedir, “ajde, vidimo se”.'],
        ['Ajde, vidimo se!', 'Valeu, a gente se vê!'],
        ['Imam sastanak.', 'Tenho uma reunião.', 'Ela não vai para reunião nenhuma: é uma despedida.'],
      ],
      cards: [],
    }),
    say('cheers', 'kat', 'Živjeli! Za Juliana!', 'Saúde! Ao Julian!'),
    tell('end', 'Assim termina a temporada em Zagreb. Amanhã, do outro lado da janela do trem, vai estar o Adriático.'),
  ],
}
