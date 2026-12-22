/** The seven languages of the app, by the codes of the server. */
const languages = ['hr', 'pt-BR', 'es-AR', 'it', 'en-GB', 'ja', 'fr-FR']

const codeOf = (short: string) => languages.find((language) => language.split('-')[0] === short)

/** The languages in the order of the tabs: the one studied and the one spoken in the course come first. */
export function tabsFor(course: string): string[] {
  const [spoken, studied] = course.split('-')
  const first = [codeOf(studied), codeOf(spoken)].filter((language) => language !== undefined)
  return [...new Set([...first, ...languages])]
}
