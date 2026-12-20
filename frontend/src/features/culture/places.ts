import { cityOf, type City } from '../courses/city'
import { tipOf, tipsOf } from './tips'

/** Country of each city, and the clock people there live by. */
const countries: Record<City, { region: string; timeZone: string }> = {
  zagreb: { region: 'HR', timeZone: 'Europe/Zagreb' },
  rio: { region: 'BR', timeZone: 'America/Sao_Paulo' },
  'buenos-aires': { region: 'AR', timeZone: 'America/Argentina/Buenos_Aires' },
  torino: { region: 'IT', timeZone: 'Europe/Rome' },
  london: { region: 'GB', timeZone: 'Europe/London' },
  kyoto: { region: 'JP', timeZone: 'Asia/Tokyo' },
  marseille: { region: 'FR', timeZone: 'Europe/Paris' },
}

interface Local {
  /** The city marked on the map. */
  city: string
  capital: string
  facts: string[]
}

/**
 * What each course says about the country, in the language of whoever studies.
 * Only facts that do not go out of date: no records or numbers that change.
 */
const locals: Record<string, Local> = {
  'pt-hr': {
    city: 'Zagreb',
    capital: 'Zagreb',
    facts: [
      'A gravata vem da Croácia. A palavra nasceu de “croata”, pelo lenço que os soldados croatas usavam no pescoço no século XVII.',
      'A Croácia tem mais de mil ilhas e ilhotas, e só umas 50 são habitadas.',
      'O cachorro dálmata tem o nome da Dalmácia, a região do litoral croata.',
    ],
  },
  'pt-es': {
    city: 'Buenos Aires',
    capital: 'Buenos Aires',
    facts: [
      'O nome Argentina vem de “argentum”, prata em latim. O Rio da Prata tem a mesma origem.',
      'O Aconcágua, com mais de 6.900 metros, é a montanha mais alta das Américas.',
      'Ushuaia, na Terra do Fogo, é uma das cidades mais ao sul do mundo.',
    ],
  },
  'pt-it': {
    city: 'Turim',
    capital: 'Roma',
    facts: [
      'Turim foi a primeira capital da Itália unificada, em 1861. Roma só virou capital dez anos depois.',
      'Dentro da Itália há dois outros países: San Marino e o Vaticano.',
      'O italiano de hoje nasceu do dialeto de Florença, a língua de Dante.',
    ],
  },
  'pt-en': {
    city: 'Londres',
    capital: 'Londres',
    facts: [
      'O Reino Unido reúne quatro nações: Inglaterra, Escócia, País de Gales e Irlanda do Norte.',
      'O metrô de Londres é o mais antigo do mundo. Abriu em 1863, com trens a vapor.',
      'Big Ben é o apelido do sino, não da torre. Ela se chama Elizabeth Tower.',
    ],
  },
  'pt-fr': {
    city: 'Marselha',
    capital: 'Paris',
    facts: [
      'Marselha é a cidade mais antiga da França. Marinheiros gregos a fundaram por volta de 600 a.C.',
      'O hino da França se chama “A Marselhesa” porque voluntários de Marselha o cantaram ao chegar a Paris, em 1792.',
      'A maior fronteira terrestre da França é com o Brasil: fica na Guiana Francesa, na divisa com o Amapá.',
    ],
  },
  'fr-pt': {
    city: 'Rio de Janeiro',
    capital: 'Brasília',
    facts: [
      'Le Brésil doit son nom à un arbre, le pau-brasil, dont on tirait une teinture rouge.',
      'Rio a été la capitale du pays jusqu’en 1960, quand Brasília a pris sa place.',
      'La plus longue frontière terrestre de la France est avec le Brésil : elle se trouve en Guyane.',
    ],
  },
  'pt-ja': {
    city: 'Kyoto',
    capital: 'Tóquio',
    facts: [
      'Kyoto foi a capital do Japão por mais de mil anos, antes de Tóquio.',
      'O Japão tem milhares de ilhas, mas quase todo mundo vive nas quatro maiores.',
      'O primeiro trem-bala do mundo é japonês. Ligou Tóquio a Osaka em 1964.',
    ],
  },
  'hr-ja': {
    city: 'Kyoto',
    capital: 'Tokio',
    facts: [
      'Kyoto je bio glavni grad Japana više od tisuću godina, prije Tokija.',
      'Japan ima tisuće otoka, ali gotovo svi ljudi žive na četiri najveća.',
      'Prvi superbrzi vlak na svijetu je japanski. Godine 1964. povezao je Tokio i Osaku.',
    ],
  },
  'ja-pt': {
    city: 'リオデジャネイロ',
    capital: 'ブラジリア',
    facts: [
      'ブラジルという国名は、赤い染料がとれる木「パウ・ブラジル」に由来します。',
      '1960年にブラジリアへ移るまで、首都はリオデジャネイロでした。',
      'ブラジルは、チリとエクアドルを除く南米のすべての国と国境を接しています。',
    ],
  },
  'hr-pt': {
    city: 'Rio de Janeiro',
    capital: 'Brasília',
    facts: [
      'Brazil je dobio ime po drvu „pau-brasil”, od kojeg se radila crvena boja.',
      'Rio de Janeiro bio je glavni grad do 1960., kad je to postala Brasília.',
      'Brazil graniči sa svim državama Južne Amerike osim Čilea i Ekvadora.',
    ],
  },
  'es-pt': {
    city: 'Río de Janeiro',
    capital: 'Brasilia',
    facts: [
      'Brasil debe su nombre al “pau-brasil”, un árbol del que se sacaba tinta roja.',
      'Río de Janeiro fue la capital hasta 1960, cuando pasó a ser Brasilia.',
      'Brasil limita con todos los países de América del Sur, menos Chile y Ecuador.',
    ],
  },
  'it-pt': {
    city: 'Rio de Janeiro',
    capital: 'Brasilia',
    facts: [
      'Il Brasile prende il nome dal “pau-brasil”, un albero da cui si ricavava una tinta rossa.',
      'Rio de Janeiro è stata la capitale fino al 1960, quando lo è diventata Brasilia.',
      'Il Brasile confina con tutti i Paesi del Sud America, tranne Cile ed Ecuador.',
    ],
  },
  'en-pt': {
    city: 'Rio de Janeiro',
    capital: 'Brasília',
    facts: [
      'Brazil is named after “pau-brasil”, a tree that gave a red dye.',
      'Rio de Janeiro was the capital until 1960, when Brasília took over.',
      'Brazil borders every country in South America except Chile and Ecuador.',
    ],
  },
}

export interface Place extends Local {
  /** The drawing in maps.json. */
  map: City
  country: string
  timeZone: string
}

/** Where the language of a course is spoken, or nothing for a course without it. */
export function placeOf(course: string): Place | undefined {
  const local = locals[course]
  if (!local) return undefined
  const [base, target] = course.split('-')
  const map = cityOf(target)
  const { region, timeZone } = countries[map]
  return { ...local, map, timeZone, country: new Intl.DisplayNames([base], { type: 'region' }).of(region) ?? region }
}

/** The time there now, written as whoever studies writes it. */
export const timeIn = (timeZone: string, now: Date, language: string) =>
  new Intl.DateTimeFormat(language, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(now)

/** Facts and culture tips in turn, starting with a different one each day. */
export function curiositiesOf(course: string, day: Date): { title?: string; text: string }[] {
  const facts = locals[course]?.facts ?? []
  const first = tipOf(course, day)
  const tips = tipsOf(course)
  const from = first ? tips.indexOf(first) : 0
  const turned = [...tips.slice(from), ...tips.slice(0, from)]
  const shift = facts.length ? from % facts.length : 0
  const all = [...facts.slice(shift), ...facts.slice(0, shift)].flatMap((text, i) => [{ text }, ...turned.slice(i, i + 1)])
  return [...all, ...turned.slice(facts.length)]
}
