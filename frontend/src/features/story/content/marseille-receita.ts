import place from '../../../assets/scenes/marseille-cozinha.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const receita: Episode = {
  id: 'marseille-08',
  number: 8,
  title: { 'pt-BR': 'Preparando a receita', 'fr-FR': 'La recette' },
  place: 'A cozinha do bistrô',
  picture: { image: place },
  situation: 'receita',
  vocabulary: {
    'pt-fr': [
      'Tu es prêt ?',
      'Coupe les tomates.',
      'en petits morceaux',
      'une pincée de sel',
      "Combien d'huile ?",
      'deux cuillères',
      'Mélange doucement.',
      'Baisse le feu !',
      "Attention, c'est chaud !",
      'Laisse cuire vingt minutes.',
      'Pas encore !',
    ],
    'fr-pt': [
      'Tá pronto?',
      'Corta os tomates.',
      'em pedaços pequenos',
      'uma pitada de sal',
      'duas colheres de azeite',
      'Mistura devagar.',
      'Abaixa o fogo!',
      'Cuidado, tá quente!',
      'Deixa cozinhar por vinte minutos.',
      'Ainda não!',
      'manteiga, cebola',
    ],
  },
  steps: [
    tell(
      'notebook',
      'O Rémy abriu um caderno manchado de azeite: as receitas da avó. “Hoje eu mando, você faz”, ele disse. Amanhã a gente troca.',
      "J'ai sorti le cahier de ma grand-mère, celui avec les taches d'huile. D'abord, c'est moi qui donne les ordres. Ensuite, Julian me dicte une recette de Rio.",
    ),
    say('ready', 'remy', 'Tu es prêt ?', 'Tá pronto?'),
    say('ready-yes', 'julian', 'Oui, chef !', 'Sim, chef!'),
    say('cut', 'remy', 'Coupe les tomates en petits morceaux.', 'Corta os tomates em pedaços pequenos.'),
    say('salt', 'remy', 'Ajoute une pincée de sel.', 'Coloca uma pitada de sal.'),
    note(
      'orders',
      'Para dar instruções a um amigo, tire o “tu” e pronto: “coupe”, “ajoute”. Nos verbos em “-er”, o “s” do fim também some.',
      'À Rio, pour donner une instruction à un ami, on prend la forme de « você » au présent : « corta », « mistura ». Dans les livres, tu verras « corte » et « misture ».',
    ),
    say('how-much', 'julian', "Combien d'huile ?", 'Quanto de azeite?'),
    say('spoons', 'remy', "Deux cuillères d'huile d'olive.", 'Duas colheres de azeite.'),
    ask('stir', 'pt-fr', {
      speaker: 'julian',
      said: ['Et maintenant ?', 'E agora?'],
      prompt: 'O Rémy quer que você misture devagar. O que ele diz?',
      options: [
        ['Coupe doucement.', 'Corta devagar.', '“Coupe” é “corta”. Já está tudo cortado.'],
        ['Mange doucement.', 'Come devagar.', '“Mange” é “come”. Ainda está cru!'],
        ['Mélange doucement.', 'Mistura devagar.'],
      ],
      cards: ['Mélange doucement.'],
    }),
    ask('stir-pt', 'fr-pt', {
      speaker: 'julian',
      said: ['Maintenant, il faut remuer sans se presser.', 'Agora é sem pressa.'],
      prompt: 'Quelle instruction va avec ce geste ?',
      options: [
        ['Mélange doucement.', 'Mistura devagar.'],
        ['Coupe doucement.', 'Corta devagar.', "« Corta », c'est « coupe ». Tout est déjà coupé."],
        ['Mange doucement.', 'Come devagar.', "« Come », c'est « mange ». C'est encore cru !"],
      ],
      cards: ['Mistura devagar.'],
    }),
    say('fire', 'remy', "Baisse le feu ! Attention, c'est chaud !", 'Abaixa o fogo! Cuidado, tá quente!'),
    say('ouch', 'julian', "Aïe ! C'est très chaud !", 'Ai! Tá muito quente!'),
    say('wait', 'remy', 'Laisse cuire vingt minutes.', 'Deixa cozinhar por vinte minutos.'),
    say('grandma', 'remy', "Ma grand-mère disait : la recette, c'est la patience.", 'Minha avó dizia: a receita é a paciência.', 'pt-fr'),
    say('farofa', 'julian', 'Pour la farofa : beurre, oignon et farine de manioc.', 'Pra farofa: manteiga, cebola e farinha de mandioca.', 'fr-pt'),
    say('farofa-ok', 'remy', "Beurre, oignon... et quoi d'autre ?", 'Manteiga, cebola... e o que mais?', 'fr-pt'),
    say('taste', 'julian', 'Je peux goûter ?', 'Posso provar?'),
    say('patience', 'remy', 'Pas encore ! Remets le couvercle.', 'Ainda não! Põe a tampa de volta.'),
    tell(
      'confident',
      'Vinte minutos depois, a cozinha inteira cheirava bem. Eu me achei um chef de verdade. Foi aí que ele me deixou sozinho com a panela.',
      "Tout sentait merveilleusement bon. Julian se prenait déjà pour un grand chef. Alors je l'ai laissé seul cinq minutes. Cinq minutes, pas plus.",
    ),
  ],
}
