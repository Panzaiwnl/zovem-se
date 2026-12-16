import shibuya from '../../../assets/scenes/toquio-shibuya.webp'
import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('pt-BR', 'pt-ja')

/** A draft: a native speaker still has to review the Japanese. */
export const transport: Episode = {
  id: 'japao-transporte',
  number: 5,
  title: { 'pt-BR': 'Perdido em Shibuya' },
  place: 'Shibuya',
  ending: { image: shibuya },
  situation: 'transporte',
  vocabulary: {
    'pt-ja': ['迷った', '地下鉄', '駅', '電車', '渋谷まで', '次の駅', '乗り換え', '駅はどこですか？', 'まっすぐ', '右', '左', '遠い？', '近い', 'タクシー', 'バス', '切符'],
  },
  steps: [
    tell('saturday', 'No sábado, Kimiko marca com Julian no cruzamento de Shibuya. Ele vai sozinho, de metrô. Vinte minutos depois, o celular dela toca.'),
    say('lost', 'julian', 'もしもし、キミコ？迷った…', 'Alô, Kimiko? Me perdi...'),
    say('where', 'kimiko', '今、どこ？', 'Onde você está agora?'),
    say('station', 'julian', '地下鉄の駅。どの駅か、わからない！', 'Numa estação de metrô. Não sei qual!'),
    say('train', 'kimiko', '大丈夫！電車で渋谷まで。', 'Tudo bem! Pega o trem até Shibuya.'),
    note('made-note', '"Made" quer dizer "até". Com ele, você diz o destino ao taxista ou ao funcionário da estação.'),
    say('change', 'kimiko', '次の駅で乗り換え。', 'Na próxima estação, faz baldeação.'),
    ask('norikae', {
      speaker: 'kimiko',
      said: ['乗り換え', 'Baldeação'],
      prompt: 'O que Julian precisa fazer na próxima estação?',
      answerIn: 'base',
      options: [
        ['乗り換え', 'Comprar outro bilhete', '"Norikae" é trocar de linha, e o mesmo bilhete costuma valer.'],
        ['乗り換え', 'Trocar de linha'],
        ['乗り換え', 'Descer e pegar um táxi', 'Ela falou de "norikae": trocar de trem, não de transporte.'],
      ],
      cards: ['乗り換え'],
    }),
    tell('exit', 'Julian chega a Shibuya, mas sai pela saída errada. Ele para uma senhora na calçada.'),
    say('ask-way', 'julian', 'すみません、駅はどこですか？', 'Com licença, onde fica a estação?'),
    tell('lady', 'A senhora explica com calma, apontando. Julian repete para não esquecer.'),
    say('repeat', 'julian', 'まっすぐ、右…ですね。', 'Em frente, depois à direita... certo.'),
    note('repeat-note', 'Repetir o caminho em voz alta é normal. Se você entendeu errado, quem explicou corrige.'),
    say('doubt', 'kimiko', '右？左じゃない？', 'À direita? Não é à esquerda?'),
    ask('left', {
      speaker: 'kimiko',
      said: ['右？左じゃない？', 'À direita? Não é à esquerda?'],
      prompt: 'Kimiko desconfia do caminho. Para que lado ela acha que é?',
      answerIn: 'base',
      options: [
        ['右', 'Para a direita', '"Migi" foi o que a senhora disse. Kimiko acha que é "hidari".'],
        ['まっすぐ', 'Sempre em frente', '"Massugu" foi só o começo do caminho.'],
        ['左', 'Para a esquerda'],
      ],
      cards: ['右', '左'],
    }),
    say('far', 'julian', '遠い？', 'É longe?'),
    say('near', 'kimiko', 'ううん、近い！もう見えるよ。', 'Não, é perto! Já dá para te ver.'),
    tell('crossing', 'Julian atravessa o cruzamento no meio de centenas de pessoas. Do outro lado, a raposinha é a primeira a vê-lo.', {
      picture: { image: shibuya },
    }),
    note('crossing-note', 'Quando o sinal abre, até mil pessoas cruzam juntas. E quase ninguém esbarra em ninguém.'),
    say('walk', 'kimiko', 'タクシーより、バスより、歩くのがいちばん！', 'Melhor que táxi, melhor que ônibus: andar a pé!'),
    say('ticket', 'kimiko', '切符、まだある？', 'Ainda tem o bilhete?'),
    say('yes', 'julian', 'うん、ある！', 'Tenho, sim!'),
  ],
}
