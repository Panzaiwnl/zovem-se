import type { Episode } from '../types'
import { ask, note, say, tell } from './croatia-steps'

/** A draft: a native speaker still has to review the Croatian. */
export const letters: Episode = {
  id: 'croatia-letras',
  number: 1,
  title: { 'pt-BR': 'As letras da estação' },
  place: 'Glavni kolodvor',
  situation: 'alfabeto',
  vocabulary: { 'pt-hr': ['Č č', 'Ć ć', 'Dž dž', 'Đ đ', 'Lj lj', 'Nj nj', 'Š š', 'Ž ž'] },
  steps: [
    tell(
      'arrival',
      'Julian acaba de chegar a Zagreb de trem. Na saída da estação, empaca na placa: č, ć, š, ž…',
    ),
    tell(
      'stranger',
      'Uma moça com a bandeira croata na bolsa vê a cara dele e para. Não diz o nome, mas explica com calma.',
    ),
    say('help', 'kat', 'Bok! Trebaš pomoć?', 'Oi! Precisa de ajuda?'),
    say('yes', 'julian', 'Da! Slova…', 'Sim! As letras…'),
    note(
      'one-sound',
      'Em croata, cada letra tem um som só, e tudo se lê como se escreve. Aprendendo estas oito, você lê qualquer placa.',
    ),
    say('caj', 'kat', 'Čaj.', 'Chá.', { interaction: 'pronunciation' }),
    note('c-hard', '“Č” é um “tch” forte, com a língua mais para trás, como em “tchau”.'),
    say('kuca', 'kat', 'Kuća.', 'Casa.', { interaction: 'pronunciation' }),
    note(
      'c-soft',
      '“Ć” é mais macio, como o “ti” carioca de “tia”. Nem todo croata ouve a diferença, então relaxe.',
    ),
    ask('which-c', {
      speaker: 'kat',
      said: ['Čaj… kuća…', 'Chá… casa…'],
      prompt: 'Qual destas palavras tem o “tch” forte, com a língua para trás?',
      answerIn: 'target',
      options: [
        ['kuća', 'casa', '“Kuća” tem o “ć”, o tch macio, como no “tia” carioca.'],
        ['čaj', 'chá'],
        ['žena', 'mulher', '“Žena” começa com “ž”, que soa como o nosso “j”.'],
      ],
      cards: ['Č č'],
    }),
    say('dzep', 'kat', 'Džep.', 'Bolso.', { interaction: 'pronunciation' }),
    say('dak', 'kat', 'Đak.', 'Aluno.', { interaction: 'pronunciation' }),
    note(
      'dj',
      '“Dž” é o “dj” forte de “jungle”, e “đ” é o macio, como o “di” carioca de “dia”. É o mesmo par do “č” e do “ć”.',
    ),
    say('repeat', 'julian', 'Džep… đak…', 'Bolso… aluno…'),
    say('bravo', 'kat', 'Bravo!', 'Muito bem!'),
    say('ljubav', 'kat', 'Ljubav.', 'Amor.', { interaction: 'pronunciation' }),
    say('konj', 'kat', 'Konj.', 'Cavalo.', { interaction: 'pronunciation' }),
    note(
      'two-letters',
      '“Lj” soa como o nosso “lh” e “nj” como o nosso “nh”. Mesmo escritas com duas, cada uma conta como uma letra só no alfabeto.',
    ),
    ask('which-nh', {
      speaker: 'kat',
      said: ['Ljubav… konj…', 'Amor… cavalo…'],
      prompt: 'Em qual palavra se ouve o nosso “nh”, de “ninho”?',
      answerIn: 'target',
      options: [
        ['ljubav', 'amor', '“Lj” é o nosso “lh”, de “filho”. O “nh” é o “nj”.'],
        ['džep', 'bolso', '“Dž” é um “dj” forte. O “nh” é o “nj”.'],
        ['konj', 'cavalo'],
      ],
      cards: ['Nj nj'],
    }),
    say('skola', 'kat', 'Škola.', 'Escola.', { interaction: 'pronunciation' }),
    say('zena', 'kat', 'Žena.', 'Mulher.', { interaction: 'pronunciation' }),
    note('s-z', '“Š” é o nosso “ch” de “chave”, e “ž” é o nosso “j” de “janela”. Sem o chapéu, “s” e “z” soam como sempre.'),
    ask('which-sh', {
      speaker: 'kat',
      said: ['Škola… žena…', 'Escola… mulher…'],
      prompt: 'Qual palavra começa com o som de “ch”, de “chave”?',
      answerIn: 'target',
      options: [
        ['škola', 'escola'],
        ['žena', 'mulher', '“Ž” soa como o nosso “j”, de “janela”.'],
        ['čaj', 'chá', '“Č” é um “tch”, não um “ch”.'],
      ],
      cards: ['Š š'],
    }),
    ask('which-j', {
      speaker: 'kat',
      said: ['Sad ti!', 'Agora você!'],
      prompt: 'E qual começa com o som do nosso “j”?',
      answerIn: 'target',
      options: [
        ['đak', 'aluno', '“Đ” é um “dj” macio, como o “di” carioca.'],
        ['džep', 'bolso', '“Dž” é um “dj” forte, de “jungle”.'],
        ['žena', 'mulher'],
      ],
      cards: ['Ž ž'],
    }),
    tell(
      'sign',
      'Agora a placa faz sentido: Trg bana Jelačića, a praça principal. Julian lê devagar, letra por letra.',
    ),
    say('thanks', 'julian', 'Hvala!', 'Obrigado!'),
    say('bye', 'kat', 'Bok!', 'Tchau!'),
    tell('gone', 'E ela vai embora antes que ele pergunte o nome. Julian fica olhando para a praça, torcendo para encontrá-la de novo.'),
  ],
}
