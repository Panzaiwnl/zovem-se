import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('pt-BR', 'pt-ja')

/** A draft: a native speaker still has to review the Japanese. */
export const greetings: Episode = {
  id: 'japao-cumprimentos',
  number: 3,
  title: { 'pt-BR': 'Bom dia, e que formal!' },
  place: 'Um café perto da estação',
  situation: 'cumprimentos',
  vocabulary: {
    'pt-ja': [
      'おはようございます',
      'おはよう',
      'やあ',
      '元気？',
      '元気だよ',
      'はじめまして',
      'ジュリアンです',
      'よろしくお願いします',
      'よろしくね',
      'ありがとう',
      'おおきに',
      'すみません',
      'じゃあね',
      'またね',
    ],
  },
  steps: [
    tell('cafe', 'No dia seguinte, Julian chega cedo ao café em frente à estação. Kimiko já está lá, com a raposinha cochilando no ombro.', {
      interaction: 'greeting',
    }),
    say('good-morning', 'julian', 'おはようございます！', 'Bom dia!'),
    say('formal', 'kimiko', 'おはよう！ていねいだね。', 'Bom dia! Que formal, hein.'),
    note('ohayo-note', 'Entre amigos, basta "ohayô". O "gozaimass" fica para quem você ainda trata com cerimônia.'),
    say('genki', 'kimiko', 'やあ、元気？', 'E aí, tudo bem?'),
    ask('reply', {
      speaker: 'kimiko',
      said: ['元気？', 'Tudo bem?'],
      prompt: 'Como Julian responde, no tom dela?',
      answerIn: 'target',
      options: [
        ['おやすみ', 'Boa noite!', '"Oyasumi" é o boa-noite de quem vai dormir, e ainda é de manhã.'],
        ['元気だよ', 'Tô bem!'],
        ['はじめまして', 'Muito prazer.', 'Esse é só para a primeira vez, e eles já se conhecem desde ontem.'],
      ],
      cards: ['元気だよ'],
    }),
    say('fine', 'julian', '元気だよ！', 'Tô bem!'),
    tell('friend', 'Um amigo da Kimiko chega para o café. Ela apresenta Julian.'),
    say('this-is', 'kimiko', 'こちらはジュリアン。', 'Este é o Julian.'),
    say('introduce', 'julian', 'はじめまして。ジュリアンです。よろしくお願いします。', 'Muito prazer. Sou o Julian. É um prazer conhecer você.'),
    note('intro-note', 'É a apresentação completa: "hajimemashite", o nome com "desu" e "yoroshiku onegaishimasu", com uma leve inclinação.'),
    say('relax', 'kimiko', 'よろしくね、でいいよ！', 'Pode ser só "yoroshiku ne"!'),
    ask('yoroshiku', {
      speaker: 'kimiko',
      said: ['よろしくね', 'Prazer!'],
      prompt: 'Quando "yoroshiku ne" cai bem?',
      answerIn: 'base',
      options: [
        ['よろしくね', 'Com o chefe, no primeiro dia', 'Com o chefe vai a versão completa, "yoroshiku onegaishimasu".'],
        ['よろしくね', 'Na hora de ir embora, à noite', 'Ele fecha uma apresentação. Para ir embora, é "jaa ne" ou "mata ne".'],
        ['よろしくね', 'Com gente da mesma idade, num clima solto'],
      ],
      cards: ['よろしくね'],
    }),
    tell('coffee', 'O garçom traz os cafés. Julian quer agradecer.'),
    say('thanks', 'julian', 'ありがとう！', 'Obrigado!'),
    say('ookini', 'kimiko', 'おおきに！', 'Valeu!'),
    ask('kyoto', {
      speaker: 'kimiko',
      said: ['おおきに', 'Valeu!'],
      prompt: 'O que Kimiko disse com "ôkini"?',
      answerIn: 'base',
      options: [
        ['おおきに', 'Obrigada, do jeito de Kyoto'],
        ['おおきに', 'Até logo', 'Não é despedida: é o obrigado de Kyoto e de Osaka.'],
        ['おおきに', 'Que grande!', 'Parece "ôkii", grande, mas é o obrigado de Kyoto.'],
      ],
      cards: ['おおきに'],
    }),
    note('ookini-note', 'Kimiko é de Kyoto, e lá se agradece com "ôkini". Em Tóquio, quem ouve já sabe de onde ela veio.'),
    tell('bump', 'Julian se levanta rápido e esbarra na mesa do lado.'),
    say('sorry', 'julian', 'すみません！', 'Desculpe!'),
    note('sumimasen-note', 'Com estranhos, "sumimasen". O "gomen ne" fica para os amigos.'),
    tell('later', 'Depois do café, cada um segue seu caminho. Combinam de se ver à noite.'),
    say('bye', 'kimiko', 'じゃあね！またね！', 'Tchau! Até mais!'),
    say('see-you', 'julian', 'またね！', 'Até mais!'),
  ],
}
