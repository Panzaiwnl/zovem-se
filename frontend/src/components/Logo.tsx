import styles from './Logo.module.css'

const front = 'M22 8h44a16 16 0 0 1 16 16v20a16 16 0 0 1-16 16H40L24 74V60h-2A16 16 0 0 1 6 44V24A16 16 0 0 1 22 8z'
const back = 'M58 40h32a14 14 0 0 1 14 14v18a14 14 0 0 1-14 14h-2v12L74 86H58a14 14 0 0 1-14-14V54A14 14 0 0 1 58 40z'

/**
 * Two people talking and the app name, always in lowercase. Use `onBrand`
 * over the orange and the default everywhere else.
 */
export function Logo({ onBrand = false }: { onBrand?: boolean }) {
  return (
    <span className={`${styles.logo} ${onBrand ? styles.onBrand : ''}`}>
      <svg viewBox="0 0 110 104" aria-hidden="true">
        <path className={styles.back} d={back} />
        <path className={styles.front} d={front} />
        <g className={styles.dots}>
          <circle cx="28" cy="34" r="5" />
          <circle cx="44" cy="34" r="5" />
          <circle cx="60" cy="34" r="5" />
        </g>
      </svg>
      <span data-name>zovem se.</span>
    </span>
  )
}
