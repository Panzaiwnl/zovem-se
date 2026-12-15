import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const health: Episode = {
  id: 'croatia-saude',
  number: 14,
  title: { 'pt-BR': 'Na farmácia e no médico' },
  situation: 'saude',
  vocabulary: {
    'pt-hr': [
      'Loše mi je.',
      'Boli me glava.',
      'Gdje je ljekarna?',
      'Trebam liječnika.',
      'Alergičan sam na penicilin.',
      'Imate li nešto protiv prehlade?',
      'Ovdje me boli.',
      'Imam temperaturu.',
    ],
  },
  steps: [
    tell('sick', 'Depois de tanta chuva, Julian acorda mal. Ele manda mensagem para a Kat, que vem até o albergue.'),
    say('bad', 'julian', 'Loše mi je.', 'Estou passando mal.'),
    say('what-hurts', 'kat', 'Što te boli?', 'O que está doendo?'),
    say('head', 'julian', 'Boli me glava.', 'Estou com dor de cabeça.'),
    note(
      'boli',
      '“Boli me glava” é dor de cabeça; “boli me grlo”, de garganta. Sem saber o nome, aponte: “ovdje me boli”.',
    ),
    ask('fever', {
      speaker: 'kat',
      said: ['Imaš temperaturu?', 'Você está com febre?'],
      prompt: 'Julian está quente e tremendo. Como ele diz que está com febre?',
      answerIn: 'target',
      options: [
        ['Gladan sam.', 'Estou com fome.', 'Isso é fome. Febre é “imam temperaturu”.'],
        ['Imam temperaturu.', 'Estou com febre.'],
        ['Mamuran sam.', 'Estou de ressaca.', 'Não é ressaca desta vez. Febre é “imam temperaturu”.'],
      ],
      cards: ['Imam temperaturu.'],
    }),
    note('fever-note', 'Em croata, “ter temperatura” já é ter febre. Não precisa dizer “alta”.'),
    say('pharmacy', 'julian', 'Gdje je ljekarna?', 'Onde fica a farmácia?'),
    say('near', 'kat', 'Blizu. Idem s tobom.', 'Perto. Eu vou com você.'),
    note('ljekarna', 'Procure a cruz verde da “ljekarna”. Remédio para gripe e dor é ali; antibiótico, só com receita.'),
    tell('counter', 'Na farmácia, a farmacêutica pergunta o que ele sente. Julian se esforça para falar sozinho.'),
    say('cold', 'julian', 'Dobar dan. Imate li nešto protiv prehlade?', 'Boa tarde. Tem alguma coisa para resfriado?'),
    ask('allergy', {
      speaker: 'kat',
      said: ['Reci joj za alergiju!', 'Fala da alergia pra ela!'],
      prompt: 'Julian é alérgico a penicilina. Como ele avisa?',
      answerIn: 'target',
      options: [
        ['Alergična sam na penicilin.', 'Sou alérgica a penicilina.', 'Essa é a forma de mulher. Julian diz “alergičan”.'],
        ['Imam temperaturu.', 'Estou com febre.', 'Isso ele já disse. O importante agora é avisar da alergia.'],
        ['Alergičan sam na penicilin.', 'Sou alérgico a penicilina.'],
      ],
      cards: ['Alergičan sam na penicilin.'],
    }),
    note('allergy-note', 'Alergia é coisa séria: avise sempre, na farmácia e no médico, mesmo que ninguém pergunte.'),
    tell('two-days', 'Dois dias depois, a febre passou, mas aparece uma dor forte do lado da barriga. A Kat não quer arriscar.'),
    say('doctor', 'julian', 'Mislim da trebam liječnika.', 'Acho que eu preciso de um médico.'),
    say('go', 'kat', 'Idemo. Odmah.', 'Vamos. Agora.'),
    tell('clinic', 'No consultório, o médico pede para ele mostrar onde dói.'),
    ask('where', {
      speaker: 'kat',
      said: ['Liječnik pita gdje boli.', 'O médico está perguntando onde dói.'],
      prompt: 'Julian aponta para o lado da barriga. O que ele diz?',
      answerIn: 'target',
      options: [
        ['Ovdje me boli.', 'Dói aqui.'],
        ['Boli me glava.', 'Estou com dor de cabeça.', 'A dor agora é na barriga. Apontando, diga “ovdje me boli”.'],
        ['Loše mi je.', 'Estou passando mal.', 'Isso é vago. O médico quer saber onde: “ovdje me boli”.'],
      ],
      cards: ['Ovdje me boli.'],
    }),
    tell('fine', 'Não era nada grave: só repouso e muita água. Julian sai aliviado e agradece à Kat por não tê-lo deixado sozinho.'),
    say('thanks', 'julian', 'Hvala ti, Kat. Fakat.', 'Obrigado, Kat. De verdade.'),
    note('emergency', 'Se for urgente, não espere: o número de emergência na Croácia é o 112, e a ambulância se chama “hitna”.'),
  ],
}
