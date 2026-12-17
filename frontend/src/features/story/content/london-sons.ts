import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const sounds: Episode = {
  id: 'london-sons',
  number: 1,
  title: { 'pt-BR': 'Os sons de Londres' },
  place: 'Heathrow',
  situation: 'alfabeto',
  vocabulary: {
    'pt-en': ['T no meio', 'TH th', 'H inicial', 'R final', 'A longo', 'L final', 'O longo', 'W w', 'Ing no fim'],
  },
  steps: [
    tell(
      'plane',
      'Primeiro dia de Julian em Londres. O avião pousa em Heathrow ao meio-dia, e ele sai do portão confiante: com tantos anos de série em inglês, acha que vai tirar de letra.',
    ),
    tell(
      'cafe',
      'Antes do metrô, ele para num café do aeroporto e pede uma água. A moça do caixa responde rápido, com um sotaque que nunca apareceu nas séries.',
    ),
    say('water', 'julian', "Sorry… water? She said wa'er, not water!", 'Desculpa… água? Ela disse “uó-a”, não “uó-ter”!'),
    note(
      't',
      'No meio da palavra, o “t” de Londres some num tranco de garganta: “water” vira “wa’er”, e “bottle” vira “bo’le”.',
    ),
    ask('which-t', {
      speaker: 'julian',
      said: ['Water, please.', 'Água, por favor.'],
      prompt: 'Em qual destas palavras o londrino engole o “t”?',
      answerIn: 'target',
      options: [
        ['tea', 'chá', 'Em “tea” o “t” está no começo, e aí ele soa inteiro.'],
        ['water', 'água'],
        ['ten', 'dez', 'No começo da palavra, o “t” soa normal. Quem some é o do meio.'],
      ],
      cards: ['T no meio'],
    }),
    tell('tube', 'Com a garrafa na mão, Julian desce para o metrô, o Tube. A linha Piccadilly vai direto ao centro, mas a viagem é longa.'),
    say('car', 'julian', 'Car park, this way… Car, without the r. Like “cá”!', 'Estacionamento, por aqui… Car, sem o r. Tipo “cá”!'),
    note(
      'r',
      'A voz dos avisos não pronuncia o “r” do fim da palavra: “car” soa “cá”, “door” soa “dó”. É o inglês britânico padrão.',
    ),
    ask('which-r', {
      speaker: 'julian',
      said: ['Car park.', 'Estacionamento.'],
      prompt: 'Em qual destas palavras o “r” do fim não soa?',
      answerIn: 'target',
      options: [
        ['red', 'vermelho', 'O “r” do começo soa. Quem some é o do fim.'],
        ['train', 'trem', 'Esse “r” vem antes de vogal, então soa.'],
        ['car', 'carro'],
      ],
      cards: ['R final'],
    }),
    tell('lads', 'Na estação seguinte entram dois rapazes de camisa de futebol, falando alto. Julian entende uma palavra em cada três.'),
    say('think', 'julian', 'Did he say “fink”? Oh… think! I fink, you fink.', 'Ele disse “fink”? Ah… think! Eu acho, você acha.'),
    note(
      'th',
      'No sotaque de Londres, o “th” vira “f” ou “v”: “think” sai “fink”, “brother” sai “bruvver”. Daí vem o “bruv”, de irmão.',
    ),
    say('house', 'julian', "And the other one said 'ouse. His house is in the East End.", 'E o outro disse “ouse”. A casa dele fica no East End.'),
    note(
      'h',
      'No East End, o “h” do começo cai: “house” vira “’ouse”, “happy” vira “’appy”. Na escola ensinam com “h”; na rua, ninguém liga.',
    ),
    ask('which-th', {
      speaker: 'julian',
      said: ['I think…', 'Eu acho…'],
      prompt: 'Como “think” costuma sair na boca dos rapazes do metrô?',
      answerIn: 'target',
      options: [
        ['fink', '“fink”'],
        ['sink', '“sink”', 'O “th” de Londres vira “f”, não “s”. E “sink” é pia!'],
        ['tink', '“tink”', 'Esse é o jeito de outros sotaques. Em Londres, o “th” vira “f”.'],
      ],
      cards: ['TH th'],
    }),
    tell('audio', 'O celular vibra: um áudio de um amigo brasileiro que mora em Londres há anos. Ele já fala igual aos locais.'),
    say(
      'nothing',
      'julian',
      "He says: nothing to worry about, just go to Westminster. Nuffin'… nothing!",
      'Ele diz: nada com que se preocupar, é só ir até Westminster. “Nuffin’”… nada!',
    ),
    note(
      'ing',
      'Na rua, o “ing” do fim perde o “g”: “nothing” sai “nuffin’”. E o “o” de “go” sai “gôu”, às vezes quase “gáu”.',
    ),
    ask('which-ing', {
      speaker: 'julian',
      said: ['Nothing to worry about.', 'Nada com que se preocupar.'],
      prompt: 'Qual destas palavras perde o “g” do fim na rua?',
      answerIn: 'target',
      options: [
        ['go', 'ir', '“Go” não tem “ing”. O som dele é o “ôu”.'],
        ['bag', 'bolsa', 'O “g” de “bag” fica. Só o do “ing” cai.'],
        ['nothing', 'nada'],
      ],
      cards: ['Ing no fim'],
    }),
    tell('poster', 'Em Green Park, Julian troca de linha. Num cartaz enorme, a previsão do tempo para os próximos dias.'),
    say('week', 'julian', 'Rain all week. Week… “uík”. The w is just a quick u.', 'Chuva a semana toda. Week… “uík”. O w é só um u rápido.'),
    note('w', 'O “w” soa como um “u” rápido antes da vogal: “week” é “uík”. Nada do “v” de “Wagner”.'),
    tell('bath', 'Do lado, dois turistas discutem se vão a Bath no fim de semana. Um diz “béth”, o outro “báth”, e o segundo ganha.'),
    say('long-a', 'julian', "Bath, with a long a. Like can't: “cánt”.", 'Bath, com o a longo. Como em “can’t”: “cánt”.'),
    note(
      'a',
      'Em palavras como “bath”, “can’t” e “dance”, o “a” de Londres é longo e aberto, como em “pá”. O americano diz “béth”.',
    ),
    ask('which-a', {
      speaker: 'julian',
      said: ['Bath.', 'Bath, a cidade.'],
      prompt: 'Qual destas palavras tem o “a” longo e aberto, como em “pá”?',
      answerIn: 'target',
      options: [
        ['bath', 'banho'],
        ['cat', 'gato', 'Em “cat” o “a” é curto, quase “é”.'],
        ['week', 'semana', '“Week” nem tem “a”: soa “uík”.'],
      ],
      cards: ['A longo'],
    }),
    tell('westminster', 'Westminster, enfim. Julian sobe a escada rolante e sai do metrô. Na calçada, um menino chuta uma bola contra a parede.'),
    say('ball', 'julian', 'Ball… “bóu”. Even the l sounds like a u here. Just like at home!', 'Ball… “bóu”. Até o l soa como u aqui. Igual lá em casa!'),
    note('l', 'No fim da palavra, o “l” de Londres soa quase como “u”, igual ao nosso “Brasil”: “ball” é quase “bóu”.'),
    tell(
      'big-ben',
      'Lá em cima, o Big Ben toca as horas. Julian abre o mapa no celular e entende: o inglês das séries era só o começo.',
    ),
  ],
}
