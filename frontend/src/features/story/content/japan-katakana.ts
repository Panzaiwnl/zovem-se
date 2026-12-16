import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('pt-BR', 'pt-ja')

/** A draft: a native speaker still has to review the Japanese. */
export const katakana: Episode = {
  id: 'japao-katakana',
  number: 2,
  title: { 'pt-BR': 'Um cardápio de palavras conhecidas' },
  place: 'Um café na estação',
  situation: 'katakana',
  vocabulary: {
    'pt-ja': ['コ ko', 'ケ ke', 'ア a', 'ン n', 'ラ ra', 'ル ru', 'チ chi', 'ト to', 'サ sa', 'テ te', 'シ shi', 'ホ ho', 'カ ka'],
  },
  steps: [
    tell('cafe', 'Antes de se despedirem, Kimiko leva Julian a um café dentro da estação. O cardápio na parede está cheio de letras retas, cheias de pontas.'),
    say('menu', 'julian', 'これも、ひらがな？', 'Isto também é hiragana?', { interaction: 'thinking' }),
    say('katakana', 'kimiko', 'ううん、カタカナ。', 'Não, é katakana.', { interaction: 'explaining' }),
    note('katakana-note', 'O katakana tem os mesmos sons do hiragana, com outro traço. Ele escreve as palavras que vieram de fora, e muitas você já conhece.'),
    say('coffee', 'kimiko', 'コーヒー、ケーキ、アイス。', 'Café, bolo, sorvete.', { interaction: 'explaining' }),
    ask('long', {
      speaker: 'kimiko',
      said: ['コーヒー', 'Café'],
      prompt: 'O que o traço ー faz em コーヒー?',
      answerIn: 'base',
      options: [
        ['コーヒー', 'Separa as sílabas', 'Ele não separa nada: estica a vogal de antes, "koohii".'],
        ['コーヒー', 'Estica a vogal de antes: "koohii"'],
        ['コーヒー', 'Indica uma pausa', 'A pausa é o ッ pequeno. O ー deixa a vogal mais longa.'],
      ],
      cards: ['コ ko'],
    }),
    say('bread', 'kimiko', 'それから、パン。', 'E também pão.'),
    say('pao', 'julian', 'パン？「pão」？', 'Pan? Tipo "pão"?'),
    say('portugal', 'kimiko', 'そう！ポルトガルから来たことば。', 'Isso! É uma palavra que veio de Portugal.'),
    note('pan-note', '"Pan" chegou com os portugueses no século 16, junto com "tabako" e "botan", botão.'),
    ask('n', {
      speaker: 'kimiko',
      said: ['パン', 'Pão'],
      prompt: 'Qual destas letras é o ン, de パン?',
      answerIn: 'base',
      options: [
        ['ソ', 'ソ, com o traço descendo de cima', 'Essa é "so". No ン, o traço longo sobe de baixo.'],
        ['ン', 'ン, com o traço subindo de baixo'],
        ['シ', 'シ, com três traços', 'Essa é "shi". O ン tem só dois traços.'],
      ],
      cards: ['ン n'],
    }),
    tell('more', 'Julian começa a ler a parede sozinho, devagar, sílaba por sílaba.'),
    say('read', 'julian', 'ラーメン、ビール、チーズ、トマト！', 'Lámen, cerveja, queijo, tomate!'),
    say('wow', 'kimiko', 'じょうず！', 'Mandou bem!'),
    note('loan-note', 'Muitas palavras vêm do inglês, mas o som se adapta: "biiru" é cerveja, de "beer". Lendo em voz alta, você reconhece.'),
    say('tv', 'kimiko', 'テレビで、サッカー！', 'Futebol na televisão!'),
    say('soccer', 'julian', 'サッカー！ブラジル！', 'Futebol! Brasil!'),
    ask('shi-tsu', {
      speaker: 'kimiko',
      said: ['タクシー', 'Táxi'],
      prompt: 'Na placa lá fora está escrito タクシー. Qual letra soa "xi"?',
      answerIn: 'base',
      options: [
        ['ツ', 'ツ, com os tracinhos em pé', 'Essa é "tsu". Os tracinhos do シ ficam mais deitados.'],
        ['シ', 'シ, com os tracinhos deitados'],
        ['ン', 'ン, com dois traços', 'Essa é "n", como em パン.'],
      ],
      cards: ['シ shi'],
    }),
    note('shi-note', 'シ e ツ são a dupla mais confusa do katakana. Até japonês escreve torto às vezes.'),
    say('hotel', 'julian', 'タクシーで、ホテル。', 'De táxi para o hotel.'),
    say('camera', 'kimiko', 'カメラ、だして！', 'Pega a câmera!'),
    tell('photo', 'Os dois tiram uma foto com a raposinha, que sai de olhos fechados. Combinam de tomar café juntos amanhã cedo.'),
  ],
}
