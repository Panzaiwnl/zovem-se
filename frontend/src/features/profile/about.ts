/**
 * What people tell about themselves. The server only takes these: the same
 * lists are in backend/internal/httpapi/about.go, and about.test.ts compares them.
 */
export const countries = `
  AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ
  CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR
  GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP
  KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS
  MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA
  RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR
  TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW`
  .trim()
  .split(/\s+/)

export const spokenLanguages = `
  af am ar az be bg bn bs ca cs cy da de el en eo es et eu fa fi fil fr ga gl gn gu ha he hi hr ht hu hy
  id ig is it ja ka kea kk km kn ko ku ky la lb ln lo lt lv mg mi mk ml mn mr ms mt my ne nl no pa pl ps pt qu
  ro ru sk sl sm so sq sr sv sw ta te th ti tr uk ur uz vi wo xh yi yo zh zu`
  .trim()
  .split(/\s+/)

export const languageLevels = ['beginner', 'basic', 'intermediate', 'advanced', 'fluent', 'native'] as const

export type LanguageLevel = (typeof languageLevels)[number]

export const interests = [
  'travel', 'music', 'football', 'sports', 'cooking', 'movies', 'games', 'books',
  'art', 'photography', 'technology', 'nature', 'animals', 'history', 'dance', 'fashion',
] as const

export type Interest = (typeof interests)[number]

export const maxBio = 160
export const maxLanguages = 10
export const maxInterests = 5

export interface SpokenLanguage {
  code: string
  level: LanguageLevel
}

/** Part of the settings and of the public profile. Empty means not told. */
export interface About {
  country: string
  bio: string
  languages: SpokenLanguage[]
  interests: Interest[]
}

/** The name of a country or of a language, in the language of the interface. */
export function nameOf(type: 'region' | 'language', code: string, reader: string) {
  const name = new Intl.DisplayNames([reader], { type }).of(code) ?? code
  return name.charAt(0).toLocaleUpperCase(reader) + name.slice(1)
}

/** The codes with their names, in alphabetical order. */
export function named(type: 'region' | 'language', codes: readonly string[], reader: string) {
  const { compare } = new Intl.Collator(reader)
  return codes.map((code) => ({ code, name: nameOf(type, code, reader) })).sort((a, b) => compare(a.name, b.name))
}
