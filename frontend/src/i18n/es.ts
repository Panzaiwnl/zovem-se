import type { Texts } from './pt'

/** Interface texts for people who speak Argentine Spanish, using "vos". */
export const es: Texts = {
  lang: 'es-AR',
  slogan: 'tarjetas de idiomas, un día a la vez',
  loading: 'Cargando…',
  retry: 'Probar de nuevo',
  login: 'Entrar',
  logout: 'Salir',
  signup: 'Crear cuenta',

  headline: 'Aprendé a hablar como la gente de allá.',
  pitch: 'Jerga, saludos y mensajes tal como se habla en la calle, con la pronunciación escrita para que la leas fácil.',
  iSpeak: 'Hablo',
  iWantToLearn: 'Quiero aprender',
  start: 'Empezar',
  cardCount: (n) => (n === 1 ? '1 tarjeta' : `${n} tarjetas`),

  loginSubtitle: 'Tus tarjetas están donde las dejaste.',
  signupSubtitle: 'Tu progreso queda guardado y te sigue en cualquier dispositivo.',
  loggingIn: 'Entrando…',
  signingUp: 'Creando cuenta…',
  noAccount: '¿Todavía no tenés cuenta?',
  haveAccount: '¿Ya tenés cuenta?',
  email: 'Correo electrónico',
  password: 'Contraseña',
  passwordHint: 'Usá 8 caracteres o más.',
  show: 'Mostrar',
  hide: 'Ocultar',
  showPassword: 'Mostrar la contraseña',
  hidePassword: 'Ocultar la contraseña',
  changeCourse: 'Cambiar de idioma',

  decks: 'Mazos',
  backToDecks: 'Volver a los mazos',
  hiddenCards: (n) =>
    n === 1 ? 'Hay 1 tarjeta con malas palabras escondida.' : `Hay ${n} tarjetas con malas palabras escondidas.`,
  showProfanity: 'Mostrar malas palabras',
  hideProfanity: 'Esconder malas palabras',
  notReviewed: 'Estas tarjetas todavía no las revisó un hablante nativo.',

  study: 'Estudiar',
  studyAll: 'Estudiar todo',
  allDecks: 'Todos los mazos',
  deck: 'Mazo',
  seeCards: 'Ver tarjetas',
  toReview: (n) => `${n} para repasar`,
  newCards: (n) => (n === 1 ? '1 nueva' : `${n} nuevas`),
  flip: 'Dar vuelta la tarjeta',
  grades: ['Le erré', 'Difícil', 'Bien', 'Fácil'],
  delay: (n, unit) => {
    const value = n.toLocaleString('es-AR')
    if (unit === 'minute') return `${value} min`
    if (unit === 'day') return `${value} d`
    if (unit === 'month') return n === 1 ? '1 mes' : `${value} meses`
    return n === 1 ? '1 año' : `${value} años`
  },
  shortcuts: 'La barra espaciadora da vuelta la tarjeta, del 1 al 4 ponés la nota, O repite la voz y Esc la corta.',
  listen: 'Escuchar',
  autoRead: 'Leer en voz alta',
  slow: 'Despacio',
  syntheticVoice: 'Voz sintética',
  browserVoice: (name) => `Voz del navegador: ${name}`,
  noVoice: 'Este navegador no tiene voz para ese idioma.',
  doneTitle: 'Por hoy es todo',
  nothingToReview: 'No hay nada para repasar ahora.',
  nextReview: (when) => `El próximo repaso es el ${when}.`,
  newTomorrow: (n) =>
    n === 1 ? 'Todavía hay 1 tarjeta nueva esperando. Mañana hay más.' : `Todavía hay ${n} tarjetas nuevas esperando. Mañana hay más.`,
  unsaved: 'Tus últimas respuestas todavía no se guardaron.',
  notReviewedShort: 'Sin revisar por un nativo',

  restart: 'Reiniciar',
  restartTitle: '¿Qué querés reiniciar?',
  undoToday: 'Deshacer lo que estudié hoy',
  undoTodayHelp: 'Cada tarjeta vuelve a como estaba antes de hoy, en todos los idiomas.',
  resetDeck: 'Reiniciar este mazo',
  resetDeckHelp: 'Todas sus tarjetas vuelven a ser nuevas y aparecen de una, sin límite por día.',
  resetDeckChoose: 'Elegí un mazo de la lista para poder reiniciarlo.',
  cancel: 'Cancelar',

  translation: 'Traducción',
  onTheStreet: 'En la calle',
  registers: { rua: 'Jerga, entre amigos', neutro: 'Sirve con cualquiera', formal: 'Formal' },
  moreCommonIn: (place) => `Más común en ${place}`,
  regions: {
    zagreb: 'Zagreb',
    dalmacia: 'Dalmacia',
    eslavonia: 'Eslavonia',
    'buenos-aires': 'Buenos Aires',
    rio: 'Río de Janeiro',
  },
  profanity: ['', 'Informal', 'Mala palabra', 'Ofensivo'],

  errors: {
    offline: 'No hay conexión con el servidor. Revisá tu internet y probá de nuevo.',
    unknown: 'El servidor no respondió como esperábamos. Probá de nuevo en un rato.',
    internal: 'Algo salió mal de nuestro lado. Probá de nuevo en un rato.',
    invalid_email: 'Revisá el correo: parece incompleto.',
    password_too_short: 'La contraseña tiene que tener al menos 8 caracteres.',
    password_too_long: 'La contraseña puede tener 200 caracteres como máximo.',
    email_taken: 'Ya existe una cuenta con ese correo. Probá entrar.',
    invalid_credentials: 'Correo o contraseña incorrectos.',
    rate_limited: 'Demasiados intentos seguidos. Esperá un minuto y probá de nuevo.',
    unauthenticated: 'Entrá a tu cuenta para seguir.',
    unknown_course: 'Ese curso no está disponible.',
    card_not_found: 'Esa tarjeta no existe.',
    invalid_grade: 'La nota tiene que ser del 1 al 4.',
    invalid_reviews: 'No se pudieron guardar esas respuestas.',
    deck_not_found: 'Ese mazo no existe.',
  },
}
