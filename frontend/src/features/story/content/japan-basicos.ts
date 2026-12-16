import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('pt-BR', 'pt-ja')

/** A draft: a native speaker still has to review the Japanese. */
export const basics: Episode = {
  id: 'japao-basicos',
  number: 4,
  title: { 'pt-BR': 'Fala devagar!' },
  place: 'Um izakaya pequeno',
  situation: 'basicos',
  vocabulary: {
    'pt-ja': [
      'わかった',
      'ううん',
      'わからない',
      'ゆっくり話して',
      'もう一回',
      '何？',
      'どこ？',
      'いつ？',
      '誰？',
      'なんで？',
      'はい',
      'これ',
      '大丈夫',
      'ほんま？',
      'ちょっと待って',
    ],
  },
  steps: [
    tell('izakaya', 'À noite, os dois se encontram num izakaya, um barzinho de comida. Kimiko abre o caderninho: hoje a aula é de palavras que salvam qualquer conversa.', {
      interaction: 'explaining',
    }),
    say('got-it', 'kimiko', 'わかった？', 'Entendeu?', { interaction: 'explaining' }),
    say('no', 'julian', 'ううん、わからない。', 'Não, não entendi.', { interaction: 'thinking' }),
    note('no-note', 'Entre amigos, o "não" é "uun", balançando a cabeça. O "iie" do livro soa duro na conversa.'),
    say('slowly', 'julian', 'ゆっくり話して！', 'Fala devagar!'),
    say('again', 'kimiko', 'いいよ。もう一回。', 'Tá bom. Mais uma vez.', { interaction: 'explaining' }),
    ask('repeat', {
      speaker: 'kimiko',
      said: ['もう一回', 'Mais uma vez'],
      prompt: 'Julian ainda não entendeu. Como ele pede para ela repetir?',
      answerIn: 'target',
      options: [
        ['いくら？', 'Quanto custa?', '"Ikura" é para perguntar preço.'],
        ['これ', 'Isto aqui', '"Kore" aponta para uma coisa. Não pede para repetir.'],
        ['もう一回', 'Mais uma vez'],
      ],
      cards: ['もう一回'],
    }),
    tell('questions', 'Ela aponta as perguntas do caderno, uma por uma.', { interaction: 'explaining' }),
    say('what-where', 'kimiko', '何？どこ？いつ？誰？', 'O quê? Onde? Quando? Quem?', { interaction: 'explaining' }),
    say('why', 'julian', 'なんで？', 'Por quê?'),
    say('yes', 'kimiko', 'はい、それも。', 'Isso, essa também.'),
    note('questions-note', 'Sozinhas, com a voz de pergunta, elas já funcionam. Com estranhos, junte "dess ka": "doko dess ka?".'),
    tell('plate', 'O garçom deixa na mesa um pratinho que ninguém pediu.'),
    say('this', 'julian', 'これ、何？', 'Isso aqui, o que é?'),
    say('free', 'kimiko', 'お通しだよ。大丈夫、みんなに出るの。', 'É a entradinha. Tudo bem, todo mundo ganha.'),
    note('otoshi-note', 'No izakaya, a entradinha chega sozinha e entra na conta. Faz parte, ninguém reclama.'),
    ask('no-thanks', {
      speaker: 'kimiko',
      said: ['お水、もっと？', 'Mais água?'],
      prompt: 'O garçom oferece mais água, e Julian não quer. O que ele diz?',
      answerIn: 'target',
      options: [
        ['なんで？', 'Por quê?', 'Soa como se ele desconfiasse do garçom.'],
        ['大丈夫です', 'Não precisa, obrigado'],
        ['いくら？', 'Quanto custa?', 'A água é de graça. E ele só quer recusar: "daijoubu" faz isso com educação.'],
      ],
      cards: ['大丈夫'],
    }),
    tell('fox-story', 'Kimiko conta que a raposinha já subiu no telhado de um templo inteiro, em Kyoto.'),
    say('really', 'julian', 'ほんま？', 'Sério?'),
    say('kyoto', 'kimiko', 'ほんま！それ、京都の言葉だよ。', 'Sério! Ei, isso é do jeito de Kyoto.'),
    note('honma-note', 'Julian pegou o "honma" dela: é o "sério?" de Kyoto e Osaka. Em Tóquio, diriam "hontô?".'),
    tell('phone', 'Ela olha o celular e dá um pulo.'),
    say('wait', 'kimiko', 'ちょっと待って！もう電車の時間！', 'Peraí! Já é hora do trem!'),
    say('ok', 'julian', 'わかった！じゃあね！', 'Fechou! Tchau!'),
  ],
}
