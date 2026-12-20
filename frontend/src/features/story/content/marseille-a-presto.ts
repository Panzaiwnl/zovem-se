import place from '../../../assets/scenes/marseille-despedida.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './marseille-steps'

/** A draft: native speakers still have to review the French and the Portuguese. */
export const aPresto: Episode = {
  id: 'marseille-18',
  number: 18,
  title: { 'pt-BR': 'Uma amizade entre culturas', 'fr-FR': 'Une amitié entre deux cultures' },
  place: 'Vieux-Port',
  picture: { image: place },
  situation: 'a_presto',
  vocabulary: {
    'pt-fr': [
      'Tu veux goûter ?',
      'Je suis ému.',
      'À notre amitié !',
      'Santé !',
      'Merci pour tout, mon ami.',
      "J'ai beaucoup appris avec toi.",
      'Tu vas me manquer.',
      "C'est pour toi.",
      'Bon voyage !',
      'Donne-moi des nouvelles.',
      'On se voit à Rio !',
    ],
    'fr-pt': [
      'Quer provar?',
      'Tô emocionado.',
      'À nossa amizade!',
      'Saúde!',
      'Obrigado por tudo, meu amigo.',
      'Eu aprendi muito com você.',
      'Vou sentir saudade de você.',
      'É pra você.',
      'Boa viagem!',
      'Me dá notícias.',
      'A gente se vê no Rio!',
    ],
  },
  steps: [
    tell(
      'last-evening',
      'A surpresa era uma mesa comprida no meio da rua, com o bairro inteiro sentado. O feirante, o primo, o senhor do cachecol. E, no meio, um prato que eu conhecia.',
      "J'avais passé l'après-midi à préparer ma surprise, avec l'aide de la voisine. Une grande table dans la rue, tout le quartier, et au milieu, mon premier plat brésilien.",
    ),
    say('dish', 'remy', "J'ai préparé une farofa. Tu veux goûter ?", 'Eu preparei uma farofa. Quer provar?'),
    say('moved', 'julian', "Je suis ému. C'est comme chez moi !", 'Tô emocionado. É igual lá em casa!'),
    say('toast', 'remy', 'Levez vos verres ! À notre amitié !', 'Levantem os copos! À nossa amizade!'),
    say('cheers', 'julian', 'Santé !', 'Saúde!'),
    note(
      'toast-f',
      'No brinde, olhe nos olhos de cada pessoa: na França, desviar o olhar dá azar, dizem. E “à” aqui é “a”: “à notre amitié”, à nossa amizade.',
      'Au Brésil, « saúde » sert à trinquer, et aussi à dire « à tes souhaits ». Entre amis, on entend « tim-tim », le bruit des verres.',
    ),
    say('speech', 'remy', 'Un discours ! Un discours !', 'Discurso! Discurso!'),
    ask('thanks', 'pt-fr', {
      speaker: 'remy',
      said: ['Vas-y, Julian, dis quelque chose !', 'Vai, Julian, fala alguma coisa!'],
      prompt: 'Agradeça por tudo, como um amigo.',
      options: [
        ['Merci pour tout, mon ami.', 'Obrigado por tudo, meu amigo.'],
        ["L'addition, mon ami.", 'A conta, meu amigo.', 'Isso pede a conta. Num jantar de despedida?'],
        ['Je suis perdu, mon ami.', 'Eu tô perdido, meu amigo.', 'Isso foi no primeiro dia! Hoje você já conhece tudo.'],
      ],
      cards: ['Merci pour tout, mon ami.'],
    }),
    ask('thanks-pt', 'fr-pt', {
      speaker: 'julian',
      said: ['À toi, Rémy. En portugais !', 'Agora você, Rémy. Em português!'],
      prompt: 'Remercie-le pour tout, comme un ami.',
      options: [
        ["L'addition, mon ami.", 'A conta, meu amigo.', "« A conta », c'est l'addition. À un dîner d'adieu ?"],
        ['Merci pour tout, mon ami.', 'Obrigado por tudo, meu amigo.'],
        ['Je suis perdu, mon ami.', 'Eu tô perdido, meu amigo.', "Ça, c'était Julian, le premier jour !"],
      ],
      cards: ['Obrigado por tudo, meu amigo.'],
    }),
    say('learned', 'julian', "J'ai beaucoup appris avec toi.", 'Eu aprendi muito com você.'),
    say('also', 'remy', 'Moi aussi. Tu vas me manquer.', 'Eu também. Vou sentir saudade de você.'),
    tell(
      'port',
      'Na manhã seguinte, fomos a pé até o porto. Era o mesmo lugar do primeiro dia, os mesmos barcos. Só que agora eu sabia o nome das ruas.',
      "Le lendemain, on a marché jusqu'au port, là où je l'avais trouvé avec son plan à l'envers. Cette fois, c'est lui qui a renseigné une touriste perdue.",
    ),
    say('gift', 'julian', "Tiens, c'est pour toi.", 'Toma, é pra você.'),
    say('map', 'remy', "Ton plan ! Tu n'en as plus besoin ?", 'O seu mapa! Você não precisa mais dele?'),
    say('home', 'julian', "Non. Marseille, c'est un peu chez moi.", 'Não. Marselha já é um pouco minha casa.'),
    say('trip', 'remy', 'Bon voyage ! Donne-moi des nouvelles.', 'Boa viagem! Me dá notícias.'),
    ask('last', 'pt-fr', {
      speaker: 'remy',
      said: ['À bientôt, mon ami !', 'Até logo, meu amigo!'],
      prompt: 'Última fala. Diga que vocês se veem no Rio.',
      options: [
        ['On se voit à Rio !', 'A gente se vê no Rio!'],
        ['On se voit hier !', 'A gente se vê ontem!', '“Hier” é ontem. Só com uma máquina do tempo.'],
        ['Ça coûte combien ?', 'Quanto custa?', 'Isso é do mercado. A amizade é de graça!'],
      ],
      cards: ['On se voit à Rio !'],
    }),
    ask('last-pt', 'fr-pt', {
      speaker: 'julian',
      said: ['À bientôt, mon ami !', 'Até logo, meu amigo!'],
      prompt: 'Dernière réplique. Dis que vous vous verrez à Rio.',
      options: [
        ['On se voit hier !', 'A gente se vê ontem!', '« Ontem » veut dire hier. Il faudrait une machine à remonter le temps.'],
        ['On se voit à Rio !', 'A gente se vê no Rio!'],
        ['Ça coûte combien ?', 'Quanto custa?', "Ça, c'était au marché. L'amitié est gratuite !"],
      ],
      cards: ['A gente se vê no Rio!'],
    }),
    tell(
      'end',
      'Do barco, ainda vi o Rémy acenando com a colher de pau. Cheguei perdido e fui embora com um amigo, uma receita e uma língua nova. Au revoir, Marseille.',
      "J'ai agité ma cuillère en bois jusqu'à ce que le bateau disparaisse. Puis j'ai ouvert mon bistrot et j'ai écrit sur l'ardoise : « Prato do dia: farofa ». Rio, j'arrive.",
    ),
  ],
}
