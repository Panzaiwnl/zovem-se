/**
 * Interactive sentence structure patterns shown on the back of study cards.
 * Lets the learner toggle between affirmative, negative, question, past and future
 * to see how the phrase transforms without reading a grammar textbook.
 */
export type PatternForm = 'affirmative' | 'negative' | 'question' | 'past' | 'future'

export interface PatternVariant {
  form: PatternForm
  /** Target-language phrase. */
  text: string
  /** The specific word/particle that changed, highlighted in the UI. */
  highlight: string
  /** Translation in the learner's language. */
  translation: string
  /** One-line explanation of the transformation. */
  tip: string
}

export interface PhrasePattern {
  variants: PatternVariant[]
}

const ptHr: Record<string, PhrasePattern> = {
  'Imam vremena': {
    variants: [
      { form: 'affirmative', text: 'Imam vremena', highlight: 'Imam', translation: 'Tenho tempo', tip: '“Eu” termina em “-m”: imam.' },
      { form: 'negative', text: 'Nemam vremena', highlight: 'Nemam', translation: 'Não tenho tempo', tip: '“Imati” na negativa cola o “ne”: nemam.' },
      { form: 'question', text: 'Imaš li vremena?', highlight: 'li', translation: 'Você tem tempo?', tip: 'Para perguntar, coloque “li” logo depois do verbo.' },
      { form: 'past', text: 'Imao sam vremena', highlight: 'Imao sam', translation: 'Eu tive tempo', tip: 'Passado: particípio (“imao” / “imala”) + “sam”.' },
      { form: 'future', text: 'Imat ću vremena', highlight: 'Imat ću', translation: 'Vou ter tempo', tip: 'Futuro: infinitivo sem o “-i” + “ću”.' },
    ],
  },
  'Imaš pet minuta?': {
    variants: [
      { form: 'question', text: 'Imaš li pet minuta?', highlight: 'li', translation: 'Você tem cinco minutos?', tip: 'Na fala informal o “li” pode sumir, mas ele marca a pergunta.' },
      { form: 'affirmative', text: 'Imam pet minuta', highlight: 'Imam', translation: 'Tenho cinco minutos', tip: 'Para responder, troque “-š” (você) por “-m” (eu).' },
      { form: 'negative', text: 'Nemam pet minuta', highlight: 'Nemam', translation: 'Não tenho cinco minutos', tip: '“Imati” na negativa vira “nemam”.' },
    ],
  },
  'Radim sutra': {
    variants: [
      { form: 'affirmative', text: 'Radim sutra', highlight: 'Radim', translation: 'Trabalho amanhã', tip: '“Raditi” para “eu” termina em “-m”: radim.' },
      { form: 'negative', text: 'Ne radim sutra', highlight: 'Ne radim', translation: 'Não trabalho amanhã', tip: 'Na maioria dos verbos, basta colocar “ne” antes.' },
      { form: 'question', text: 'Radiš li sutra?', highlight: 'li', translation: 'Você trabalha amanhã?', tip: 'Verbo + “li” transforma a frase em pergunta.' },
      { form: 'past', text: 'Radio sam jučer', highlight: 'Radio sam', translation: 'Trabalhei ontem', tip: 'Passado: “radio” (homem) ou “radila” (mulher) + “sam”.' },
      { form: 'future', text: 'Radit ću sutra', highlight: 'Radit ću', translation: 'Vou trabalhar amanhã', tip: 'Futuro: “radit” + “ću”.' },
    ],
  },
  'Govorimo portugalski': {
    variants: [
      { form: 'affirmative', text: 'Govorimo portugalski', highlight: 'Govorimo', translation: 'Falamos português', tip: '“Nós” termina em “-mo”: govorimo.' },
      { form: 'negative', text: 'Ne govorimo portugalski', highlight: 'Ne govorimo', translation: 'Não falamos português', tip: 'Coloque “ne” antes do verbo para negar.' },
      { form: 'question', text: 'Govorite li portugalski?', highlight: 'li', translation: 'Vocês falam português?', tip: 'Verbo + “li” forma a pergunta.' },
    ],
  },
  'Oni ne znaju': {
    variants: [
      { form: 'negative', text: 'Oni ne znaju', highlight: 'ne znaju', translation: 'Eles não sabem', tip: '“Ne” vem sempre logo antes do verbo.' },
      { form: 'affirmative', text: 'Oni znaju', highlight: 'znaju', translation: 'Eles sabem', tip: 'Tirando o “ne”, a frase volta para a afirmativa.' },
      { form: 'question', text: 'Znaju li oni?', highlight: 'li', translation: 'Eles sabem?', tip: 'Na pergunta, o verbo vai para a frente com “li”.' },
    ],
  },
  'Volim kavu': {
    variants: [
      { form: 'affirmative', text: 'Volim kavu', highlight: 'Volim', translation: 'Gosto de café', tip: '“Eu” termina em “-m”, e “kava” vira “kavu” (objeto).' },
      { form: 'negative', text: 'Ne volim kavu', highlight: 'Ne volim', translation: 'Não gosto de café', tip: 'Basta colocar “ne” antes de “volim”.' },
      { form: 'question', text: 'Voliš li kavu?', highlight: 'li', translation: 'Você gosta de café?', tip: '“Voliš” (você) + “li” forma a pergunta.' },
    ],
  },
  'Idem u grad': {
    variants: [
      { form: 'affirmative', text: 'Idem u grad', highlight: 'Idem', translation: 'Vou para a cidade', tip: '“Ići” (ir) para “eu” é “idem”.' },
      { form: 'negative', text: 'Ne idem u grad', highlight: 'Ne idem', translation: 'Não vou para a cidade', tip: '“Ne” antes do verbo nega a ação.' },
      { form: 'question', text: 'Ideš li u grad?', highlight: 'li', translation: 'Você vai para a cidade?', tip: '“Ideš” (você) + “li” para perguntar.' },
      { form: 'past', text: 'Išao sam u grad', highlight: 'Išao sam', translation: 'Fui para a cidade', tip: 'Passado de “ići”: “išao sam” (homem) / “išla sam” (mulher).' },
      { form: 'future', text: 'Ići ću u grad', highlight: 'Ići ću', translation: 'Vou ir para a cidade', tip: 'Com verbos em “-ći”, o “-i” fica: “ići ću”.' },
    ],
  },
  'Bio sam na moru': {
    variants: [
      { form: 'past', text: 'Bio sam na moru', highlight: 'Bio sam', translation: 'Estive na praia', tip: 'Homem fala “bio sam”; mulher fala “bila sam”.' },
      { form: 'negative', text: 'Nisam bio na moru', highlight: 'Nisam', translation: 'Não estive na praia', tip: 'No passado negativo, “sam” vira “nisam” e vai para a frente.' },
      { form: 'question', text: 'Jesi li bio na moru?', highlight: 'Jesi li', translation: 'Você esteve na praia?', tip: 'Na pergunta no passado, usa-se “jesi li” + particípio.' },
      { form: 'future', text: 'Bit ću na moru', highlight: 'Bit ću', translation: 'Vou estar na praia', tip: 'Futuro de “biti”: “bit ću”.' },
    ],
  },
}

const ptEn: Record<string, PhrasePattern> = {
  "I'm good, thanks": {
    variants: [
      { form: 'affirmative', text: "I'm good, thanks", highlight: "I'm", translation: 'Estou bem, obrigado', tip: '“I\'m” é a contração falada de “I am” (eu estou).' },
      { form: 'negative', text: "I'm not good", highlight: 'not', translation: 'Não estou bem', tip: 'Com “to be” (am/is/are), basta colocar “not” depois.' },
      { form: 'question', text: 'Are you good?', highlight: 'Are you', translation: 'Você está bem?', tip: 'Para perguntar com “to be”, o verbo vem antes da pessoa.' },
      { form: 'past', text: 'I was good', highlight: 'was', translation: 'Eu estava bem', tip: 'No passado, “am” e “is” viram “was”.' },
    ],
  },
  "I'm from Brazil": {
    variants: [
      { form: 'affirmative', text: "I'm from Brazil", highlight: "I'm", translation: 'Eu sou do Brasil', tip: '“To be” serve tanto para “ser” quanto para “estar”.' },
      { form: 'negative', text: "I'm not from Brazil", highlight: 'not', translation: 'Não sou do Brasil', tip: 'Coloque “not” logo depois de “I\'m”.' },
      { form: 'question', text: 'Are you from Brazil?', highlight: 'Are you', translation: 'Você é do Brasil?', tip: 'Inverta “you are” para “are you” na pergunta.' },
    ],
  },
  'Can I get the bill?': {
    variants: [
      { form: 'question', text: 'Can I get the bill?', highlight: 'Can I', translation: 'Posso pegar a conta?', tip: 'Com “can”, a pergunta começa com “Can” + pessoa.' },
      { form: 'affirmative', text: 'I can get the bill', highlight: 'I can', translation: 'Eu posso pegar a conta', tip: 'Na afirmativa, a pessoa vem antes de “can”.' },
      { form: 'negative', text: "I can't get the bill", highlight: "can't", translation: 'Não consigo pegar a conta', tip: 'A negativa de “can” é “can\'t” (cannot), sem precisar de “do”.' },
      { form: 'past', text: 'I could get the bill', highlight: 'could', translation: 'Eu pude / poderia pegar a conta', tip: '“Could” é o passado de “can” e também deixa o pedido mais educado.' },
    ],
  },
  'How much is it?': {
    variants: [
      { form: 'question', text: 'How much is it?', highlight: 'is it', translation: 'Quanto é?', tip: 'Na pergunta, “is” vem antes de “it”.' },
      { form: 'affirmative', text: 'It is five quid', highlight: 'It is', translation: 'São cinco libras', tip: 'Na resposta, volta para a ordem normal: “It is”.' },
      { form: 'negative', text: "It isn't expensive", highlight: "isn't", translation: 'Não é caro', tip: '“Is not” na fala vira “isn\'t”.' },
      { form: 'past', text: 'How much was it?', highlight: 'was it', translation: 'Quanto foi?', tip: 'No passado, “is” vira “was”.' },
    ],
  },
  "I'm starving": {
    variants: [
      { form: 'affirmative', text: "I'm starving", highlight: "I'm", translation: 'Tô morrendo de fome', tip: '“To be” + verbo com “-ing” mostra o que está acontecendo agora.' },
      { form: 'negative', text: "I'm not starving", highlight: 'not', translation: 'Não tô morrendo de fome', tip: 'Coloque “not” depois de “I\'m”.' },
      { form: 'question', text: 'Are you starving?', highlight: 'Are you', translation: 'Você tá morrendo de fome?', tip: '“Are you” na frente forma a pergunta.' },
      { form: 'past', text: 'I was starving', highlight: 'was', translation: 'Eu estava morrendo de fome', tip: 'Troque “am” por “was” para jogar no passado.' },
    ],
  },
  'Where are you from?': {
    variants: [
      { form: 'question', text: 'Where are you from?', highlight: 'are you', translation: 'De onde você é?', tip: 'Palavra de pergunta (“Where”) + verbo (“are”) + pessoa (“you”).' },
      { form: 'affirmative', text: 'You are from London', highlight: 'You are', translation: 'Você é de Londres', tip: 'Na afirmativa, a pessoa vem primeiro.' },
      { form: 'negative', text: "You aren't from London", highlight: "aren't", translation: 'Você não é de Londres', tip: '“Are not” na conversa vira “aren\'t”.' },
    ],
  },
}

const ptEs: Record<string, PhrasePattern> = {
  'Soy de Brasil': {
    variants: [
      { form: 'affirmative', text: 'Soy de Brasil', highlight: 'Soy', translation: 'Eu sou do Brasil', tip: 'O “yo” quase sempre some: “soy” já diz quem é.' },
      { form: 'negative', text: 'No soy de Brasil', highlight: 'No', translation: 'Não sou do Brasil', tip: 'Basta colocar “no” antes do verbo.' },
      { form: 'question', text: '¿De dónde sos?', highlight: 'sos', translation: 'De onde você é?', tip: 'Na Argentina, “você” é “vos” e o verbo “ser” é “sos”.' },
    ],
  },
  'Tengo hambre': {
    variants: [
      { form: 'affirmative', text: 'Tengo hambre', highlight: 'Tengo', translation: 'Estou com fome', tip: 'Em espanhol se “tem” fome: “tengo hambre”.' },
      { form: 'negative', text: 'No tengo hambre', highlight: 'No tengo', translation: 'Não estou com fome', tip: '“No” vem sempre antes do verbo.' },
      { form: 'question', text: '¿Tenés hambre?', highlight: 'Tenés', translation: 'Você está com fome?', tip: 'Com “vos” (Argentina), o acento vai no fim: “tenés”.' },
      { form: 'past', text: 'Tenía hambre', highlight: 'Tenía', translation: 'Eu estava com fome', tip: '“Tenía” descreve como você estava no passado.' },
      { form: 'future', text: 'Voy a tener hambre', highlight: 'Voy a', translation: 'Vou ficar com fome', tip: 'Futuro falado: “voy a” + verbo sem conjugar.' },
    ],
  },
  'No tengo un mango': {
    variants: [
      { form: 'negative', text: 'No tengo un mango', highlight: 'No tengo', translation: 'Não tenho um tostão', tip: '“No” antes de “tengo” nega a frase.' },
      { form: 'affirmative', text: 'Tengo guita', highlight: 'Tengo', translation: 'Tenho dinheiro', tip: 'Sem o “no”, a frase fica afirmativa.' },
      { form: 'question', text: '¿Tenés guita?', highlight: 'Tenés', translation: 'Você tem dinheiro?', tip: 'Na pergunta não precisa trocar a ordem: só muda o tom (e “vos” usa “tenés”).' },
    ],
  },
  '¿Tomamos una birra?': {
    variants: [
      { form: 'question', text: '¿Tomamos una birra?', highlight: 'Tomamos', translation: 'Tomamos uma cerveja?', tip: 'A pergunta tem a mesma ordem da afirmativa — só muda a entonação.' },
      { form: 'affirmative', text: 'Tomamos una birra', highlight: 'Tomamos', translation: 'A gente toma uma cerveja', tip: '“-mos” no fim marca “nós”.' },
      { form: 'negative', text: 'No tomamos birra', highlight: 'No tomamos', translation: 'Não tomamos cerveja', tip: 'Coloque “no” antes do verbo.' },
      { form: 'future', text: 'Vamos a tomar una birra', highlight: 'Vamos a', translation: 'Vamos tomar uma cerveja', tip: '“Vamos a” + infinitivo é o futuro mais usado na rua.' },
    ],
  },
  'Estoy llegando': {
    variants: [
      { form: 'affirmative', text: 'Estoy llegando', highlight: 'Estoy', translation: 'Estou chegando', tip: '“Estar” + “-ando/-iendo” mostra ação acontecendo agora.' },
      { form: 'negative', text: 'No estoy llegando', highlight: 'No estoy', translation: 'Não estou chegando', tip: '“No” vai antes de “estoy”.' },
      { form: 'question', text: '¿Estás llegando?', highlight: 'Estás', translation: 'Você está chegando?', tip: 'Para “vos/tú”, “estoy” vira “estás”.' },
      { form: 'past', text: 'Estaba llegando', highlight: 'Estaba', translation: 'Eu estava chegando', tip: 'No passado contínuo, “estoy” vira “estaba”.' },
    ],
  },
  '¿Me traés la cuenta?': {
    variants: [
      { form: 'question', text: '¿Me traés la cuenta?', highlight: 'traés', translation: 'Você me traz a conta?', tip: 'No espanhol argentino (“vos”), o acento cai na última sílaba: “traés”.' },
      { form: 'affirmative', text: 'Te traigo la cuenta', highlight: 'traigo', translation: 'Eu te trago a conta', tip: 'Para “eu”, “traer” é irregular: “traigo”.' },
      { form: 'negative', text: 'No me traigas la cuenta', highlight: 'No me traigas', translation: 'Não me traga a conta', tip: 'Para pedir para não fazer algo, usa-se “no” + subjuntivo.' },
    ],
  },
}

const ptIt: Record<string, PhrasePattern> = {
  'Sono di Rio de Janeiro.': {
    variants: [
      { form: 'affirmative', text: 'Sono di Rio de Janeiro.', highlight: 'Sono', translation: 'Sou do Rio de Janeiro.', tip: 'O “io” normalmente some: “sono” já mostra que é “eu”.' },
      { form: 'negative', text: 'Non sono di Rio.', highlight: 'Non sono', translation: 'Não sou do Rio.', tip: 'Para negar em italiano, coloque “non” antes do verbo.' },
      { form: 'question', text: 'Di dove sei?', highlight: 'sei', translation: 'De onde você é?', tip: 'Para “tu” (você), “essere” vira “sei”.' },
      { form: 'past', text: 'Ero a Rio.', highlight: 'Ero', translation: 'Eu estava no Rio.', tip: 'No passado, “sono” vira “ero”.' },
      { form: 'future', text: 'Sarò a Rio.', highlight: 'Sarò', translation: 'Vou estar no Rio.', tip: 'No futuro, “essere” para “eu” é “sarò”.' },
    ],
  },
  'Vuoi un caffè?': {
    variants: [
      { form: 'question', text: 'Vuoi un caffè?', highlight: 'Vuoi', translation: 'Quer um café?', tip: 'A pergunta mantém a ordem da frase; só sobe a entonação.' },
      { form: 'affirmative', text: 'Voglio un caffè.', highlight: 'Voglio', translation: 'Quero um café.', tip: '“Volere” para “eu” é “voglio”.' },
      { form: 'negative', text: 'Non voglio un caffè.', highlight: 'Non voglio', translation: 'Não quero um café.', tip: '“Non” vai sempre antes do verbo.' },
      { form: 'past', text: 'Volevo un caffè.', highlight: 'Volevo', translation: 'Eu queria um café.', tip: '“Volevo” é o passado e também suaviza o pedido.' },
    ],
  },
  'Non ho capito.': {
    variants: [
      { form: 'negative', text: 'Non ho capito.', highlight: 'Non ho', translation: 'Não entendi.', tip: 'Passado composto: “avere” (“ho”) + particípio (“capito”), com “non” na frente.' },
      { form: 'affirmative', text: 'Ho capito.', highlight: 'Ho capito', translation: 'Entendi.', tip: 'Tirando o “non”, vira afirmativa.' },
      { form: 'question', text: 'Hai capito?', highlight: 'Hai', translation: 'Você entendeu?', tip: 'Para “tu”, “ho” vira “hai”.' },
    ],
  },
  'Ho le prove. E tu?': {
    variants: [
      { form: 'affirmative', text: 'Ho le prove.', highlight: 'Ho', translation: 'Tenho ensaio.', tip: '“Ho” (tenho) tem “h” mudo.' },
      { form: 'negative', text: 'Non ho le prove.', highlight: 'Non ho', translation: 'Não tenho ensaio.', tip: 'Coloque “non” antes de “ho”.' },
      { form: 'question', text: 'Hai le prove?', highlight: 'Hai', translation: 'Você tem ensaio?', tip: 'Para “tu”, “avere” é “hai”.' },
      { form: 'future', text: 'Avrò le prove.', highlight: 'Avrò', translation: 'Vou ter ensaio.', tip: 'Futuro de “avere” para “eu”: “avrò”.' },
    ],
  },
  'Puoi ripetere?': {
    variants: [
      { form: 'question', text: 'Puoi ripetere?', highlight: 'Puoi', translation: 'Pode repetir?', tip: '“Potere” (poder) para “tu” é “puoi”, seguido do infinitivo.' },
      { form: 'affirmative', text: 'Posso ripetere.', highlight: 'Posso', translation: 'Posso repetir.', tip: 'Para “eu”, “potere” é “posso”.' },
      { form: 'negative', text: 'Non posso ripetere.', highlight: 'Non posso', translation: 'Não posso repetir.', tip: '“Non” vem logo antes de “posso”.' },
    ],
  },
  'Non lo so ancora.': {
    variants: [
      { form: 'negative', text: 'Non lo so ancora.', highlight: 'Non lo so', translation: 'Ainda não sei.', tip: '“Non” vem antes do pronome “lo” (isso) e do verbo “so”.' },
      { form: 'affirmative', text: 'Lo so.', highlight: 'Lo so', translation: 'Eu sei.', tip: 'Sem “non”, fica “Lo so” (eu sei disso).' },
      { form: 'question', text: 'Lo sai?', highlight: 'sai', translation: 'Você sabe?', tip: 'Para “tu”, “sapere” vira “sai”.' },
    ],
  },
  'È lontano?': {
    variants: [
      { form: 'question', text: 'È lontano?', highlight: 'È', translation: 'É longe?', tip: '“È” com acento é o verbo “é/está”.' },
      { form: 'affirmative', text: 'È lontano.', highlight: 'È', translation: 'É longe.', tip: 'Mesma ordem da pergunta, sem subir a voz no fim.' },
      { form: 'negative', text: 'Non è lontano.', highlight: 'Non è', translation: 'Não é longe.', tip: 'Basta colocar “non” antes de “è”.' },
    ],
  },
}

const ptFr: Record<string, PhrasePattern> = {
  'Je suis brésilien.': {
    variants: [
      { form: 'affirmative', text: 'Je suis brésilien.', highlight: 'suis', translation: 'Eu sou brasileiro.', tip: 'Em francês o sujeito (“je”) é obrigatório.' },
      { form: 'negative', text: 'Je ne suis pas brésilien.', highlight: 'ne suis pas', translation: 'Não sou brasileiro.', tip: 'A negativa abraça o verbo: “ne” antes, “pas” depois (na rua o “ne” costuma cair).' },
      { form: 'question', text: 'Tu es brésilien ?', highlight: 'Tu es', translation: 'Você é brasileiro?', tip: 'Na conversa, basta subir o tom no fim da frase.' },
      { form: 'past', text: "J'étais à Rio.", highlight: 'étais', translation: 'Eu estava no Rio.', tip: 'No passado descritivo, “je suis” vira “j\'étais”.' },
      { form: 'future', text: 'Je vais être prêt.', highlight: 'vais être', translation: 'Vou estar pronto.', tip: 'Futuro próximo: “aller” (“vais”) + infinitivo.' },
    ],
  },
  "J'ai faim.": {
    variants: [
      { form: 'affirmative', text: "J'ai faim.", highlight: "J'ai", translation: 'Tô com fome.', tip: 'Em francês se diz “eu tenho fome”: “j\'ai faim”.' },
      { form: 'negative', text: "Je n'ai pas faim.", highlight: "n'ai pas", translation: 'Não tô com fome.', tip: 'Antes de vogal, “ne” vira “n\'”: “n\'ai pas”.' },
      { form: 'question', text: 'Tu as faim ?', highlight: 'Tu as', translation: 'Você tá com fome?', tip: 'Para “tu”, “avoir” é “as”.' },
      { form: 'past', text: "J'avais faim.", highlight: 'avais', translation: 'Eu estava com fome.', tip: 'Passado: “j\'avais faim”.' },
    ],
  },
  'Je parle un peu français.': {
    variants: [
      { form: 'affirmative', text: 'Je parle un peu français.', highlight: 'parle', translation: 'Eu falo um pouco de francês.', tip: 'Verbos em “-er” com “je” terminam em “-e” mudo.' },
      { form: 'negative', text: 'Je ne parle pas français.', highlight: 'ne parle pas', translation: 'Não falo francês.', tip: '“Ne ... pas” em volta do verbo “parle”.' },
      { form: 'question', text: 'Tu parles français ?', highlight: 'parles', translation: 'Você fala francês?', tip: 'Com “tu”, ganha “-s” na escrita (o som não muda).' },
      { form: 'past', text: "J'ai parlé français.", highlight: 'ai parlé', translation: 'Eu falei francês.', tip: 'Passado composto: “j\'ai” + particípio em “-é”.' },
      { form: 'future', text: 'Je vais parler français.', highlight: 'vais parler', translation: 'Vou falar francês.', tip: '“Je vais” + infinitivo forma o futuro falado.' },
    ],
  },
  'Je ne comprends pas.': {
    variants: [
      { form: 'negative', text: 'Je ne comprends pas.', highlight: 'ne comprends pas', translation: 'Não entendo.', tip: '“Ne ... pas” abraça o verbo. Na fala rápida, sai “je comprends pas”.' },
      { form: 'affirmative', text: 'Je comprends.', highlight: 'comprends', translation: 'Eu entendo.', tip: 'Tirando “ne ... pas”, vira afirmativa.' },
      { form: 'question', text: 'Tu comprends ?', highlight: 'comprends', translation: 'Você entende?', tip: 'Basta trocar para “tu” e entonar como pergunta.' },
      { form: 'past', text: "J'ai compris.", highlight: 'ai compris', translation: 'Eu entendi.', tip: 'Passado composto: “j\'ai compris”.' },
    ],
  },
  'Je coupe les légumes.': {
    variants: [
      { form: 'affirmative', text: 'Je coupe les légumes.', highlight: 'coupe', translation: 'Eu corto os legumes.', tip: 'O presente também vale para “estou cortando”.' },
      { form: 'negative', text: 'Je ne coupe pas les légumes.', highlight: 'ne coupe pas', translation: 'Não corto os legumes.', tip: '“Ne” antes e “pas” depois do verbo.' },
      { form: 'past', text: "J'ai coupé les légumes.", highlight: 'ai coupé', translation: 'Eu cortei os legumes.', tip: 'Passado: “j\'ai” + “coupé”.' },
      { form: 'future', text: 'Je vais couper les légumes.', highlight: 'vais couper', translation: 'Vou cortar os legumes.', tip: 'Futuro: “je vais” + “couper”.' },
    ],
  },
  'Je vais prendre un croissant.': {
    variants: [
      { form: 'future', text: 'Je vais prendre un croissant.', highlight: 'vais prendre', translation: 'Vou querer um croissant.', tip: '“Aller” conjugado + infinitivo = futuro imediato.' },
      { form: 'negative', text: 'Je ne vais pas prendre de croissant.', highlight: 'ne vais pas', translation: 'Não vou querer croissant.', tip: 'Na negativa, “ne ... pas” abraça só o auxiliar “vais”.' },
      { form: 'question', text: 'Tu vas prendre un croissant ?', highlight: 'vas prendre', translation: 'Você vai querer um croissant?', tip: 'Para “tu”, “vais” vira “vas”.' },
    ],
  },
  "Je n'aime pas le piment.": {
    variants: [
      { form: 'negative', text: "Je n'aime pas le piment.", highlight: "n'aime pas", translation: 'Não gosto de pimenta.', tip: 'Antes de vogal, “ne” vira “n\'” + verbo + “pas”.' },
      { form: 'affirmative', text: "J'aime le piment.", highlight: "J'aime", translation: 'Gosto de pimenta.', tip: '“Je” também junta com vogal: “J\'aime”.' },
      { form: 'question', text: 'Tu aimes le piment ?', highlight: 'Tu aimes', translation: 'Você gosta de pimenta?', tip: 'Pergunta direta só com a entonação.' },
    ],
  },
}

const ptJa: Record<string, PhrasePattern> = {
  'ジュリアンです': {
    variants: [
      { form: 'affirmative', text: 'ジュリアンです', highlight: 'です', translation: 'Sou o Julian', tip: 'Em japonês o verbo (“です”) vai sempre no fim da frase.' },
      { form: 'negative', text: 'ジュリアンじゃないです', highlight: 'じゃないです', translation: 'Não sou o Julian', tip: 'Troque “です” por “じゃないです” para negar.' },
      { form: 'question', text: 'ジュリアンですか？', highlight: 'か', translation: 'Você é o Julian?', tip: 'Colocar “か” no fim transforma qualquer frase educada em pergunta.' },
      { form: 'past', text: 'ジュリアンでした', highlight: 'でした', translation: 'Era o Julian', tip: 'No passado educado, “です” vira “でした”.' },
    ],
  },
  'わかった': {
    variants: [
      { form: 'past', text: 'わかった', highlight: 'た', translation: 'Entendi', tip: '“-た” no fim marca o passado informal.' },
      { form: 'negative', text: 'わからない', highlight: 'ない', translation: 'Não entendo / Não sei', tip: '“-ない” no fim marca a negativa informal.' },
      { form: 'question', text: 'わかった？', highlight: '？', translation: 'Entendeu?', tip: 'Entre amigos, basta subir o tom no fim sem usar “か”.' },
    ],
  },
  'わからない': {
    variants: [
      { form: 'negative', text: 'わからない', highlight: 'ない', translation: 'Não entendo / Não sei', tip: 'Negativa informal termina em “-ない”.' },
      { form: 'affirmative', text: 'わかる', highlight: 'る', translation: 'Entendo / Sei', tip: 'Forma de dicionário (presente/futuro informal): “わかる”.' },
      { form: 'question', text: 'わかりますか？', highlight: 'ますか', translation: 'Você entende? (educado)', tip: 'Na forma educada: “-ます” + “か” para perguntar.' },
      { form: 'past', text: 'わからなかった', highlight: 'なかった', translation: 'Não entendi', tip: 'Passado negativo: “-ない” vira “-なかった”.' },
    ],
  },
  '駅はどこですか？': {
    variants: [
      { form: 'question', text: '駅はどこですか？', highlight: 'どこですか', translation: 'Onde fica a estação?', tip: 'Tema (“駅は”) + pergunta (“どこ”) + “ですか？”.' },
      { form: 'affirmative', text: '駅はここです', highlight: 'ここです', translation: 'A estação é aqui', tip: 'Troque “どこ” (onde) pela resposta “ここ” (aqui) e tire o “か”.' },
      { form: 'negative', text: '駅はここじゃないです', highlight: 'じゃないです', translation: 'A estação não é aqui', tip: '“じゃないです” nega o substantivo/lugar.' },
    ],
  },
  'おいしい！': {
    variants: [
      { form: 'affirmative', text: 'おいしい！', highlight: 'い', translation: 'É gostoso!', tip: 'Adjetivos em “-い” mudam o final como verbos.' },
      { form: 'negative', text: 'おいしくない', highlight: 'くない', translation: 'Não é gostoso', tip: 'Troque o “-い” final por “-くない” para negar.' },
      { form: 'past', text: 'おいしかった', highlight: 'かった', translation: 'Estava gostoso', tip: 'Troque o “-い” final por “-かった” para o passado.' },
      { form: 'question', text: 'おいしいですか？', highlight: 'ですか', translation: 'Está gostoso? (educado)', tip: 'Junte “ですか？” para perguntar de forma educada.' },
    ],
  },
  '近い': {
    variants: [
      { form: 'affirmative', text: '近い', highlight: 'い', translation: 'É perto', tip: 'Adjetivo em “-い” já funciona como predicado.' },
      { form: 'negative', text: '近くない', highlight: 'くない', translation: 'Não é perto', tip: 'Troque “-い” por “-くない”.' },
      { form: 'past', text: '近かった', highlight: 'かった', translation: 'Era perto', tip: 'Troque “-い” por “-かった”.' },
      { form: 'question', text: '近いですか？', highlight: 'ですか', translation: 'É perto?', tip: 'Adicione “ですか？” para perguntar.' },
    ],
  },
}

const hrJa: Record<string, PhrasePattern> = {
  'カットです': {
    variants: [
      { form: 'affirmative', text: 'カットです', highlight: 'です', translation: 'Ja sam Kat', tip: 'U japanskom glagol („です”) uvijek ide na kraj rečenice.' },
      { form: 'negative', text: 'カットじゃないです', highlight: 'じゃないです', translation: 'Nisam Kat', tip: 'Zamijeni „です” sa „じゃないです” za negaciju.' },
      { form: 'question', text: 'カットですか？', highlight: 'か', translation: 'Jesi li Kat?', tip: 'Dodaj „か” na kraj da napraviš pitanje.' },
      { form: 'past', text: 'カットでした', highlight: 'でした', translation: 'Bila je Kat', tip: 'U prošlosti „です” postaje „でした”.' },
    ],
  },
  'わかった': {
    variants: [
      { form: 'past', text: 'わかった', highlight: 'た', translation: 'Razumjela sam', tip: '„-た” na kraju označava opuštenu prošlost.' },
      { form: 'negative', text: 'わからない', highlight: 'ない', translation: 'Ne razumijem / Ne znam', tip: '„-ない” na kraju označava negaciju.' },
      { form: 'question', text: 'わかった？', highlight: '？', translation: 'Razumiješ?', tip: 'Među prijateljima samo podigni glas bez „か”.' },
    ],
  },
  'わからない': {
    variants: [
      { form: 'negative', text: 'わからない', highlight: 'ない', translation: 'Ne razumijem', tip: 'Opuštena negacija završava na „-ない”.' },
      { form: 'affirmative', text: 'わかる', highlight: 'る', translation: 'Razumijem', tip: 'Osnovni oblik (sadašnjost/budućnost): „わかる”.' },
      { form: 'question', text: 'わかりますか？', highlight: 'ますか', translation: 'Razumijete li? (pristojno)', tip: 'Pristojno pitanje: „-ます” + „か”.' },
      { form: 'past', text: 'わからなかった', highlight: 'なかった', translation: 'Nisam razumjela', tip: 'Prošla negacija: „-ない” postaje „-なかった”.' },
    ],
  },
  '駅はどこですか？': {
    variants: [
      { form: 'question', text: '駅はどこですか？', highlight: 'どこですか', translation: 'Gdje je stanica?', tip: 'Tema („駅は”) + pitanje („どこ”) + „ですか？”.' },
      { form: 'affirmative', text: '駅はここです', highlight: 'ここです', translation: 'Stanica je ovdje', tip: 'Zamijeni „どこ” (gdje) s „ここ” (ovdje) i makni „か”.' },
      { form: 'negative', text: '駅はここじゃないです', highlight: 'じゃないです', translation: 'Stanica nije ovdje', tip: '„じゃないです” niječe mjesto ili imenicu.' },
    ],
  },
  'おいしい！': {
    variants: [
      { form: 'affirmative', text: 'おいしい！', highlight: 'い', translation: 'Fino je!', tip: 'Pridjevi na „-い” mijenjaju kraj kao glagoli.' },
      { form: 'negative', text: 'おいしくない', highlight: 'くない', translation: 'Nije fino', tip: 'Zamijeni „-い” sa „-くない” za negaciju.' },
      { form: 'past', text: 'おいしかった', highlight: 'かった', translation: 'Bilo je fino', tip: 'Zamijeni „-い” sa „-かった” za prošlost.' },
      { form: 'question', text: 'おいしいですか？', highlight: 'ですか', translation: 'Je li fino?', tip: 'Dodaj „ですか？” za pristojno pitanje.' },
    ],
  },
  '近い': {
    variants: [
      { form: 'affirmative', text: '近い', highlight: 'い', translation: 'Blizu je', tip: 'Pridjev na „-い” stoji sam kao rečenica.' },
      { form: 'negative', text: '近くない', highlight: 'くない', translation: 'Nije blizu', tip: '„-い” prelazi u „-くない”.' },
      { form: 'past', text: '近かった', highlight: 'かった', translation: 'Bilo je blizu', tip: '„-い” prelazi u „-かった”.' },
      { form: 'question', text: '近いですか？', highlight: 'ですか', translation: 'Je li blizu?', tip: 'Dodaj „ですか？” za pitanje.' },
    ],
  },
}

const hrPt: Record<string, PhrasePattern> = {
  'Eu moro em Zagreb': {
    variants: [
      { form: 'affirmative', text: 'Eu moro em Zagreb', highlight: 'moro', translation: 'Živim u Zagrebu', tip: 'Uz „eu” glagol obično završava na „-o”.' },
      { form: 'negative', text: 'Eu não moro em Zagreb', highlight: 'não', translation: 'Ne živim u Zagrebu', tip: 'Samo stavi „não” ispred glagola.' },
      { form: 'question', text: 'Você mora em Zagreb?', highlight: 'mora', translation: 'Živiš li u Zagrebu?', tip: 'Red riječi ostaje isti, samo se mijenja ton (i glagol za „você”).' },
      { form: 'past', text: 'Eu morei em Zagreb', highlight: 'morei', translation: 'Živio/živjela sam u Zagrebu', tip: 'Glagoli na „-ar” uz „eu” u prošlosti dobiju „-ei”.' },
      { form: 'future', text: 'Eu vou morar em Zagreb', highlight: 'vou morar', translation: 'Živjet ću u Zagrebu', tip: 'Budućnost u govoru: „vou” + infinitiv.' },
    ],
  },
  'Eu não como carne': {
    variants: [
      { form: 'negative', text: 'Eu não como carne', highlight: 'não como', translation: 'Ne jedem meso', tip: '„Não” ide uvijek odmah ispred glagola.' },
      { form: 'affirmative', text: 'Eu como carne', highlight: 'como', translation: 'Jedem meso', tip: 'Makni „não” i rečenica je potvrdna.' },
      { form: 'question', text: 'Você come carne?', highlight: 'come', translation: 'Jedeš li meso?', tip: 'Uz „você”, glagoli na „-er” završavaju na „-e”.' },
      { form: 'past', text: 'Eu comi carne', highlight: 'comi', translation: 'Jeo/jela sam meso', tip: 'Glagoli na „-er” uz „eu” u prošlosti: „-i”.' },
    ],
  },
  'Eu tenho tempo': {
    variants: [
      { form: 'affirmative', text: 'Eu tenho tempo', highlight: 'tenho', translation: 'Imam vremena', tip: '„Ter” je nepravilan: „eu tenho”.' },
      { form: 'negative', text: 'Eu não tenho tempo', highlight: 'não tenho', translation: 'Nemam vremena', tip: 'Dodaj „não” ispred „tenho”.' },
      { form: 'question', text: 'Você tem tempo?', highlight: 'tem', translation: 'Imaš li vremena?', tip: 'Uz „você” oblik je „tem”.' },
      { form: 'future', text: 'Eu vou ter tempo', highlight: 'vou ter', translation: 'Imat ću vremena', tip: '„Vou” + infinitiv „ter”.' },
    ],
  },
  'Eu sou croata': {
    variants: [
      { form: 'affirmative', text: 'Eu sou croata', highlight: 'sou', translation: 'Ja sam iz Hrvatske', tip: 'Za trajno (tko si): glagol „ser” → „sou”.' },
      { form: 'negative', text: 'Eu não sou croata', highlight: 'não sou', translation: 'Nisam iz Hrvatske', tip: 'Stavi „não” ispred „sou”.' },
      { form: 'question', text: 'Você é croata?', highlight: 'é', translation: 'Jesi li iz Hrvatske?', tip: 'Uz „você”, „ser” je „é”.' },
    ],
  },
  'Tô cansada': {
    variants: [
      { form: 'affirmative', text: 'Tô cansada', highlight: 'Tô', translation: 'Umorna sam', tip: '„Tô” je govorni oblik od „estou” (kako si sada).' },
      { form: 'negative', text: 'Não tô cansada', highlight: 'Não tô', translation: 'Nisam umorna', tip: '„Não” ide ispred „tô”.' },
      { form: 'question', text: 'Você tá cansada?', highlight: 'tá', translation: 'Jesi li umorna?', tip: 'Uz „você”, „está” se u govoru skraćuje na „tá”.' },
      { form: 'past', text: 'Eu tava cansada', highlight: 'tava', translation: 'Bila sam umorna', tip: 'U govoru je „estava” samo „tava”.' },
    ],
  },
  'A gente fala croata': {
    variants: [
      { form: 'affirmative', text: 'A gente fala croata', highlight: 'A gente fala', translation: 'Govorimo hrvatski', tip: '„A gente” znači „mi”, ali glagol je u jednini („fala”).' },
      { form: 'negative', text: 'A gente não fala croata', highlight: 'não fala', translation: 'Ne govorimo hrvatski', tip: '„Não” stoji između „a gente” i glagola.' },
      { form: 'future', text: 'A gente vai falar croata', highlight: 'vai falar', translation: 'Govorit ćemo hrvatski', tip: 'Budućnost: „a gente vai” + infinitiv.' },
    ],
  },
}

const enPt: Record<string, PhrasePattern> = {
  'Tô bem': {
    variants: [
      { form: 'affirmative', text: 'Tô bem', highlight: 'Tô', translation: "I'm fine", tip: '“Tô” is spoken “estou” (how you are right now).' },
      { form: 'negative', text: 'Não tô bem', highlight: 'Não tô', translation: "I'm not fine", tip: 'Just put “não” right before the verb.' },
      { form: 'question', text: 'Você tá bem?', highlight: 'tá', translation: 'Are you alright?', tip: 'No word-order flip for questions — just raise your voice.' },
      { form: 'past', text: 'Eu tava bem', highlight: 'tava', translation: 'I was fine', tip: '“Tava” is spoken “estava” (was).' },
    ],
  },
  'Tô com fome': {
    variants: [
      { form: 'affirmative', text: 'Tô com fome', highlight: 'com fome', translation: "I'm hungry", tip: 'Literally “I am with hunger”.' },
      { form: 'negative', text: 'Não tô com fome', highlight: 'Não tô', translation: "I'm not hungry", tip: 'Put “não” before “tô”.' },
      { form: 'question', text: 'Você tá com fome?', highlight: 'tá', translation: 'Are you hungry?', tip: '“Você” uses “tá” (short for “está”).' },
      { form: 'past', text: 'Eu tava com fome', highlight: 'tava', translation: 'I was hungry', tip: 'Switch “tô” to “tava” for the past.' },
    ],
  },
  'Tô chegando': {
    variants: [
      { form: 'affirmative', text: 'Tô chegando', highlight: 'chegando', translation: "I'm arriving", tip: '“Tô” + “-ndo” works just like English “am + -ing”.' },
      { form: 'negative', text: 'Não tô chegando ainda', highlight: 'Não tô', translation: "I'm not arriving yet", tip: 'Put “não” before “tô”.' },
      { form: 'past', text: 'Eu cheguei', highlight: 'cheguei', translation: 'I arrived', tip: 'Past of “-ar” verbs for “eu” ends in “-ei”.' },
      { form: 'future', text: 'Vou chegar já', highlight: 'Vou chegar', translation: "I'm going to arrive soon", tip: 'Spoken future is “vou” + infinitive.' },
    ],
  },
  'Bora comer?': {
    variants: [
      { form: 'question', text: 'Bora comer?', highlight: 'Bora', translation: 'Shall we eat?', tip: '“Bora” (from “vamos embora”) + infinitive makes a casual “let\'s”.' },
      { form: 'affirmative', text: 'Vamos comer', highlight: 'Vamos', translation: "Let's eat", tip: 'More neutral than “bora”: “vamos” + infinitive.' },
      { form: 'negative', text: 'Não vamos comer agora', highlight: 'Não vamos', translation: "We're not going to eat now", tip: '“Não” goes before “vamos”.' },
    ],
  },
  'Eu me chamo Ana': {
    variants: [
      { form: 'affirmative', text: 'Eu me chamo Ana', highlight: 'me chamo', translation: 'My name is Ana', tip: 'Literally “I call myself Ana”.' },
      { form: 'negative', text: 'Eu não me chamo Ana', highlight: 'não me chamo', translation: "My name isn't Ana", tip: '“Não” goes before “me chamo”.' },
      { form: 'question', text: 'Como você se chama?', highlight: 'se chama', translation: "What's your name?", tip: 'For “você”, “me chamo” becomes “se chama”.' },
    ],
  },
  'A gente se vê': {
    variants: [
      { form: 'affirmative', text: 'A gente se vê', highlight: 'A gente', translation: 'See you', tip: '“A gente” means “we” in speech, but takes the singular verb (“vê”).' },
      { form: 'future', text: 'A gente vai se ver', highlight: 'vai se ver', translation: "We're going to see each other", tip: 'Future with “a gente”: “vai” + infinitive.' },
      { form: 'past', text: 'A gente se viu ontem', highlight: 'se viu', translation: 'We saw each other yesterday', tip: 'Past of “ver” for “a gente”: “viu”.' },
    ],
  },
}

const esPt: Record<string, PhrasePattern> = {
  'Tô bem': {
    variants: [
      { form: 'affirmative', text: 'Tô bem', highlight: 'Tô', translation: 'Estoy bien', tip: '“Tô” es la forma hablada de “estou”.' },
      { form: 'negative', text: 'Não tô bem', highlight: 'Não tô', translation: 'No estoy bien', tip: 'Poné “não” justo antes del verbo.' },
      { form: 'question', text: 'Você tá bem?', highlight: 'tá', translation: '¿Estás bien?', tip: 'Igual que en español, solo cambia la entonación.' },
      { form: 'past', text: 'Eu tava bem', highlight: 'tava', translation: 'Estaba bien', tip: '“Tava” es la forma hablada de “estava”.' },
    ],
  },
  'Tô duro': {
    variants: [
      { form: 'affirmative', text: 'Tô duro', highlight: 'Tô', translation: 'No tengo un mango', tip: '“Estar” sirve para estados temporales; en el habla se dice “tô”.' },
      { form: 'negative', text: 'Não tô duro', highlight: 'Não tô', translation: 'No estoy sin plata', tip: '“Não” va siempre antes del verbo.' },
      { form: 'past', text: 'Eu tava duro', highlight: 'tava', translation: 'Estaba sin plata', tip: 'Cambiá “tô” por “tava” para hablar del pasado.' },
    ],
  },
  'A gente se vê': {
    variants: [
      { form: 'affirmative', text: 'A gente se vê', highlight: 'A gente', translation: 'Nos vemos', tip: '“A gente” significa “nosotros”, pero el verbo va en singular (“vê”).' },
      { form: 'future', text: 'A gente vai se ver', highlight: 'vai se ver', translation: 'Nos vamos a ver', tip: 'Futuro hablado: “vai” + infinitivo (sin “a”).' },
      { form: 'past', text: 'A gente se viu ontem', highlight: 'se viu', translation: 'Nos vimos ayer', tip: 'Pasado de “ver” con “a gente”: “viu”.' },
    ],
  },
  'Eu me chamo Ana': {
    variants: [
      { form: 'affirmative', text: 'Eu me chamo Ana', highlight: 'me chamo', translation: 'Me llamo Ana', tip: 'En Brasil el pronombre “me” suele ir antes del verbo.' },
      { form: 'negative', text: 'Eu não me chamo Ana', highlight: 'não me chamo', translation: 'No me llamo Ana', tip: '“Não” va antes de “me chamo”.' },
      { form: 'question', text: 'Como você se chama?', highlight: 'se chama', translation: '¿Cómo te llamás?', tip: 'Con “você” se usa “se chama”.' },
    ],
  },
  'É por minha conta': {
    variants: [
      { form: 'affirmative', text: 'É por minha conta', highlight: 'É', translation: 'Invito yo', tip: '“É” es “es” (verbo “ser”).' },
      { form: 'negative', text: 'Não é por minha conta', highlight: 'Não é', translation: 'No es por mi cuenta', tip: 'Agregá “não” antes de “é”.' },
      { form: 'past', text: 'Foi por minha conta', highlight: 'Foi', translation: 'Fue por mi cuenta', tip: 'En pasado, “é” pasa a “foi”.' },
      { form: 'future', text: 'Vai ser por minha conta', highlight: 'Vai ser', translation: 'Va a ser por mi cuenta', tip: 'Futuro hablado: “vai” + “ser” (sin “a” en el medio).' },
    ],
  },
  'Tudo bem?': {
    variants: [
      { form: 'question', text: 'Tudo bem?', highlight: 'Tudo bem?', translation: '¿Todo bien?', tip: 'En portugués no se usa el signo “¿” al principio.' },
      { form: 'affirmative', text: 'Tá tudo bem', highlight: 'Tá', translation: 'Está todo bien', tip: '“Tá” es la forma hablada de “está”.' },
      { form: 'negative', text: 'Não tá tudo bem', highlight: 'Não tá', translation: 'No está todo bien', tip: '“Não” delante de “tá”.' },
    ],
  },
}

const itPt: Record<string, PhrasePattern> = {
  'Tô bem': {
    variants: [
      { form: 'affirmative', text: 'Tô bem', highlight: 'Tô', translation: 'Sto bene', tip: '“Tô” è la forma parlata di “estou”.' },
      { form: 'negative', text: 'Não tô bem', highlight: 'Não tô', translation: 'Non sto bene', tip: 'Basta mettere “não” prima del verbo.' },
      { form: 'question', text: 'Você tá bem?', highlight: 'tá', translation: 'Stai bene?', tip: 'Nessun cambio d’ordine: basta l’intonazione.' },
      { form: 'past', text: 'Eu tava bem', highlight: 'tava', translation: 'Stavo bene', tip: '“Tava” è la forma parlata di “estava”.' },
    ],
  },
  'Não entendi.': {
    variants: [
      { form: 'negative', text: 'Não entendi.', highlight: 'Não entendi', translation: 'Non ho capito.', tip: '“Não” prima del verbo al passato semplice (“entendi”).' },
      { form: 'affirmative', text: 'Entendi.', highlight: 'Entendi', translation: 'Ho capito.', tip: 'In portoghese il passato è una parola sola (senza ausiliare).' },
      { form: 'question', text: 'Você entendeu?', highlight: 'entendeu', translation: 'Hai capito?', tip: 'Con “você”, i verbi in “-er” al passato finiscono in “-eu”.' },
    ],
  },
  'Ainda não sei.': {
    variants: [
      { form: 'negative', text: 'Ainda não sei.', highlight: 'não sei', translation: 'Non lo so ancora.', tip: '“Não” va subito prima di “sei” (so).' },
      { form: 'affirmative', text: 'Eu sei.', highlight: 'sei', translation: 'Lo so.', tip: 'Senza “não”, la frase è affermativa.' },
      { form: 'question', text: 'Você sabe?', highlight: 'sabe', translation: 'Lo sai?', tip: 'Con “você”, “saber” diventa “sabe”.' },
      { form: 'past', text: 'Eu não sabia.', highlight: 'sabia', translation: 'Non lo sapevo.', tip: 'Passato imperfetto: “sabia”.' },
    ],
  },
  'Pode repetir?': {
    variants: [
      { form: 'question', text: 'Pode repetir?', highlight: 'Pode', translation: 'Puoi ripetere?', tip: '“Poder” con “você” è “pode” + infinito.' },
      { form: 'affirmative', text: 'Eu posso repetir.', highlight: 'posso', translation: 'Posso ripetere.', tip: 'Per “eu”, “poder” è “posso”.' },
      { form: 'negative', text: 'Não posso repetir.', highlight: 'Não posso', translation: 'Non posso ripetere.', tip: 'Metti “não” prima di “posso”.' },
    ],
  },
  'Sou do Rio de Janeiro.': {
    variants: [
      { form: 'affirmative', text: 'Sou do Rio de Janeiro.', highlight: 'Sou', translation: 'Sono di Rio de Janeiro.', tip: 'Per l’origine si usa “ser” (“sou”).' },
      { form: 'negative', text: 'Não sou do Rio.', highlight: 'Não sou', translation: 'Non sono di Rio.', tip: '“Não” prima di “sou”.' },
      { form: 'question', text: 'Você é do Rio?', highlight: 'é', translation: 'Sei di Rio?', tip: 'Con “você”, “ser” è “é”.' },
    ],
  },
  'O que você vai fazer hoje?': {
    variants: [
      { form: 'future', text: 'O que você vai fazer hoje?', highlight: 'vai fazer', translation: 'Che fai oggi?', tip: 'Futuro parlato: “vai” + infinito (“fazer”).' },
      { form: 'affirmative', text: 'Eu vou sair hoje.', highlight: 'vou sair', translation: 'Esco oggi.', tip: 'Per “eu”, si usa “vou” + infinito.' },
      { form: 'negative', text: 'Não vou fazer nada.', highlight: 'Não vou', translation: 'Non faccio niente.', tip: '“Não” si mette prima di “vou”.' },
    ],
  },
}

const frPt: Record<string, PhrasePattern> = {
  'Eu tô perdido.': {
    variants: [
      { form: 'affirmative', text: 'Eu tô perdido.', highlight: 'tô', translation: 'Je suis perdu.', tip: '« Tô » est la forme parlée de « estou » (état du moment).' },
      { form: 'negative', text: 'Eu não tô perdido.', highlight: 'não tô', translation: 'Je ne suis pas perdu.', tip: 'Un seul mot « não » devant le verbe suffit pour nier.' },
      { form: 'question', text: 'Você tá perdido?', highlight: 'tá', translation: 'Tu es perdu ?', tip: 'Même ordre des mots, seule l’intonation monte.' },
      { form: 'past', text: 'Eu tava perdido.', highlight: 'tava', translation: "J'étais perdu.", tip: '« Tava » est la forme parlée de « estava ».' },
    ],
  },
  'Eu sou francês.': {
    variants: [
      { form: 'affirmative', text: 'Eu sou francês.', highlight: 'sou', translation: 'Je suis français.', tip: 'Pour ce que l’on est durablement : verbe « ser » (« sou »).' },
      { form: 'negative', text: 'Eu não sou francês.', highlight: 'não sou', translation: 'Je ne suis pas français.', tip: '« Não » se place juste avant « sou ».' },
      { form: 'question', text: 'Você é francês?', highlight: 'é', translation: 'Tu es français ?', tip: 'Avec « você », « ser » devient « é ».' },
    ],
  },
  'Eu não gosto de pimenta.': {
    variants: [
      { form: 'negative', text: 'Eu não gosto de pimenta.', highlight: 'não gosto', translation: "Je n'aime pas le piment.", tip: 'Pas besoin de « pas » après le verbe : juste « não » avant.' },
      { form: 'affirmative', text: 'Eu gosto de pimenta.', highlight: 'gosto de', translation: "J'aime le piment.", tip: '« Gostar » demande toujours « de ».' },
      { form: 'question', text: 'Você gosta de pimenta?', highlight: 'gosta', translation: 'Tu aimes le piment ?', tip: 'Avec « você », les verbes en « -ar » finissent en « -a ».' },
      { form: 'past', text: 'Eu gostei da pimenta.', highlight: 'gostei', translation: "J'ai aimé le piment.", tip: 'Passé simple en un seul mot : « gostei ».' },
    ],
  },
  'Não entendi.': {
    variants: [
      { form: 'negative', text: 'Não entendi.', highlight: 'Não entendi', translation: "Je n'ai pas compris.", tip: 'En portugais le passé se dit en un mot, avec « não » devant.' },
      { form: 'affirmative', text: 'Entendi.', highlight: 'Entendi', translation: "J'ai compris.", tip: 'Sans « não », la phrase devient affirmative.' },
      { form: 'question', text: 'Você entendeu?', highlight: 'entendeu', translation: 'Tu as compris ?', tip: 'Avec « você », les verbes en « -er » au passé finissent en « -eu ».' },
    ],
  },
  'Eu corto os legumes.': {
    variants: [
      { form: 'affirmative', text: 'Eu corto os legumes.', highlight: 'corto', translation: 'Je coupe les légumes.', tip: 'Avec « eu », les verbes réguliers finissent en « -o ».' },
      { form: 'negative', text: 'Eu não corto os legumes.', highlight: 'não corto', translation: 'Je ne coupe pas les légumes.', tip: 'Place « não » devant le verbe.' },
      { form: 'past', text: 'Eu cortei os legumes.', highlight: 'cortei', translation: "J'ai coupé les légumes.", tip: 'Passé en « -ei » pour les verbes en « -ar ».' },
      { form: 'future', text: 'Eu vou cortar os legumes.', highlight: 'vou cortar', translation: 'Je vais couper les légumes.', tip: 'Futur proche : « vou » + infinitif.' },
    ],
  },
  'Vou querer um pão de queijo.': {
    variants: [
      { form: 'future', text: 'Vou querer um pão de queijo.', highlight: 'Vou querer', translation: 'Je vais prendre un pain au fromage.', tip: '« Vou » + infinitif forme le futur parlé.' },
      { form: 'negative', text: 'Não vou querer.', highlight: 'Não vou', translation: 'Je ne vais pas en prendre.', tip: '« Não » se met devant l’auxiliaire « vou ».' },
      { form: 'question', text: 'Você vai querer?', highlight: 'vai querer', translation: 'Tu vas en prendre ?', tip: 'Avec « você », « vou » devient « vai ».' },
    ],
  },
}

const jaPt: Record<string, PhrasePattern> = {
  'Tô bem': {
    variants: [
      { form: 'affirmative', text: 'Tô bem', highlight: 'Tô', translation: '元気だよ', tip: 'tô は estou（今の状態）の話し言葉です。' },
      { form: 'negative', text: 'Não tô bem', highlight: 'Não tô', translation: '元気じゃない', tip: '動詞の前に não を置くだけで否定になります。' },
      { form: 'question', text: 'Você tá bem?', highlight: 'tá', translation: '元気？', tip: '語順は変えず、語尾を上げるだけで疑問文になります。' },
      { form: 'past', text: 'Eu tava bem', highlight: 'tava', translation: '元気だった', tip: 'tava は estava（過去）の話し言葉です。' },
    ],
  },
  'Tô com fome': {
    variants: [
      { form: 'affirmative', text: 'Tô com fome', highlight: 'com fome', translation: 'おなかすいた', tip: '直訳は「空腹と一緒にいる」です。' },
      { form: 'negative', text: 'Não tô com fome', highlight: 'Não tô', translation: 'おなかすいてない', tip: 'tô の前に não を置きます。' },
      { form: 'question', text: 'Você tá com fome?', highlight: 'tá', translation: 'おなかすいた？', tip: 'você のときは tô ではなく tá を使います。' },
      { form: 'past', text: 'Eu tava com fome', highlight: 'tava', translation: 'おなかすいてた', tip: '過去形は tava に変えます。' },
    ],
  },
  'Tô perdido.': {
    variants: [
      { form: 'affirmative', text: 'Tô perdido.', highlight: 'Tô', translation: '道に迷った', tip: '女性なら perdida になります。' },
      { form: 'negative', text: 'Não tô perdido.', highlight: 'Não tô', translation: '迷ってない', tip: '動詞の前に não を置きます。' },
      { form: 'question', text: 'Você tá perdido?', highlight: 'tá', translation: '道に迷ったの？', tip: 'você の形は tá です。' },
    ],
  },
  'Esse ônibus vai pro Centro?': {
    variants: [
      { form: 'question', text: 'Esse ônibus vai pro Centro?', highlight: 'vai', translation: 'このバスはセントロに行きますか？', tip: '語順は肯定文と同じで、語尾を上げます。' },
      { form: 'affirmative', text: 'Esse ônibus vai pro Centro.', highlight: 'vai', translation: 'このバスはセントロに行きます', tip: '主語 + 動詞(vai) + 行き先 の順番です。' },
      { form: 'negative', text: 'Esse ônibus não vai pro Centro.', highlight: 'não vai', translation: 'このバスはセントロに行きません', tip: 'vai の前に não を入れます。' },
    ],
  },
  'Bora comer?': {
    variants: [
      { form: 'question', text: 'Bora comer?', highlight: 'Bora', translation: '食べに行こうか？', tip: 'bora + 動詞の原形で「〜しようよ」になります。' },
      { form: 'affirmative', text: 'Vamos comer.', highlight: 'Vamos', translation: '食べよう', tip: 'bora より少し丁寧な言い方が vamos です。' },
      { form: 'negative', text: 'Não vamos comer agora.', highlight: 'Não vamos', translation: '今は食べないよ', tip: 'vamos の前に não を置きます。' },
    ],
  },
  'Tem troco?': {
    variants: [
      { form: 'question', text: 'Tem troco?', highlight: 'Tem', translation: 'おつりはありますか？', tip: 'tem（ある／持っている）だけで疑問文になります。' },
      { form: 'affirmative', text: 'Tem troco.', highlight: 'Tem', translation: 'おつりはあります', tip: '語尾を下げればそのまま肯定の返事になります。' },
      { form: 'negative', text: 'Não tem troco.', highlight: 'Não tem', translation: 'おつりはありません', tip: 'tem の前に não を置きます。' },
    ],
  },
}

export const patternsByCourse: Record<string, Record<string, PhrasePattern>> = {
  'pt-hr': ptHr,
  'pt-en': ptEn,
  'pt-es': ptEs,
  'pt-it': ptIt,
  'pt-fr': ptFr,
  'pt-ja': ptJa,
  'hr-ja': hrJa,
  'hr-pt': hrPt,
  'en-pt': enPt,
  'es-pt': esPt,
  'it-pt': itPt,
  'fr-pt': frPt,
  'ja-pt': jaPt,
}

export const patternOf = (course: string, front: string): PhrasePattern | undefined => patternsByCourse[course]?.[front]
