import { lower, type Texts } from './pt'

/** Croatian has three plural forms: 1 kartica, 2 kartice, 5 kartica. */
function plural(n: number, one: string, few: string, many: string) {
  const tens = n % 100
  const units = n % 10
  if (units === 1 && tens !== 11) return one
  if (units >= 2 && units <= 4 && (tens < 12 || tens > 14)) return few
  return many
}

/** Interface texts for people who speak Croatian. */
export const hr: Texts = {
  lang: 'hr',
  loading: 'Učitavanje…',
  retry: 'Pokušaj ponovno',
  login: 'Prijava',
  logout: 'Odjava',
  signup: 'Otvori račun',

  headline: 'Govori kao domaći.',
  iSpeak: 'Govorim',
  iWantToLearn: 'Želim naučiti',
  cardCount: (n) => `${n} ${plural(n, 'kartica', 'kartice', 'kartica')}`,

  loginSubtitle: 'Tvoje kartice čekaju tamo gdje si stao ili stala.',
  signupSubtitle: 'Tvoj napredak ostaje spremljen i prati te na svakom uređaju.',
  loggingIn: 'Prijava u tijeku…',
  signingUp: 'Otvaranje računa…',
  noAccount: 'Još nemaš račun?',
  haveAccount: 'Već imaš račun?',
  email: 'E-pošta',
  password: 'Lozinka',
  passwordHint: 'Najmanje 8 znakova.',
  show: 'Prikaži',
  hide: 'Sakrij',
  showPassword: 'Prikaži lozinku',
  hidePassword: 'Sakrij lozinku',

  decks: 'Špilovi',
  backToDecks: 'Natrag na špilove',
  hiddenCards: (n) =>
    `${n} ${plural(n, 'kartica s psovkama je skrivena', 'kartice s psovkama su skrivene', 'kartica s psovkama je skriveno')}.`,
  showProfanity: 'Prikaži psovke',
  hideProfanity: 'Sakrij psovke',
  notReviewed: 'Ove kartice još nije pregledao izvorni govornik.',

  study: 'Uči',
  studyAll: 'Uči sve',
  allDecks: 'Svi špilovi',
  deck: 'Špil',
  seeCards: 'Pogledaj kartice',
  toReview: (n) => `${n} za ponavljanje`,
  newCards: (n) => `${n} ${plural(n, 'nova', 'nove', 'novih')}`,
  flip: 'Okreni karticu',
  grades: ['Krivo', 'Teško', 'Dobro', 'Lako'],
  delay: (n, unit) => {
    const value = n.toLocaleString('hr')
    if (unit === 'minute') return `${value} min`
    if (unit === 'day') return `${value} d`
    if (unit === 'month') return `${value} mj.`
    return `${value} god.`
  },
  shortcuts: 'Razmaknica okreće karticu, tipke od 1 do 4 daju ocjenu, O ponavlja glas, a Esc ga zaustavlja.',
  listen: 'Poslušaj',
  autoRead: 'Čitaj naglas',
  slow: 'Sporo',
  syntheticVoice: 'Sintetički glas',
  browserVoice: (name) => `Glas preglednika: ${name}`,
  noVoice: 'Ovaj preglednik nema glas za taj jezik.',
  doneTitle: 'To je sve za danas',
  nothingToReview: 'Trenutačno nema ničega za ponavljanje.',
  nextReview: (when) => `Sljedeće ponavljanje: ${when}.`,
  unsaved: 'Tvoji zadnji odgovori još nisu spremljeni.',
  notReviewedShort: 'Nije pregledao izvorni govornik',

  restart: 'Počni ispočetka',
  restartTitle: 'Što želiš započeti ispočetka?',
  undoToday: 'Poništi današnje učenje',
  undoTodayHelp: 'Svaka kartica vraća se na stanje prije današnjeg dana, u svim jezicima.',
  resetDeck: 'Resetiraj ovaj špil',
  resetDeckHelp: 'Sve njegove kartice ponovno postaju nove i pojavljuju se odjednom.',
  resetDeckChoose: 'Za resetiranje prvo odaberi špil s popisa.',
  cancel: 'Odustani',
  confirmUndoToday: 'Poništiti današnje učenje?',
  confirmUndoTodayHelp: 'Današnji odgovori brišu se u svim jezicima. To se ne može vratiti.',
  undo: 'Poništi',
  confirmResetDeck: (name) => `Resetirati špil „${name}”?`,
  confirmResetDeckHelp: 'Gubiš sav napredak u ovom špilu. To se ne može vratiti.',
  reset: 'Resetiraj špil',

  today: 'Danas',
  todayDone: 'Za danas je sve gotovo.',
  streak: (n) => (n === 1 ? '1 dan učenja' : `${n} ${plural(n, 'dan', 'dana', 'dana')} zaredom`),
  keepStreak: 'Uči i danas da se niz ne prekine.',
  daySummary: (answers, right) => `Današnji odgovori: ${answers}. Točnih: ${Math.round((100 * right) / answers)} %.`,

  studyMode: 'Način učenja',
  modes: { read: 'Čitanje', listen: 'Slušanje', speak: 'Govor' },
  listenPrompt: 'Poslušaj i pokušaj razumjeti.',
  speakPrompt: 'Kako se to kaže?',

  createCard: 'Nova kartica',
  createCardHelp: 'Čuješ nešto novo? Spremi ovdje i kartica ulazi u tvoje učenje.',
  editCard: 'Uredi karticu',
  edit: 'Uredi',
  cardFront: (course) => `Riječ ili rečenica (${course})`,
  pronunciation: 'Izgovor',
  cardNote: 'Bilješka',
  optional: 'neobavezno',
  whenToUse: 'Kada se koristi',
  saveCard: 'Spremi karticu',
  cardSaved: (front) => `Kartica „${front}” je spremljena. Možeš upisati sljedeću.`,
  deleteCard: 'Izbriši karticu',
  confirmDeleteCard: 'Izbrisati ovu karticu i njezin napredak? To se ne može vratiti.',
  noOwnCards: 'Ovdje još nemaš kartica.',
  seenCards: (seen, total) => `Viđene kartice: ${seen} od ${total}`,

  settings: 'Postavke',
  settingsSaved: 'Postavke su spremljene.',
  appearance: 'Izgled',
  themes: { system: 'Kao na uređaju', light: 'Svijetlo', dark: 'Tamno' },
  voice: 'Glas',
  characters: 'Likovi',
  animate: 'Animiraj likove',
  animateHelp: 'Vrijedi samo na ovom uređaju. Ako je na njemu uključeno smanjeno kretanje, oboje miruju.',
  content: 'Sadržaj',
  photos: 'Fotografije (smanjene)',

  translation: 'Prijevod',
  onTheStreet: 'Na ulici',
  registers: { rua: 'Sleng, među prijateljima', neutro: 'Za svakoga', formal: 'Formalno' },
  moreCommonIn: (place) => `Tipično za: ${place}`,
  regions: {
    zagreb: 'Zagreb',
    dalmacia: 'Dalmacija',
    eslavonia: 'Slavonija',
    'buenos-aires': 'Buenos Aires',
    rio: 'Rio de Janeiro',
  },
  profanity: ['', 'Neformalno', 'Psovka', 'Uvredljivo'],

  story: {
    mode: 'Priča',
    episode: (n) => `${n}. epizoda`,
    start: 'Počni',
    resume: 'Nastavi',
    replay: 'Pogledaj ponovno',
    finished: 'završeno',
    progress: 'Napredak u epizodi',
    leave: 'Izađi iz priče',
    back: 'Natrag',
    next: 'Nastavi',
    note: 'Kako se tamo govori',
    right: 'Tako je!',
    almost: 'Skoro!',
    done: 'Epizoda je završena!',
    nextSoon: 'Sljedeća se još piše. Riječi iz ove već su u tvojim špilovima.',
    nextReady: 'Sljedeća epizoda te već čeka. Riječi iz ove već su u tvojim špilovima.',
    nextEpisode: 'Sljedeća epizoda',
    inTarget: (language: string) => language,
    vocabulary: 'Što se pojavilo u ovoj epizodi',
    practise: 'Vježbaj s karticama',
    notReviewed: 'Ovu epizodu još nije pregledao izvorni govornik.',
  },

  /** The page for who logged in. */
  home: {
    path: 'Tvoj put',
    changeCourse: 'Promijeni jezik',
    upToDate: 'Sve ponovljeno',
  },

  /** The page for visitors. */
  landing: {
    learn: (name: string) => `Nauči ${lower(name)} kako se stvarno govori.`,
    intro: 'Svakodnevne rečenice za čitanje, slušanje i govor, svaki dan pomalo.',
    cards: 'kartica za početak',
    episodes: (n: number) => (n === 1 ? 'epizoda priče' : n < 5 ? 'epizode priče' : 'epizoda priče'),
    modes: 'načina učenja: čitanje, slušanje i govor',
    people: 'Tko će razgovarati s tobom',
    about: {
      julian: 'Brazilac iz Rija. Uči te portugalski i argentinski španjolski.',
      kat: 'Hrvatica iz Zagreba. Uči te hrvatski.',
      maggie: 'Talijanka iz Torina. Uči te talijanski.',
    },
    how: 'Kako učiš',
    street: 'Rečenice koje se stvarno koriste',
    streetText: 'Svaka kartica ima izgovor, prijevod i, kad postoji, ulični izraz koji znači isto.',
    review: 'Kartica se vraća u pravo vrijeme',
    reviewText: 'Pogrešno? Vraća se za 1 minutu. Točno? Svaki put je nema sve dulje.',
    practice: 'Biraš kako ćeš vježbati',
    practiceText: 'Pročitaj rečenicu, razumij je samo slušanjem ili je probaj izgovoriti prije okretanja kartice.',
    story: 'Odgovaraj u razgovorima i prati putovanje. Točni odgovori računaju se i za tvoje kartice.',
    closing: 'Kreni od prve rečenice.',
  },

  errors: {
    offline: 'Nema veze s poslužiteljem. Provjeri internet i pokušaj ponovno.',
    unknown: 'Poslužitelj nije odgovorio kako treba. Pokušaj ponovno za koji trenutak.',
    internal: 'Nešto je pošlo po zlu kod nas. Pokušaj ponovno za koji trenutak.',
    invalid_email: 'Provjeri e-poštu: čini se nepotpunom.',
    password_too_short: 'Lozinka mora imati najmanje 8 znakova.',
    password_too_long: 'Lozinka može imati najviše 200 znakova.',
    email_taken: 'Račun s tom e-poštom već postoji. Pokušaj se prijaviti.',
    invalid_credentials: 'Pogrešna e-pošta ili lozinka.',
    rate_limited: 'Previše pokušaja zaredom. Pričekaj minutu i pokušaj ponovno.',
    unauthenticated: 'Prijavi se za nastavak.',
    unknown_course: 'Taj tečaj nije dostupan.',
    card_not_found: 'Ta kartica ne postoji.',
    invalid_grade: 'Ocjena mora biti od 1 do 4.',
    invalid_reviews: 'Te odgovore nije bilo moguće spremiti.',
    deck_not_found: 'Taj špil ne postoji.',
    invalid_card: 'Upiši rečenicu i prijevod, i neka budu kraći.',
    card_exists: 'Već imaš karticu s tom rečenicom.',
  },
}
