import argentina from '../assets/flags/argentina.webp'
import brazil from '../assets/flags/brazil.webp'
import croatia from '../assets/flags/croatia.webp'
import france from '../assets/flags/france.webp'
import japan from '../assets/flags/japan.webp'
import italy from '../assets/flags/italy.webp'
import unitedKingdom from '../assets/flags/united-kingdom.webp'
import styles from './Flag.module.css'

/** The flags, drawn like the icons, by the language as we teach it. */
const flags: Record<string, string> = { hr: croatia, 'pt-BR': brazil, 'es-AR': argentina, it: italy, 'en-GB': unitedKingdom, ja: japan, 'fr-FR': france }

/** The flag next to the name of a language. All have the same proportions. */
export function Flag({ language }: { language: string }) {
  const flag = flags[language]
  return flag ? <img src={flag} alt="" className={styles.flag} /> : null
}
