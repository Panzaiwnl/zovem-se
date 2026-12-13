import styles from './LicitarHeart.module.css'

const heart =
  'M100 180C40 132 10 98 10 60C10 31 32 12 57 12C77 12 92 23 100 41C108 23 123 12 143 12C168 12 190 31 190 60C190 98 160 132 100 180Z'

/** A licitar: the iced honey dough heart given in Croatia to someone dear. */
export function LicitarHeart({ name }: { name: string }) {
  return (
    <svg className={styles.heart} viewBox="0 0 200 190" aria-hidden="true">
      <path className={styles.dough} d={heart} />
      <path className={styles.dots} d={heart} transform="translate(7 6.5) scale(0.93)" />
      <path className={styles.icing} d={heart} pathLength={1} transform="translate(17 16) scale(0.83)" />
      <g className={styles.details}>
        <text x="100" y="94" textAnchor="middle">
          {name}
        </text>
        <path className={styles.vine} d="M62 118C78 108 88 124 100 118S122 108 138 118" />
        <Flower x={100} y={132} />
        <Flower x={58} y={48} />
        <Flower x={142} y={48} />
      </g>
    </svg>
  )
}

function Flower({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((turn) => (
        <circle key={turn} className={styles.petal} cy={-5} r={3.4} transform={`rotate(${turn})`} />
      ))}
      <circle className={styles.center} r={2.8} />
    </g>
  )
}
