import place from '../../../assets/scenes/marseille-encontro.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const serEstar: Episode = {
  id: 'marseille-02',
  number: 2,
  title: { 'pt-BR': 'De onde você é?', 'fr-FR': "Tu viens d'où ?" },
  place: 'Vieux-Port',
  picture: { image: place },
  situation: 'ser_estar',
  vocabulary: {
    'pt-fr': [
      "Tu viens d'où ?",
      'Je suis brésilien.',
      'Je viens de Rio.',
      'Je suis français.',
      'Je suis né ici.',
      "J'ai vingt-huit ans.",
      'Tu parles français ?',
      'Je parle un peu français.',
      'Je suis cuisinier.',
      'On fait un échange ?',
      "D'accord !",
    ],
    'fr-pt': [
      'Você é de onde?',
      'Eu sou francês.',
      'Eu sou do Rio.',
      'Que legal!',
      'Eu nasci aqui.',
      'Tenho vinte e oito anos.',
      'Eu tô em Marselha.',
      'Você trabalha com quê?',
      'Eu sou cozinheiro.',
      'A gente faz uma troca?',
      'Combinado!',
    ],
  },
  steps: [
    tell(
      'next-day',
      'No dia seguinte, voltei ao porto. O Rémy estava sentado perto dos barcos, com duas limonadas na mesa. Uma era para mim.',
      "Le lendemain, Julian est revenu au port à l'heure exacte. J'avais préparé deux citronnades et une liste de questions.",
    ),
    say('from', 'remy', "Tu viens d'où, Julian ?", 'Você é de onde, Julian?'),
    say('brazil', 'julian', 'Je suis brésilien. Je viens de Rio.', 'Eu sou brasileiro. Eu sou do Rio.'),
    say('great', 'remy', 'Du Brésil ? Génial ! Moi, je suis français.', 'Do Brasil? Que legal! Eu sou francês.'),
    say('city', 'julian', 'Tu es de Marseille ?', 'Você é de Marselha?'),
    say('born', 'remy', "Oui, je suis né ici. J'ai vingt-huit ans.", 'Sou. Eu nasci aqui. Tenho vinte e oito anos.'),
    note(
      'to-be',
      'O francês tem um verbo só para “ser” e “estar”: être. “Je suis brésilien” é “sou brasileiro”, e “je suis à Marseille” é “estou em Marselha”.',
      "Le portugais a deux verbes pour « être ». « Ser » dit qui on est : « eu sou francês ». « Estar » dit où l'on est ou comment on va : « eu tô em Marselha ».",
    ),
    ask('speak-french', 'pt-fr', {
      speaker: 'remy',
      said: ['Tu parles français ?', 'Você fala francês?'],
      prompt: 'Você está começando agora. O que responde?',
      options: [
        ['Je suis français.', 'Eu sou francês.', 'Isso é “sou francês”. O Rémy não ia acreditar.'],
        ['Je suis né ici.', 'Eu nasci aqui.', 'Isso é “nasci aqui”. Você nasceu no Rio.'],
        ['Je parle un peu français.', 'Eu falo um pouco de francês.'],
      ],
      cards: ['Tu parles français ?', 'Je parle un peu français.'],
    }),
    say('here', 'julian', 'Je suis à Marseille, mais je suis de Rio.', 'Eu tô em Marselha, mas sou do Rio.', 'fr-pt'),
    ask('where-are-you', 'fr-pt', {
      speaker: 'julian',
      said: ['Tu es où, là ?', 'Onde você tá agora?'],
      prompt: 'Tu es en ville, au port. Que réponds-tu ?',
      options: [
        ['Je suis à Marseille.', 'Eu tô em Marselha.'],
        ['Je suis à Marseille.', 'Eu sou em Marselha.', "Presque ! Pour dire où l'on est, il faut « estar » : « eu tô em Marselha »."],
        ['Je suis français.', 'Eu sou francês.', "Ça dit d'où tu viens, pas où tu es maintenant."],
      ],
      cards: ['Eu tô em Marselha.'],
    }),
    say('work', 'julian', "Qu'est-ce que tu fais dans la vie ?", 'Você trabalha com quê?'),
    say('cook', 'remy', "Je suis cuisinier. C'est ma grand-mère qui m'a appris.", 'Eu sou cozinheiro. Foi minha avó que me ensinou.'),
    tell(
      'idea',
      'Ele quer visitar o Rio um dia e não fala nada de português. Eu quero falar francês sem gaguejar. A ideia veio dos dois ao mesmo tempo.',
      'Je rêve de voir Rio un jour, mais je ne parle pas un mot de portugais. Lui, il veut parler français sans trembler. On a eu la même idée en même temps.',
    ),
    say('swap', 'julian', 'On fait un échange ?', 'A gente faz uma troca?'),
    say('deal', 'remy', "D'accord ! Première leçon demain, au marché.", 'Combinado! Primeira aula amanhã, no mercado.'),
  ],
}
