import type { City } from '../courses/city'
import styles from './Where.module.css'
// Outlines from Natural Earth (public domain), made small by tools/maps/maps.mjs.
import maps from './maps.json'

/** The country among its neighbours, with the city marked. */
export default function CountryMap({ map, city, label }: { map: City; city: string; label: string }) {
  const { country, around, x, y } = maps[map]
  // The name goes to the side with more room.
  const left = x > 100
  return (
    <svg viewBox="0 0 200 150" role="img" aria-label={label} className={styles.map}>
      <path d={around} className={styles.around} />
      <path d={country} className={styles.country} />
      <circle cx={x} cy={y} r="4.5" className={styles.pin} />
      <text x={left ? x - 8 : x + 8} y={y + 4} textAnchor={left ? 'end' : 'start'} className={styles.city}>
        {city}
      </text>
    </svg>
  )
}
