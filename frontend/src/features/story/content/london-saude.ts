import type { Episode } from '../types'
import { ask, note, say, tell } from './london-steps'

/** A draft: a native speaker still has to review the English. */
export const poorly: Episode = {
  id: 'london-saude',
  number: 14,
  title: { 'pt-BR': 'I feel a bit poorly' },
  place: 'Euston',
  situation: 'saude',
  vocabulary: {
    'pt-en': [
      'I feel a bit poorly.',
      "I've got a headache.",
      "Where's the nearest chemist?",
      'I need to see a doctor.',
      "I'm allergic to penicillin.",
      'Have you got anything for a cold?',
      'It hurts here.',
      "I've got a temperature.",
    ],
  },
  steps: [
    tell(
      'stairs',
      'Segunda de manhã, na estação de Euston. Julian está atrasado e desce a escada do Tube correndo, de dois em dois degraus. Archie, atrás, avisa que em Londres não se corre na escada.',
    ),
    tell('ouch', 'No último degrau, o pé vira. Julian senta no chão, com a mão no tornozelo.'),
    say('are-you-hurt', 'archie', 'Good heavens! Are you hurt?', 'Minha nossa! Você se machucou?'),
    ask('where-hurts', {
      speaker: 'archie',
      said: ['Show me. Where does it hurt?', 'Me mostra. Onde dói?'],
      prompt: 'Julian aponta para o tornozelo. O que ele diz?',
      answerIn: 'target',
      options: [
        ['It hurts here.', 'Dói aqui.'],
        ["I've got a headache.", 'Estou com dor de cabeça.', 'Isso é dor de cabeça. O problema é o pé.'],
        ["I'm just looking, thanks.", 'Só estou olhando, obrigado.', 'Isso é para loja.'],
      ],
      cards: ['It hurts here.'],
    }),
    say(
      'and-more',
      'julian',
      "And that's not all. Ever since I got soaked on Saturday, I feel a bit poorly.",
      'E não é só isso. Desde que eu tomei chuva no sábado, tô meio mal.',
    ),
    say(
      'told-you',
      'archie',
      'And the brolly I bought you? At home, I suppose.',
      'E o guarda-chuva que eu te dei? Em casa, imagino.',
    ),
    note(
      'poorly-note',
      '“Poorly” é bem britânico para “doente”, “meio mal”. “I feel a bit poorly” soa mais leve, e mais inglês, do que “I’m sick”.',
    ),
    ask('what-poorly', {
      speaker: 'julian',
      said: ['I feel a bit poorly.', 'Tô meio mal.'],
      prompt: 'O que o Julian quis dizer?',
      answerIn: 'base',
      options: [
        ['I feel a bit poorly.', 'Que não está se sentindo bem.'],
        ["I'm a bit skint.", 'Que está sem dinheiro.', 'Aqui não é pobre nem duro: “poorly” é estar doente.'],
        ["I'm a bit late.", 'Que está atrasado.', 'Ele está atrasado, sim, mas “poorly” é estar doente.'],
      ],
      cards: ['I feel a bit poorly.'],
    }),
    say('symptoms', 'julian', "I've got a headache. And I think I've got a temperature.", 'Tô com dor de cabeça. E acho que tô com febre.'),
    note('temperature-note', 'Febre, em inglês britânico, é “a temperature”: “I’ve got a temperature”, literalmente “tenho uma temperatura”.'),
    say('dramatic', 'julian', 'I need to see a doctor. Maybe two.', 'Preciso ver um médico. Talvez dois.'),
    say(
      'chemist-first',
      'archie',
      'Let us start with the chemist.',
      'Vamos começar pela farmácia.',
    ),
    say('nearest-chemist', 'julian', "Where's the nearest chemist? Please say it's close.", 'Onde fica a farmácia mais perto? Por favor, diz que é perto.'),
    tell(
      'pharmacy',
      'É ali na estação mesmo. Julian vai mancando, apoiado no braço do Archie, que carrega a mochila dele como se fosse uma maleta de couro.',
    ),
    note(
      'chemist-note',
      'Farmácia é “chemist” ou “pharmacy”. O farmacêutico britânico dá conselhos e vende remédios simples. Para ver um médico, procura-se o clínico geral, o “GP”. Em caso grave, o número é 999.',
    ),
    ask('for-a-cold', {
      speaker: 'archie',
      said: ['Tell the pharmacist about your cold.', 'Conta para a farmacêutica do resfriado.'],
      prompt: 'O que o Julian pergunta?',
      answerIn: 'target',
      options: [
        ['Have you got anything for a cold?', 'Tem alguma coisa pra resfriado?'],
        ['Have you got a smaller size?', 'Tem um tamanho menor?', 'Isso é para roupa.'],
        ['Have you got any change?', 'Tem trocado?', 'Isso é pedir moedas.'],
      ],
      cards: ['Have you got anything for a cold?'],
    }),
    tell('allergies', 'A farmacêutica pergunta se ele tem alergia a algum remédio.'),
    say('allergic', 'julian', "I'm allergic to penicillin.", 'Sou alérgico a penicilina.'),
    ask('why-allergic', {
      speaker: 'julian',
      said: ["I'm allergic to penicillin.", 'Sou alérgico a penicilina.'],
      prompt: 'O que o Julian contou para a farmacêutica?',
      answerIn: 'base',
      options: [
        ["I'm allergic to penicillin.", 'Que é alérgico a penicilina.'],
        ['I need penicillin.', 'Que precisa de penicilina.', 'É o contrário: ele não pode tomar.'],
        ['I like penicillin.', 'Que gosta de penicilina.', 'Ninguém gosta de penicilina. “Allergic” é alérgico.'],
      ],
      cards: ["I'm allergic to penicillin."],
    }),
    tell(
      'advice',
      'Nada de antibiótico, ainda bem. Ela dá um remédio para o resfriado, gelo para o tornozelo e um conselho: se a febre não passar em três dias, procurar o GP.',
    ),
    say(
      'nan-remedy',
      'archie',
      "My nan's remedy: a hot water bottle, a cup of tea and a good book. I shall bring all three.",
      'O remédio da minha avó: bolsa de água quente, uma xícara de chá e um bom livro. Eu levo os três.',
    ),
    say('soup', 'julian', 'And soup?', 'E sopa?'),
    say('soup-yes', 'archie', 'And soup. Nan insists.', 'E sopa. A vovó faz questão.'),
  ],
}
