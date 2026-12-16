import argentina from '../assets/flags/argentina.svg'
import brazil from '../assets/flags/brazil.svg'
import croatia from '../assets/flags/croatia.svg'
import japan from '../assets/flags/japan.svg'
import italy from '../assets/flags/italy.svg'
import unitedKingdom from '../assets/flags/united-kingdom.svg'
import styles from './Flag.module.css'

/** The official flags, from Wikimedia Commons (public domain), by the language as we teach it. */
const flags: Record<string, string> = { hr: croatia, 'pt-BR': brazil, 'es-AR': argentina, it: italy, 'en-GB': unitedKingdom, ja: japan }

/** The flag next to the name of a language. Each one keeps its official proportions. */
export function Flag({ language }: { language: string }) {
  const flag = flags[language]
  return flag ? <img src={flag} alt="" className={styles.flag} /> : null
}
