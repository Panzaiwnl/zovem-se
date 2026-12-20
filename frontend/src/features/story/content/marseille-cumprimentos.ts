import place from '../../../assets/scenes/marseille-encontro.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const cumprimentos: Episode = {
  id: 'marseille-01',
  number: 1,
  title: { 'pt-BR': 'Perdido no Porto Velho', 'fr-FR': 'Perdu au Vieux-Port' },
  place: 'Vieux-Port',
  picture: { image: place },
  situation: 'cumprimentos',
  vocabulary: {
    'pt-fr': [
      'Salut !',
      'Bonjour !',
      'Je suis perdu.',
      "Moi, c'est Rémy.",
      'Et toi ?',
      "Comment tu t'appelles ?",
      "Je m'appelle Julian.",
      'Enchanté !',
      'Ça va ?',
      'Merci beaucoup !',
      'À bientôt !',
    ],
    'fr-pt': [
      'Oi!',
      'Bom dia!',
      'Eu tô perdido.',
      'E você?',
      'Como você se chama?',
      'Eu me chamo Rémy.',
      'Prazer!',
      'Tudo bem?',
      'Muito obrigado!',
      'Até logo!',
    ],
  },
  steps: [
    tell(
      'arrival',
      'Cheguei a Marselha de manhã, com uma mochila e um mapa de papel. Dez minutos depois, eu já estava perdido no Porto Velho, entre os barcos e as bancas de peixe.',
      "Ce matin, j'achetais du poisson au Vieux-Port quand j'ai vu un garçon avec un sac à dos et un plan à l'envers. Il avait l'air complètement perdu.",
    ),
    say('help', 'remy', 'Salut ! Tu cherches quelque chose ?', 'Oi! Tá procurando alguma coisa?'),
    say('lost', 'julian', 'Bonjour ! Oui, je suis perdu.', 'Bom dia! Tô, sim. Eu tô perdido.'),
    note(
      'hello',
      '“Salut” é para amigos e gente da sua idade. “Bonjour” serve com qualquer pessoa, e na França é quase obrigatório ao entrar numa loja.',
      "« Oi » convient presque partout. « Bom dia » se dit jusqu'à midi, puis on passe à « boa tarde », et à « boa noite » quand il fait nuit.",
    ),
    say('name', 'remy', "Pas de souci. Moi, c'est Rémy. Et toi ?", 'Tranquilo. Eu sou o Rémy. E você?'),
    ask('ask-name', 'pt-fr', {
      speaker: 'remy',
      said: ["Comment tu t'appelles ?", 'Como você se chama?'],
      prompt: 'O Rémy quer saber o seu nome. O que você responde?',
      options: [
        ['Je suis perdu.', 'Eu tô perdido.', 'Isso ele já sabe: “estou perdido”. Ele perguntou o nome.'],
        ["Je m'appelle Julian.", 'Eu me chamo Julian.'],
        ['À bientôt !', 'Até logo!', 'Isso é para se despedir.'],
      ],
      cards: ["Comment tu t'appelles ?", "Je m'appelle Julian."],
    }),
    ask('ask-name-pt', 'fr-pt', {
      speaker: 'julian',
      said: ["Comment tu t'appelles ?", 'Como você se chama?'],
      prompt: 'Il te demande ton nom. Que réponds-tu ?',
      options: [
        ['Je suis perdu.', 'Eu tô perdido.', "« Eu tô perdido » veut dire « je suis perdu ». C'est lui qui est perdu, pas toi !"],
        ['À bientôt !', 'Até logo!', '« Até logo » sert à dire au revoir.'],
        ["Je m'appelle Rémy.", 'Eu me chamo Rémy.'],
      ],
      cards: ['Como você se chama?', 'Eu me chamo Rémy.'],
    }),
    say('nice', 'julian', 'Enchanté, Rémy !', 'Prazer, Rémy!'),
    say('how', 'remy', 'Ça va, Julian ?', 'Tudo bem, Julian?'),
    say('fine', 'julian', 'Ça va bien, merci.', 'Tudo bem, obrigado.'),
    tell(
      'map',
      'O Rémy olhou o meu mapa e caiu na risada: eu estava segurando ao contrário. Ele me mostrou a rua certa e contou que tem um bistrô ali do lado.',
      "J'ai remis son plan à l'endroit et on a bien ri. Il m'a dit qu'il venait du Brésil. Moi, je n'avais qu'une envie : répéter « tudo bem » toute la journée.",
    ),
    say('bistro', 'remy', 'Mon bistrot est juste là. Passe demain !', 'Meu bistrô é logo ali. Passa lá amanhã!'),
    say('bye', 'julian', 'Merci beaucoup ! À bientôt !', 'Muito obrigado! Até logo!'),
    tell(
      'promise',
      'Andei até o hotel repetindo “à bientôt” para não esquecer. Eu tinha chegado fazia uma hora e já tinha um amigo na cidade.',
      "Il est parti dans la bonne rue, cette fois. J'ai repris mon poisson et je suis rentré au bistrot en disant « até logo » à tout le monde.",
    ),
  ],
}
