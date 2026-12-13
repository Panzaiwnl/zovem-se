import styles from './Logo.module.css'

const bubble = 'M24 4h52a20 20 0 0 1 20 20v38a20 20 0 0 1-20 20H52L31 98V82h-7A20 20 0 0 1 4 62V24A20 20 0 0 1 24 4z'
const checks =
  'M20 13h12v12h-12zM44 13h12v12h-12zM68 13h12v12h-12zM32 25h12v12h-12zM56 25h12v12h-12zM20 37h12v12h-12zM44 37h12v12h-12zM68 37h12v12h-12zM32 49h12v12h-12zM56 49h12v12h-12zM20 61h12v12h-12zM44 61h12v12h-12zM68 61h12v12h-12z'

/**
 * The speech bubble and the app name, always in lowercase. Use `onBrand`
 * over the Adriatic blue and the default everywhere else.
 */
export function Logo({ onBrand = false }: { onBrand?: boolean }) {
  return (
    <span className={`${styles.logo} ${onBrand ? styles.onBrand : ''}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path className={styles.bubble} d={bubble} />
        <path className={styles.checks} d={checks} />
      </svg>
      zovem se
    </span>
  )
}
