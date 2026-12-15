/**
 * Short notes on how people behave where the language is spoken, in the
 * language of whoever studies, by course. A draft: people from each place
 * still have to review them.
 */
export interface Tip {
  title: string
  text: string
}

/** Rio, told to each of the people who learn its Portuguese. */
const rio: Record<string, Tip[]> = {
  hr: [
    { title: 'Pozdrav', text: 'Među ženama, i između muškarca i žene, uobičajen je poljubac u obraz, jedan ili dva. Muškarci se obično rukuju ili zagrle.' },
    { title: '„Tô chegando”', text: '„Stižem” često znači da je osoba tek izašla iz kuće. Kratko kašnjenje na neformalnim susretima je normalno.' },
    { title: 'Napojnica', text: 'U restoranima se na račun obično dodaje 10 % za uslugu. Nije obavezno, ali ga gotovo svi plate.' },
    { title: 'Na plaži', text: 'Na pijesak se sjeda na „cangu”, laganu maramu, a ne na ručnik. Prodavači sami dolaze do tebe.' },
    { title: 'Pazi na gestu', text: 'Palac gore znači „sve u redu”. Krug palcem i kažiprstom, kao „OK”, u Brazilu je uvredljiv.' },
    { title: 'Mobitel na ulici', text: 'Noću ne drži mobitel u ruci na ulici. Za prijevoz su praktične aplikacije za taksi.' },
  ],
  es: [
    { title: 'El saludo', text: 'Entre mujeres, y entre hombre y mujer, se da un beso en la mejilla, uno o dos. Los hombres suelen darse la mano o un abrazo.' },
    { title: '“Tô chegando”', text: '“Estoy llegando” muchas veces quiere decir que recién salió de casa. Un rato de demora en los encuentros informales es normal.' },
    { title: 'La propina', text: 'En los restaurantes la cuenta suele traer un 10 % de servicio. No es obligatorio, pero casi todos lo pagan.' },
    { title: 'En la playa', text: 'Para sentarse en la arena se usa la “canga”, un pareo, y no la toalla. Los vendedores pasan solos.' },
    { title: 'Ojo con el gesto', text: 'El pulgar para arriba quiere decir “todo bien”. El círculo con el pulgar y el índice, el “OK”, en Brasil es ofensivo.' },
    { title: 'El celular en la calle', text: 'De noche, no andes con el celular en la mano. Para moverte, las aplicaciones de taxi son prácticas.' },
  ],
  it: [
    { title: 'Il saluto', text: 'Tra donne, e tra uomo e donna, si dà un bacio sulla guancia, uno o due. Gli uomini di solito si stringono la mano o si abbracciano.' },
    { title: '“Tô chegando”', text: '“Sto arrivando” spesso vuol dire che la persona è appena uscita di casa. Un po’ di ritardo negli incontri informali è normale.' },
    { title: 'La mancia', text: 'Nei ristoranti il conto di solito comprende il 10 % di servizio. Non è obbligatorio, ma quasi tutti lo pagano.' },
    { title: 'In spiaggia', text: 'Sulla sabbia ci si siede sulla “canga”, un pareo, non sull’asciugamano. I venditori passano da soli.' },
    { title: 'Attento al gesto', text: 'Il pollice in su vuol dire “tutto bene”. Il cerchio con pollice e indice, l’“OK”, in Brasile è offensivo.' },
    { title: 'Il telefono in strada', text: 'Di sera non girare con il telefono in mano. Per spostarti, le app dei taxi sono comode.' },
  ],
  'en': [
    { title: 'Saying hello', text: 'Between women, and between a man and a woman, people kiss on the cheek, once or twice. Men usually shake hands or hug.' },
    { title: '“Tô chegando”', text: '“I’m on my way” often means they have only just left home. Being a bit late to a casual meet-up is normal.' },
    { title: 'Tipping', text: 'Restaurants usually add a 10% service charge to the bill. It is optional, but nearly everyone pays it.' },
    { title: 'At the beach', text: 'People sit on a “canga”, a light sarong, rather than a towel. The sellers come to you.' },
    { title: 'Mind the gesture', text: 'A thumbs up means “all good”. The circle made with thumb and finger, the “OK”, is rude in Brazil.' },
    { title: 'Your phone in the street', text: 'At night, don’t walk around with your phone in your hand. Taxi apps are a handy way to get about.' },
  ],
}

const tips: Record<string, Tip[]> = {
  'pt-hr': [
    { title: 'O cumprimento', text: 'Entre amigos, são comuns os beijinhos no rosto. Com quem você acabou de conhecer, vale o aperto de mão.' },
    { title: '“Ti” ou “Vi”', text: 'Use “Vi”, a forma educada, com pessoas mais velhas e desconhecidos, até alguém propor o “ti”.' },
    { title: 'O café', text: '“Ići na kavu”, sair para um café, é um programa de horas. Ninguém tem pressa de ir embora.' },
    { title: 'A gorjeta', text: 'Não é obrigatória. Arredondar a conta, ou deixar uns 10% num restaurante quando o serviço foi bom, já basta.' },
    { title: 'O brinde', text: 'Ao dizer “Živjeli!”, olhe nos olhos de cada um. Desviar o olhar no brinde pega mal.' },
    { title: 'Assunto delicado', text: 'Evite falar da guerra dos anos 90 ou chamar tudo de “Iugoslávia”. Deixe que os croatas puxem o assunto.' },
  ],
  'pt-es': [
    { title: 'O cumprimento', text: 'Um beijo no rosto, inclusive entre homens que são amigos. Com desconhecidos em situações formais, aperto de mão.' },
    { title: 'O mate', text: 'Ele passa de mão em mão na roda. Dizer “gracias” ao devolver quer dizer que você não quer mais.' },
    { title: 'Os horários', text: 'Jantar depois das 21h é normal, e a noite começa tarde. Chegar a uma festa à meia-noite não é atraso.' },
    { title: 'A gorjeta', text: 'Num restaurante, a “propina” costuma ser de uns 10%, de preferência em dinheiro.' },
    { title: 'Futebol', text: 'Pergunte o time antes de brincar. Boca e River não é só uma rivalidade: é parte da vida de muita gente.' },
    { title: 'Assunto delicado', text: 'As Malvinas são um tema sério para os argentinos. Não trate com piada.' },
  ],
  'pt-it': [
    { title: 'O cumprimento', text: 'Entre amigos, dois beijinhos no rosto. Com quem você acabou de conhecer, um aperto de mão.' },
    { title: '“Tu” ou “Lei”', text: 'Use “Lei”, a forma educada, com desconhecidos e pessoas mais velhas. Entre jovens, o “tu” vem logo.' },
    { title: 'O café', text: 'No balcão, em pé e rápido. Pedir cappuccino depois do almoço faz muito italiano torcer o nariz.' },
    { title: 'O “coperto”', text: 'Muitos restaurantes cobram um valor fixo por pessoa, o “coperto”. A gorjeta não é obrigatória.' },
    { title: 'O aperitivo', text: 'Em Turim, no fim da tarde, quem pede uma bebida costuma ganhar comidinhas junto. Às vezes vira o jantar.' },
    { title: 'Os gestos', text: 'Falar com as mãos é normal. Os dedos juntos, apontados para cima e balançando, querem dizer “o que você quer?”.' },
  ],
  'pt-en': [
    { title: 'A fila', text: 'A “queue” é sagrada. Furar fila é uma das piores coisas que você pode fazer em Londres.' },
    { title: 'O cumprimento', text: 'Um “Hiya” ou um aperto de mão. Beijo no rosto, só entre pessoas bem próximas.' },
    { title: 'No pub', text: 'Você pede e paga no balcão. Em grupo, cada um paga uma rodada, o “round”.' },
    { title: 'A gorjeta', text: 'No restaurante, os 10 a 12,5% muitas vezes já vêm na conta como “service charge”. No pub, ninguém dá gorjeta.' },
    { title: 'Na escada rolante', text: 'No metrô, fique parado à direita e deixe a esquerda livre para quem anda.' },
    { title: 'Educação e ironia', text: '“Sorry”, “please” e “cheers” o tempo todo. E muito do que parece elogio pode ser ironia.' },
  ],
  'hr-pt': rio.hr,
  'es-pt': rio.es,
  'it-pt': rio.it,
  'en-pt': rio.en,
}

/** The notes of a course, or none. */
export const tipsOf = (course: string): Tip[] => tips[course] ?? []
