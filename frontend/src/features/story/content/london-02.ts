import tube from '../../../assets/scenes/london-metro.webp'
import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const mindTheGap: Episode = {
  id: 'london-02',
  number: 12,
  title: {
    'pt-BR': 'Mind the gap',
  },
  place: 'Camden',
  picture: { image: tube, from: 8 },
  situation: 'transporte',
  vocabulary: {
    'pt-en': [
      "Where's the bus stop?",
      'Does this bus go to the city centre?',
      'A single to Victoria, please.',
      'How much is a ticket?',
      'Could you stop here, please?',
      'Could you call me a cab?',
      "Where's the nearest Tube station?",
      "I'm lost.",
    ],
  },
  steps: [
    tell(
      'camden',
      'Archie convidou Julian para conhecer Camden, o bairro dos mercados e das lojas malucas. Hoje ele quer provar que já se vira sozinho.',
    ),
    ask('where-tube', {
      speaker: 'archie',
      said: ['Shall we take the Tube?', 'Vamos de metrô?'],
      prompt: 'Ajude o Julian a perguntar onde fica a estação.',
      answerIn: 'target',
      options: [
        ["Where's the nearest chemist?", 'Onde fica a farmácia mais perto?', '“Chemist” é farmácia. Ele quer a estação de metrô.'],
        ['Can I try it on?', 'Posso provar?', 'Isso é para provar roupa. Ele quer a estação de metrô.'],
        ["Where's the nearest Tube station?", 'Onde fica a estação de metrô mais perto?'],
      ],
      cards: ["Where's the nearest Tube station?"],
    }),
    say('oyster', 'archie', 'Just round the corner. Have you got an Oyster card?', 'Logo ali. Você tem um Oyster?'),
    note(
      'oyster-note',
      'O Oyster é o cartão do transporte de Londres. Também dá para pagar encostando o cartão do banco na catraca.',
    ),
    say('ticket', 'julian', "I haven't. How much is a ticket?", 'Não tenho. Quanto é a passagem?'),
    say(
      'ticket-price',
      'archie',
      'On paper? Far too much. Just tap your bank card, like a proper Londoner.',
      'Em papel? Caro demais. Só encosta o cartão do banco, como um londrino de verdade.',
    ),
    tell('gap', 'Na plataforma, a voz repete: “Mind the gap”. Julian repete junto, imitando o sotaque: desde a noite do ônibus, virou piada entre os dois.'),
    say('gap-means', 'archie', 'Very good. Now do actually mind it, mate.', 'Muito bem. Agora toma cuidado de verdade, amigo.'),
    tell(
      'camden-day',
      'A tarde em Camden passa voando: o canal, os barcos coloridos, as barracas de comida. Julian olha cada vitrine e promete voltar no sábado, com mais tempo e mais dinheiro.',
    ),
    say(
      'must-dash',
      'archie',
      "I'm afraid I must dash. Nan's expecting me for supper.",
      'Infelizmente preciso ir correndo. Minha avó me espera para o jantar.',
    ),
    say(
      'bus-stop',
      'julian',
      "No worries. I'll take the bus back. I want to see the city from the top deck. Where's the bus stop?",
      'Tranquilo. Eu volto de ônibus. Quero ver a cidade do andar de cima. Onde fica o ponto de ônibus?',
    ),
    say('walk-you', 'archie', "Just across the road. I'll walk you there.", 'Logo ali do outro lado da rua. Eu te levo até lá.'),
    tell('alone', 'No ponto, chega um ônibus vermelho de dois andares. Julian vai voltar sozinho e quer ter certeza da direção.'),
    ask('ask-driver', {
      speaker: 'archie',
      said: ['Ask the driver, go on!', 'Pergunta pro motorista, vai!'],
      prompt: 'O que o Julian pergunta?',
      answerIn: 'target',
      options: [
        ['Does this bus go to the city centre?', 'Esse ônibus vai pro centro?'],
        ['What time do you finish work?', 'Que horas você sai do trabalho?', 'Isso pergunta do trabalho do motorista. Ele quer saber a direção.'],
        ["I'm a student.", 'Sou estudante.', 'Isso é “sou estudante”. Ele quer saber a direção.'],
      ],
      cards: ['Does this bus go to the city centre?'],
    }),
    say('call-me', 'archie', 'If you get lost, just ring me.', 'Se você se perder, é só me ligar.'),
    tell(
      'asleep',
      'Julian sobe para o andar de cima, senta na frente e… dorme. Acorda com o ônibus vazio, numa rua que nunca viu. Ele corre até o motorista.',
    ),
    say('stop-here', 'julian', 'Could you stop here, please?', 'Pode parar aqui, por favor?'),
    tell('end-of-line', 'O motorista ri. É o ponto final: o ônibus já parou faz cinco minutos. Julian desce e liga para o Archie.'),
    ask('say-lost', {
      speaker: 'archie',
      said: ['Hello, Julian? Is everything all right?', 'Alô, Julian? Está tudo bem?'],
      prompt: 'Como o Julian diria que está perdido?',
      answerIn: 'target',
      options: [
        ["I've got a meeting.", 'Tenho uma reunião.', 'Isso é “tenho uma reunião”.'],
        ["I'm lost.", 'Estou perdido.'],
        ["I'm a student.", 'Sou estudante.', 'Isso é “sou estudante”.'],
      ],
      cards: ["I'm lost."],
    }),
    say(
      'cab-idea',
      'julian',
      "Maybe I'll ask in that shop: “Could you call me a cab?”",
      'Talvez eu peça naquela loja: “Pode me chamar um táxi?”',
    ),
    say(
      'cab-price',
      'archie',
      "A black cab from there? You'd be skint for a month. Is there a station nearby?",
      'Um táxi preto daí? Você ia ficar duro por um mês. Tem alguma estação por perto?',
    ),
    note('cab-note', 'O táxi preto de Londres, o “black cab”, é ótimo e caro. Trem e ônibus saem bem mais em conta.'),
    tell('station', 'Tem: uma estaçãozinha de trem, com um guichê e um funcionário. O hostel do Julian fica perto de Victoria.'),
    ask('buy-single', {
      speaker: 'archie',
      said: ['Ask for a single. Not a return.', 'Pede só ida. Não ida e volta.'],
      prompt: 'O que o Julian diz no guichê?',
      answerIn: 'target',
      options: [
        ['A single to Victoria, please.', 'Uma passagem só de ida para Victoria, por favor.'],
        ['A return to Victoria, please.', 'Uma ida e volta para Victoria, por favor.', '“Return” é ida e volta. Ele só quer ir.'],
        ['A pint of lager, please.', 'Uma caneca de lager, por favor.', 'Isso é no pub, não na estação.'],
      ],
      cards: ['A single to Victoria, please.'],
    }),
    note('single-note', '“Single” é só ida e “return” é ida e volta. Na Inglaterra, “return” às vezes custa quase o mesmo que a ida.'),
    say('cheers', 'julian', 'Cheers, mate!', 'Valeu, amigo!'),
    say(
      'map',
      'archie',
      'Next time, I shall draw you a map. A proper one, on paper.',
      'Da próxima vez, eu desenho um mapa para você. Um de verdade, no papel.',
    ),
  ],
}
