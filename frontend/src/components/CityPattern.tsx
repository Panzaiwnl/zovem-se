import styles from './CityPattern.module.css'

/** The pattern of the current city. Fills whatever box `className` gives it. */
export function CityPattern({ className = '' }: { className?: string }) {
  return <span className={`${styles.pattern} ${className}`} aria-hidden="true" />
}
