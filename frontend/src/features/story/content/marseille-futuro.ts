import place from '../../../assets/scenes/marseille-despedida.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const futuro: Episode = {
  id: 'marseille-17',
  number: 17,
  title: { 'pt-BR': 'Até a próxima viagem', 'fr-FR': "Jusqu'au prochain voyage" },
  place: 'Vieux-Port',
  picture: { image: place },
  situation: 'futuro',
  vocabulary: {
    'pt-fr': [
      'Tu pars quand ?',
      'Je pars demain soir.',
      'Le temps passe vite !',
      'Tu vas revenir ?',
      'Je vais continuer à apprendre le français.',
      'Viens chez moi !',
      "C'est vrai ?",
      'Bien sûr !',
      "l'année prochaine",
      "On s'appelle ce soir ?",
      'Je vais préparer une surprise.',
    ],
    'fr-pt': [
      'Quando você vai embora?',
      'amanhã à noite',
      'O tempo passa rápido!',
      'Você vai voltar?',
      'Eu vou continuar aprendendo português.',
      'Vem pra minha casa!',
      'Sério?',
      'Claro!',
      'ano que vem',
      'A gente se fala hoje à noite?',
      'Eu vou preparar uma surpresa.',
    ],
  },
  steps: [
    tell(
      'ticket',
      'Minha passagem de volta estava no bolso fazia dias. Eu não tinha contado a data para o Rémy. Ele descobriu sozinho, quando o papel caiu no balcão.',
      "Un billet d'avion est tombé de la poche de Julian, juste à côté de ma planche à découper. Départ : demain soir. J'ai fait semblant de couper des oignons.",
    ),
    say('leaving', 'remy', 'Tu pars quand ?', 'Quando você vai embora?'),
    say('tomorrow', 'julian', 'Je pars demain soir.', 'Eu vou embora amanhã à noite.'),
    say('already', 'remy', 'Déjà ? Le temps passe vite !', 'Já? O tempo passa rápido!'),
    note(
      'future-f',
      'O futuro mais usado é igual ao nosso: “je vais” mais o verbo. “Je vais revenir” é “eu vou voltar”. Fácil assim.',
      'Le futur du quotidien se fait comme en français : « eu vou » + le verbe. « Eu vou voltar », je vais revenir. Sans « a » entre les deux.',
    ),
    say('come-back', 'remy', 'Tu vas revenir ?', 'Você vai voltar?'),
    ask('promise', 'pt-fr', {
      speaker: 'remy',
      said: ['Promis ?', 'Promete?'],
      prompt: 'Prometa que vai continuar aprendendo francês.',
      options: [
        ['Je vais oublier le français.', 'Eu vou esquecer o francês.', '“Oublier” é esquecer. Ele ia chorar, e não por causa da cebola.'],
        ["J'ai appris le français hier.", 'Eu aprendi francês ontem.', 'Isso é passado: “aprendi ontem”. Quem dera!'],
        ['Je vais continuer à apprendre le français.', 'Eu vou continuar aprendendo francês.'],
      ],
      cards: ['Tu vas revenir ?', 'Je vais continuer à apprendre le français.'],
    }),
    ask('promise-pt', 'fr-pt', {
      speaker: 'julian',
      said: ['Et ton portugais ?', 'E o seu português?'],
      prompt: 'Promets-lui de continuer à apprendre le portugais.',
      options: [
        ['Je vais continuer à apprendre le portugais.', 'Eu vou continuar aprendendo português.'],
        ['Je vais oublier le portugais.', 'Eu vou esquecer o português.', '« Esquecer » veut dire oublier. Après tous ces efforts ?'],
        ["J'ai appris le portugais hier.", 'Eu aprendi português ontem.', "C'est du passé : « j'ai appris hier ». Si seulement !"],
      ],
      cards: ['Você vai voltar?', 'Eu vou continuar aprendendo português.'],
    }),
    say('invite', 'julian', 'Viens chez moi, à Rio !', 'Vem pra minha casa, no Rio!'),
    say('really', 'remy', "C'est vrai ? Tu m'invites ?", 'Sério? Você tá me convidando?'),
    say('sure', 'julian', 'Bien sûr ! On va manger une feijoada.', 'Claro! A gente vai comer uma feijoada.'),
    say('when', 'remy', "Alors, l'année prochaine !", 'Então, ano que vem!'),
    say('plan', 'julian', "Je t'attends en février, pour le carnaval.", 'Te espero em fevereiro, pro carnaval.'),
    tell(
      'notebook',
      'Ele pegou o caderno da avó, virou a última página e escreveu “Rio, fevereiro”. Com caneta, para não ter volta.',
      "J'ai ouvert le cahier de ma grand-mère à la dernière page et j'ai écrit « Rio, fevereiro ». Au stylo. Maintenant, c'est officiel.",
    ),
    say('call', 'remy', "On s'appelle ce soir ?", 'A gente se fala hoje à noite?'),
    say('dinner', 'julian', 'Oui, on dîne ensemble !', 'Sim, vamos jantar juntos!'),
    say('surprise', 'remy', 'Je vais préparer une surprise.', 'Eu vou preparar uma surpresa.'),
  ],
}
