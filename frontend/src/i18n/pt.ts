export type DelayUnit = 'minute' | 'day' | 'month' | 'year'

/** Interface texts for people who speak Brazilian Portuguese. */
export const pt = {
  lang: 'pt-BR',
  slogan: 'fichas de idiomas, um dia de cada vez',
  loading: 'Carregando…',
  retry: 'Tentar de novo',
  login: 'Entrar',
  logout: 'Sair',
  signup: 'Criar conta',

  headline: 'Aprenda a falar como quem é de lá.',
  pitch: 'Gírias, cumprimentos e mensagens do jeito que as pessoas falam na rua, com pronúncia escrita para você ler.',
  iSpeak: 'Eu falo',
  iWantToLearn: 'Quero aprender',
  start: 'Começar',
  cardCount: (n: number) => (n === 1 ? '1 ficha' : `${n} fichas`),

  loginSubtitle: 'Suas fichas estão onde você parou.',
  signupSubtitle: 'Seu progresso fica salvo e vai com você para qualquer aparelho.',
  loggingIn: 'Entrando…',
  signingUp: 'Criando conta…',
  noAccount: 'Ainda não tem conta?',
  haveAccount: 'Já tem conta?',
  email: 'E-mail',
  password: 'Senha',
  passwordHint: 'Use 8 caracteres ou mais.',
  show: 'Mostrar',
  hide: 'Ocultar',
  showPassword: 'Mostrar a senha',
  hidePassword: 'Ocultar a senha',
  changeCourse: 'Trocar de idioma',

  decks: 'Baralhos',
  backToDecks: 'Voltar aos baralhos',
  hiddenCards: (n: number) =>
    n === 1 ? '1 ficha com palavrão está escondida.' : `${n} fichas com palavrão estão escondidas.`,
  showProfanity: 'Mostrar palavrões',
  hideProfanity: 'Esconder palavrões',
  notReviewed: 'Estas fichas ainda não foram revisadas por quem nasceu lá.',

  study: 'Estudar',
  studyAll: 'Estudar tudo',
  allDecks: 'Todos os baralhos',
  deck: 'Baralho',
  seeCards: 'Ver fichas',
  toReview: (n: number) => `${n} para revisar`,
  newCards: (n: number) => (n === 1 ? '1 nova' : `${n} novas`),
  flip: 'Virar ficha',
  grades: ['Errei', 'Difícil', 'Bom', 'Fácil'],
  /** Short text under each grade: when the card comes back. */
  delay: (n: number, unit: DelayUnit) => {
    const value = n.toLocaleString('pt-BR')
    if (unit === 'minute') return `${value} min`
    if (unit === 'day') return `${value} d`
    if (unit === 'month') return n === 1 ? '1 mês' : `${value} meses`
    return n === 1 ? '1 ano' : `${value} anos`
  },
  shortcuts: 'Espaço vira a ficha, 1 a 4 dão a nota, O repete a voz e Esc faz ela parar.',
  listen: 'Ouvir',
  autoRead: 'Ler em voz alta',
  slow: 'Devagar',
  syntheticVoice: 'Voz sintética',
  browserVoice: (name: string) => `Voz do navegador: ${name}`,
  noVoice: 'Este navegador não tem voz para esse idioma.',
  doneTitle: 'Por hoje é só',
  nothingToReview: 'Não há nada para revisar agora.',
  nextReview: (when: string) => `A próxima revisão é ${when}.`,
  newTomorrow: (n: number) =>
    n === 1 ? 'Ainda há 1 ficha nova esperando. Amanhã tem mais.' : `Ainda há ${n} fichas novas esperando. Amanhã tem mais.`,
  unsaved: 'Suas últimas respostas ainda não foram salvas.',
  notReviewedShort: 'Não revisada por nativo',

  restart: 'Recomeçar',
  restartTitle: 'O que você quer recomeçar?',
  undoToday: 'Desfazer o que estudei hoje',
  undoTodayHelp: 'Cada ficha volta a ser como era antes de hoje, em todos os idiomas.',
  resetDeck: 'Zerar este baralho',
  resetDeckHelp: 'Todas as fichas dele voltam a ser novas e aparecem de uma vez, sem limite por dia.',
  resetDeckChoose: 'Escolha um baralho na lista para poder zerar.',
  cancel: 'Cancelar',
  confirmUndoToday: 'Desfazer o que você estudou hoje?',
  confirmUndoTodayHelp: 'As respostas de hoje são apagadas em todos os idiomas. Não dá para voltar atrás.',
  undo: 'Desfazer',
  confirmResetDeck: (name: string) => `Zerar “${name}”?`,
  confirmResetDeckHelp: 'Você perde todo o progresso deste baralho. Não dá para voltar atrás.',
  reset: 'Zerar baralho',

  today: 'Hoje',
  todayDone: 'Tudo em dia por hoje.',
  seenCards: (seen: number, total: number) => `${seen} de ${total} fichas vistas`,

  settings: 'Configurações',
  settingsSaved: 'Configurações salvas.',
  appearance: 'Aparência',
  themes: { system: 'Igual ao aparelho', light: 'Claro', dark: 'Escuro' },
  newPerDay: 'Fichas novas por dia',
  newPerDayHelp: 'As revisões não entram nessa conta.',
  voice: 'Voz',
  content: 'Conteúdo',

  translation: 'Tradução',
  onTheStreet: 'Na rua',
  registers: { rua: 'Gíria, entre amigos', neutro: 'Serve com qualquer pessoa', formal: 'Formal' },
  moreCommonIn: (place: string) => `Mais comum em ${place}`,
  regions: {
    zagreb: 'Zagreb',
    dalmacia: 'Split e no litoral',
    eslavonia: 'Osijek e na Eslavônia',
    'buenos-aires': 'Buenos Aires',
    rio: 'Rio de Janeiro',
  } as Record<string, string>,
  profanity: ['', 'Informal', 'Palavrão', 'Ofensivo'],

  errors: {
    offline: 'Sem conexão com o servidor. Confira sua internet e tente de novo.',
    unknown: 'O servidor não respondeu como esperado. Tente de novo em instantes.',
    internal: 'Algo deu errado do nosso lado. Tente de novo em instantes.',
    invalid_email: 'Confira o e-mail: ele parece incompleto.',
    password_too_short: 'A senha precisa ter pelo menos 8 caracteres.',
    password_too_long: 'A senha pode ter no máximo 200 caracteres.',
    email_taken: 'Já existe uma conta com esse e-mail. Tente entrar.',
    invalid_credentials: 'E-mail ou senha incorretos.',
    rate_limited: 'Muitas tentativas seguidas. Espere um minuto e tente de novo.',
    unauthenticated: 'Entre na sua conta para continuar.',
    unknown_course: 'Esse curso não está disponível.',
    card_not_found: 'Essa ficha não existe.',
    invalid_grade: 'A nota precisa ser de 1 a 4.',
    invalid_reviews: 'Não foi possível salvar essas respostas.',
    deck_not_found: 'Esse baralho não existe.',
  } as Record<string, string>,
}

export type Texts = typeof pt
