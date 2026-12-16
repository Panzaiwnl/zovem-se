import shibuya from '../../../assets/scenes/toquio-shibuya.webp'
import type { Episode } from '../types'
import { stepsOf } from './japan-steps'

const { tell, note, say, ask } = stepsOf('pt-BR', 'pt-ja')

/** A draft: a native speaker still has to review the Japanese. */
export const numbers: Episode = {
  id: 'japao-numeros',
  number: 7,
  title: { 'pt-BR': 'Dois bilhetes para Kyoto' },
  place: 'Uma konbini em Shibuya',
  ending: { image: shibuya },
  situation: 'numeros',
  vocabulary: {
    'pt-ja': ['二つ', '三', '百', '円', '六', '千円', '千', '三時半', '何時？', '一', '二', '四', '五', '七', '八', '九', '十', '一つ'],
  },
  steps: [
    tell('konbini', 'Na konbini, Julian pega dois sorvetes de matcha. O caixa fala o preço rápido demais.'),
    say('how-much', 'julian', '二つ、いくら？', 'Quanto são os dois?'),
    say('price', 'kimiko', '三百円が二つで、六百円。', 'Dois de trezentos ienes: seiscentos ienes.'),
    note('hundreds-note', 'As centenas se juntam ao número: "sanbyaku" é trezentos, "roppyaku" é seiscentos. O som muda um pouco, a lógica não.'),
    ask('pay', {
      speaker: 'kimiko',
      said: ['六百円', 'Seiscentos ienes'],
      prompt: 'Quanto Julian tem que pagar?',
      answerIn: 'base',
      options: [
        ['六十円', '60 ienes', '"Hyaku" é cem: "roppyaku" é seiscentos.'],
        ['六百円', '600 ienes'],
        ['六千円', '6.000 ienes', 'Mil seria "sen". Ela disse "hyaku", cem.'],
      ],
      cards: ['六', '百', '円'],
    }),
    say('note', 'julian', '千円で。', 'Com uma nota de mil.'),
    note('tray-note', 'O dinheiro vai na bandejinha do balcão, não na mão do caixa. O troco volta por ela também.'),
    tell('kyoto', 'Na rua, Kimiko conta que volta amanhã para Kyoto. E quer que Julian vá junto.'),
    say('train', 'kimiko', 'あしたの電車、三時半。', 'O trem de amanhã sai às três e meia.'),
    say('what-time', 'julian', '何時？もう一回！', 'Que horas? Mais uma vez!'),
    say('again', 'kimiko', '三時半！', 'Três e meia!'),
    ask('time', {
      speaker: 'kimiko',
      said: ['三時半', 'Três e meia'],
      prompt: 'A que horas sai o trem?',
      answerIn: 'base',
      options: [
        ['三時', 'Às três em ponto', 'Ela disse "han", a meia hora.'],
        ['八時半', 'Às oito e meia', '"San" é três. Oito seria "hatchi".'],
        ['三時半', 'Às três e meia'],
      ],
      cards: ['三時半'],
    }),
    tell('count', 'Julian conta nos dedos, em japonês, para não esquecer nada.'),
    say('one-five', 'julian', '一、二、三、四、五…', 'Um, dois, três, quatro, cinco...'),
    say('six-ten', 'kimiko', '六、七、八、九、十！', 'Seis, sete, oito, nove, dez!'),
    ask('yon', {
      speaker: 'kimiko',
      said: ['四', 'Quatro'],
      prompt: 'Por que quase todo mundo diz "yon", e não "xi", para quatro?',
      answerIn: 'base',
      options: [
        ['四', 'Porque "xi" soa como "morte"'],
        ['四', 'Porque "xi" é só para escrever', 'Os dois existem na fala. O "xi" é evitado porque lembra "morte".'],
        ['四', 'Porque "yon" é mais educado', 'Não é educação: é o som de "xi", igual ao de "morte".'],
      ],
      cards: ['四'],
    }),
    note('four-note', 'Por isso muitos hotéis e hospitais pulam o quarto andar, como alguns prédios pulam o 13.'),
    say('tickets', 'kimiko', '切符、一つ？二つ？', 'Uma passagem? Duas?'),
    say('two', 'julian', '二つ！', 'Duas!'),
    tell('fox', 'A raposinha pula do ombro da Kimiko para o de Julian. Parece que a viagem para Kyoto está decidida.'),
  ],
}
