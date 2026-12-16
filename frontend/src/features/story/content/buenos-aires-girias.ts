import type { Episode } from '../types'
import { ask, note, say, tell } from './buenos-aires-steps'

/** A draft: a native speaker still has to review the Spanish. */
export const slang: Episode = {
  id: 'buenos-aires-girias',
  number: 4,
  title: { 'pt-BR': 'Dicionário de Facundo' },
  place: 'Palermo',
  situation: 'girias',
  vocabulary: {
    'pt-es': ['Boludo', 'Pibe', 'Chabón', 'Guita', 'No tengo un mango', 'Laburo', 'Posta', 'Re lindo', '¡Qué copado!', 'Zarpado', 'Una bocha', 'Me da fiaca', 'Al toque', 'Trucho'],
  },
  steps: [
    tell(
      'saturday',
      'Sábado em Palermo. Facundo leva Julian para andar pelas ruas cheias de grafite e brechós. E fala sem parar, com gíria em cada frase.',
    ),
    say('boludo', 'facundo', '¡Boludo, llegaste! Pensé que te habías perdido.', 'Mano, você chegou! Achei que tinha se perdido.'),
    note(
      'boludo-note',
      '“Boludo” quer dizer “bobo”, mas entre amigos virou “mano”, “cara”. O tom manda: dito com raiva a um estranho, é ofensa.',
    ),
    ask('what-boludo', {
      speaker: 'facundo',
      said: ['¡Boludo, llegaste!', 'Mano, você chegou!'],
      prompt: 'Facundo está bravo com o Julian?',
      answerIn: 'base',
      options: [
        ['Sí, le dice tonto.', 'Sim, está chamando ele de bobo.', 'Entre amigos, “boludo” é carinho, quase um “mano”.'],
        ['No, es un saludo de amigos.', 'Não, é um cumprimento entre amigos.'],
        ['No, le pregunta el nombre.', 'Não, está perguntando o nome.', 'Ele não perguntou nada: só cumprimentou.'],
      ],
      cards: ['Boludo'],
    }),
    say('mural', 'julian', '¡Mirá ese mural! Re lindo.', 'Olha aquele mural! Muito bonito.'),
    say('copado', 'facundo', '¡Qué copado! Lo pintó un pibe del barrio.', 'Que legal! Quem pintou foi um garoto do bairro.'),
    note('re-note', '“Re” na frente de qualquer palavra é “muito”: “re lindo”, “re caro”, “re bien”. E “pibe” é garoto.'),
    tell('shop', 'Num brechó, Julian acha uma jaqueta de couro. O vendedor jura que é italiana.'),
    say('trucho', 'facundo', 'Esto es trucho, chabón. Mirá la etiqueta.', 'Isso é falso, cara. Olha a etiqueta.'),
    ask('what-trucho', {
      speaker: 'facundo',
      said: ['Esto es trucho, chabón.', 'Isso é falso, cara.'],
      prompt: 'O que o Facundo disse da jaqueta?',
      answerIn: 'base',
      options: [
        ['Es cara.', 'É cara.', '“Caro” seria “cara”. “Trucho” é falso, pirata.'],
        ['Es trucho.', 'É falsa.'],
        ['Es linda.', 'É bonita.', 'Isso seria “re linda”. “Trucho” é falsificado.'],
      ],
      cards: ['Trucho'],
    }),
    note('trucho-note', '“Trucho” é tudo o que é falsificado: roupa, documento, até sorriso. Concorda com a coisa: uma jaqueta “trucha”.'),
    say('money', 'julian', 'Igual no tengo un mango.', 'De qualquer jeito, não tenho um tostão.'),
    say('guita', 'facundo', 'Nadie tiene guita, boludo. Por eso laburo los domingos.', 'Ninguém tem grana, cara. Por isso eu trabalho aos domingos.'),
    ask('what-guita', {
      speaker: 'facundo',
      said: ['Nadie tiene guita.', 'Ninguém tem grana.'],
      prompt: 'Como o Julian diria que está sem dinheiro nenhum?',
      answerIn: 'target',
      options: [
        ['No tengo un mango.', 'Não tenho um tostão.'],
        ['Tengo una bocha.', 'Tenho um monte.', '“Una bocha” é “um monte”. É o contrário!'],
        ['Me da fiaca.', 'Me dá preguiça.', '“Me da fiaca” é preguiça, não falta de dinheiro.'],
      ],
      cards: ['No tengo un mango', 'Guita'],
    }),
    note('laburo-note', '“Laburo” é trabalho, e “laburar”, trabalhar. Vem do italiano “lavoro”, dos avós de meio mundo em Buenos Aires.'),
    tell('walk', 'Já é tarde, e o bar que o Facundo quer mostrar fica a vinte quadras.'),
    say('fiaca', 'julian', 'Me da fiaca caminar tanto. ¿Tomamos el bondi?', 'Me dá preguiça andar tanto. Pegamos o ônibus?'),
    say('toque', 'facundo', 'Dale, pasa uno al toque. Hay una bocha.', 'Beleza, passa um na hora. Tem um monte.'),
    ask('what-toque', {
      speaker: 'facundo',
      said: ['Pasa uno al toque.', 'Passa um na hora.'],
      prompt: 'Quando vai passar o ônibus?',
      answerIn: 'base',
      options: [
        ['Al toque.', 'Já, na hora.'],
        ['A la noche.', 'À noite.', '“Al toque” é já, imediatamente.'],
        ['Mañana.', 'Amanhã.', '“Al toque” é agora mesmo, não amanhã.'],
      ],
      cards: ['Al toque'],
    }),
    say('posta', 'julian', '¿Posta? ¡Qué zarpado!', 'Sério? Que exagero!'),
    note('posta-note', '“¿Posta?” é “sério?”, “de verdade?”. E “zarpado” é tudo o que passa da conta, para o bem ou para o mal.'),
    say('learning', 'facundo', 'Ya hablás como un porteño, chabón.', 'Você já fala como um portenho, cara.'),
  ],
}
