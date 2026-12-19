import type { ReactNode } from 'react'
import styles from './StopIcon.module.css'

const { brand, city, kana, plain, thin } = styles

/** Drawn with the same ink line as the logo, by what the deck is about. */
const icons: Record<string, ReactNode> = {
  // Letters of the alphabet
  alfabeto: (
    <>
      <rect className={brand} x="6" y="12" width="20" height="24" rx="4" />
      <rect className={plain} x="22" y="8" width="20" height="24" rx="4" />
      <path className={thin} d="M27.500 26 32 14l4.500 12M29 22h6" />
    </>
  ),
  // A card with a letter of hiragana, the rounder alphabet of Japanese
  hiragana: (
    <>
      <rect className={brand} x="6" y="12" width="20" height="24" rx="4" />
      <rect className={plain} x="20" y="8" width="22" height="28" rx="4" />
      <text className={kana} x="31" y="29">
        あ
      </text>
    </>
  ),
  // A card with a letter of katakana, the straighter one, for words from abroad
  katakana: (
    <>
      <rect className={city} x="6" y="12" width="20" height="24" rx="4" />
      <rect className={plain} x="20" y="8" width="22" height="28" rx="4" />
      <text className={kana} x="31" y="29">
        ア
      </text>
    </>
  ),
  // A waving hand
  cumprimentos: (
    <>
      <path
        className={brand}
        d="M15 27V15a3 3 0 0 1 6 0v8-12a3 3 0 0 1 6 0v12-10a3 3 0 0 1 6 0v17c0 7-4 12-11 12-6 0-9-3-12-9l-3-6c-1-3 3-5 5-2z"
      />
      <path className={thin} d="M38 11c2 2 3 4 3 7M37 5c4 2 7 6 8 11" />
    </>
  ),
  // Something shouted
  girias: (
    <>
      <path className={city} d="M14 19 34 9v26L14 27z" />
      <path className={brand} d="M8 19h8v9H8a3 3 0 0 1-3-3v-3a3 3 0 0 1 3-3zM12 28h7l2 11h-6z" />
      <path className={thin} d="M39 17c2 3 2 7 0 10" />
    </>
  ),
  // A glass of beer
  bar: (
    <>
      <path className={plain} d="M32 20h5a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-5" />
      <path className={brand} d="M11 17h21v21a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z" />
      <path className={plain} d="M11 20c-5 0-5-8 1-8 1-6 10-7 12-2 5-2 10 1 9 6 0 3-2 4-4 4z" />
      <path className={thin} d="M18 26v9M25 26v9" />
    </>
  ),
  // A dish under its cover
  comida: (
    <>
      <path className={brand} d="M8 31a16 16 0 0 1 32 0z" />
      <rect className={plain} x="4" y="31" width="40" height="7" rx="3.500" />
      <circle className={city} cx="24" cy="12" r="3" />
    </>
  ),
  // A phone with a message
  whatsapp: (
    <>
      <rect className={plain} x="9" y="5" width="21" height="38" rx="4" />
      <path className={brand} d="M20 14h19a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H29l-6 5v-5h-3a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z" />
      <path className={thin} d="M23 22h.01M29.500 22h.01M36 22h.01" />
    </>
  ),
  // A ball
  futebol: (
    <>
      <circle className={plain} cx="24" cy="24" r="18" />
      <path className={city} d="m24 16 8 6-3 9H19l-3-9z" />
      <path className={thin} d="M24 16V6M32 22l9-3M29 31l6 8M19 31l-6 8M16 22l-9-3" />
    </>
  ),
  // A mirror ball
  balada: (
    <>
      <path className={thin} d="M24 3v8" />
      <circle className={brand} cx="24" cy="26" r="15" />
      <path className={thin} d="M10 21h28M10 31h28M24 11c-8 8-8 22 0 30M24 11c8 8 8 22 0 30" />
    </>
  ),
  // A heart in a message
  paquera: (
    <>
      <path className={plain} d="M11 7h26a5 5 0 0 1 5 5v19a5 5 0 0 1-5 5H24l-9 7v-7h-4a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5z" />
      <path className={city} d="M24 30c-6-4-9-7-9-11a4.500 4.500 0 0 1 9-1.500 4.500 4.500 0 0 1 9 1.500c0 4-3 7-9 11z" />
    </>
  ),
  // What cannot be written
  xingamentos: (
    <>
      <path className={city} d="m24 3 5 8 9-4-1 10 9 4-8 6 5 9-10-1-3 10-6-8-8 6-1-10-10-1 6-8-7-7 10-2-1-10 9 5z" />
      <path className={plain} d="M22 14h5l-1 12h-3zM24.500 30a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z" />
    </>
  ),
  // Building blocks
  basicos: (
    <>
      <rect className={brand} x="6" y="26" width="16" height="14" rx="2" />
      <rect className={city} x="26" y="26" width="16" height="14" rx="2" />
      <rect className={plain} x="16" y="10" width="16" height="14" rx="2" />
    </>
  ),
  // A bus
  transporte: (
    <>
      <rect className={brand} x="8" y="8" width="32" height="28" rx="5" />
      <rect className={plain} x="12" y="12" width="24" height="11" rx="2" />
      <path className={thin} d="M14 30h.01M34 30h.01" />
      <path className={plain} d="M12 36v4h6v-4M30 36v4h6v-4" />
    </>
  ),
  // A shopping bag
  compras: (
    <>
      <path className={thin} d="M18 17v-4a6 6 0 0 1 12 0v4" />
      <path className={brand} d="M9 17h30l-2 24H11z" />
      <circle className={city} cx="24" cy="29" r="4" />
    </>
  ),
  // A first aid box
  saude: (
    <>
      <path className={plain} d="M18 13V9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" />
      <rect className={brand} x="6" y="13" width="36" height="27" rx="5" />
      <path className={plain} d="M21 19h6v5h5v6h-5v5h-6v-5h-5v-6h5z" />
    </>
  ),
  // A bed
  hospedagem: (
    <>
      <path className={brand} d="M6 22h36a2 2 0 0 1 2 2v10H4V24a2 2 0 0 1 2-2z" />
      <rect className={plain} x="8" y="15" width="12" height="7" rx="3" />
      <path className={thin} d="M4 10v30M44 34v6" />
    </>
  ),
  // A siren
  emergencia: (
    <>
      <path className={brand} d="M12 38V26a12 12 0 0 1 24 0v12z" />
      <rect className={plain} x="8" y="38" width="32" height="5" rx="2" />
      <path className={thin} d="M24 4v5M8 12l4 3M40 12l-4 3" />
      <path className={city} d="M20 27a4 4 0 0 1 8 0v6h-8z" />
    </>
  ),
  // A briefcase
  trabalho: (
    <>
      <path className={plain} d="M17 14V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5" />
      <rect className={brand} x="5" y="14" width="38" height="26" rx="5" />
      <path className={thin} d="M5 25h38" />
      <rect className={city} x="20" y="22" width="8" height="6" rx="1.500" />
    </>
  ),
  // A clock and a coin
  numeros: (
    <>
      <circle className={brand} cx="20" cy="22" r="15" />
      <path className={thin} d="M20 13v9l6 4" />
      <circle className={city} cx="35" cy="35" r="8" />
    </>
  ),
  // A map with a place marked
  il_primo_incontro: (
    <>
      <path className={plain} d="m5 15 12-5 14 5 12-5v26l-12 5-14-5-12 5z" />
      <path className={thin} d="M17 10v26M31 15v26" />
      <path className={brand} d="M24 33c-6-7-9-11-9-16a9 9 0 0 1 18 0c0 5-3 9-9 16z" />
      <circle className={plain} cx="24" cy="17" r="3" />
    </>
  ),
  // One gives, the other gives back
  lo_scambio: (
    <>
      <path className={brand} d="M6 14h22V7l14 11-14 11v-7H6z" />
      <path className={city} d="M42 30H24v-5L12 34l12 9v-5h18z" />
    </>
  ),
  // A cup of coffee
  un_caffe: (
    <>
      <path className={plain} d="M33 21h3a5.500 5.500 0 0 1 0 11h-4" />
      <path className={brand} d="M9 18h25v10a10 10 0 0 1-10 10h-5A10 10 0 0 1 9 28z" />
      <path className={thin} d="M5 42h33M17 12c-2-3 2-4 0-7M26 12c-2-3 2-4 0-7" />
    </>
  ),
  // The two masks
  verso_il_teatro: (
    <>
      <path className={city} d="M21 16h22v12c0 8-5 13-11 13s-11-5-11-13z" />
      <path className={brand} d="M5 7h24v13c0 9-6 14-12 14S5 29 5 20z" />
      <path className={thin} d="M11 16h3M20 16h3M11 23c3 5 9 5 12 0M35 25h3M30 35c2-2 5-2 7 0" />
    </>
  ),
  // The script
  le_prove: (
    <>
      <rect className={plain} x="9" y="5" width="28" height="38" rx="3" />
      <path className={thin} d="M16 14h14M16 21h14M16 28h7" />
      <path className={brand} d="m25 39 2-8 13-13 6 6-13 13z" />
    </>
  ),
  // Two people talking, as in the logo
  improvvisazione: (
    <>
      <path className={brand} d="M25 18h15a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-1v6l-7-6h-7a4 4 0 0 1-4-4V22a4 4 0 0 1 4-4z" />
      <path className={city} d="M9 6h20a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H18l-7 6v-6H9a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z" />
    </>
  ),
  // An apple
  il_mercato: (
    <>
      <path className={city} d="M24 16c-9-6-18 0-17 10 1 9 7 16 12 16 2 0 3-1 5-1s3 1 5 1c5 0 11-7 12-16 1-10-8-16-17-10z" />
      <path className={brand} d="M25 12c0-5 4-8 10-8 0 6-4 9-10 8z" />
      <path className={thin} d="M24 16c0-4-1-6-3-8" />
    </>
  ),
  // A glass with a slice of orange
  aperitivo: (
    <>
      <circle className={brand} cx="34" cy="13" r="8" />
      <path className={plain} d="M9 12h26c0 11-5 17-13 17S9 23 9 12z" />
      <path className={city} d="M10 18h24c-1 7-6 11-12 11s-11-4-12-11z" />
      <path className={thin} d="M22 29v12M14 42h16" />
    </>
  ),
  // The star of the night
  lo_spettacolo: (
    <path className={brand} d="m24 4 6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" />
  ),
  // A suitcase
  a_presto: (
    <>
      <path className={plain} d="M17 14V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v6" />
      <rect className={brand} x="6" y="14" width="36" height="26" rx="5" />
      <path className={city} d="M14 14h6v26h-6zM28 14h6v26h-6z" />
    </>
  ),
  // A word and its ending, which changes with who does it
  verbos: (
    <>
      <rect className={brand} x="4" y="15" width="25" height="18" rx="4" />
      <rect className={city} x="29" y="15" width="15" height="18" rx="4" />
      <path className={thin} d="M10 24h12M36.500 8v3M36.500 37v3M33 24h7" />
    </>
  ),
  // Something given to a hand
  acusativo: (
    <>
      <path className={brand} d="M15 8h18v10a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8z" />
      <path className={thin} d="M33 11h3a4 4 0 0 1 0 8h-3" />
      <path className={city} d="M5 33h9l6 3h9a3 3 0 0 1 0 6H16l-11-2z" />
      <path className={plain} d="m29 37 10-5a3 3 0 0 1 3 5l-12 6" />
    </>
  ),
  // What one feels comes from outside
  dativo: (
    <>
      <circle className={plain} cx="33" cy="15" r="8" />
      <path className={brand} d="M20 42c0-9 5-15 13-15s11 6 11 15z" />
      <path className={city} d="M4 18h10v-5l8 8-8 8v-5H4z" />
    </>
  ),
  // On the way to a house, or already inside it
  lugar: (
    <>
      <path className={brand} d="M20 22 32 10l12 12v19H20z" />
      <path className={city} d="M28 41V30h8v11z" />
      <path className={thin} d="M3 34h11M10 29l5 5-5 5" />
    </>
  ),
  // An empty jar
  genitivo: (
    <>
      <rect className={city} x="13" y="6" width="22" height="7" rx="2" />
      <path className={plain} d="M14 13h20c4 3 5 6 5 10v14a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5V23c0-4 1-7 5-10z" />
      <path className={brand} d="M9 35h30v2a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5z" />
    </>
  ),
  // Two people, together
  instrumental: (
    <>
      <circle className={brand} cx="16" cy="14" r="7" />
      <circle className={city} cx="32" cy="14" r="7" />
      <path className={brand} d="M4 41c0-10 5-16 12-16s11 6 11 16z" />
      <path className={city} d="M22 41c0-10 4-16 10-16s12 6 12 16z" />
    </>
  ),
  // A clock going back
  passado: (
    <>
      <circle className={brand} cx="26" cy="25" r="15" />
      <path className={thin} d="M26 16v9l-6 4" />
      <path className={city} d="M4 8v13h13z" />
    </>
  ),
  // A day marked ahead
  futuro: (
    <>
      <rect className={plain} x="6" y="10" width="36" height="32" rx="4" />
      <path className={brand} d="M10 10h28a4 4 0 0 1 4 4v6H6v-6a4 4 0 0 1 4-4z" />
      <path className={thin} d="M15 5v8M33 5v8M13 27h5M13 35h5" />
      <circle className={city} cx="32" cy="31" r="6" />
    </>
  ),
  // The sun that is always there, and the cloud that passes
  ser_estar: (
    <>
      <circle className={city} cx="19" cy="18" r="10" />
      <path className={thin} d="M19 2v3M3 18h3M8 7l2 2M30 7l-2 2" />
      <path className={plain} d="M18 41a7 7 0 0 1 0-14 10 10 0 0 1 19-1 7.500 7.500 0 0 1-1 15z" />
    </>
  ),
  // Two labels, one for each gender
  artigos: (
    <>
      <path className={city} d="M4 10h14l8 8-8 8H4z" />
      <path className={brand} d="M44 24H30l-8 8 8 8h14z" />
      <path className={thin} d="M18 18h.01M30 32h.01" />
    </>
  ),
  // A heart on its string
  gostar: (
    <>
      <path className={brand} d="M24 34C12 27 7 21 7 14a8.500 8.500 0 0 1 17-2 8.500 8.500 0 0 1 17 2c0 7-5 13-17 20z" />
      <path className={thin} d="M24 34c-4 3 4 5 0 9" />
    </>
  ),
  // Two pieces that become one
  contracoes: (
    <>
      <path className={brand} d="M4 14h18v6a5 5 0 1 0 0 9v6H4z" />
      <path className={city} d="M26 14h18v21H26v-6a5 5 0 0 0 0-9z" />
    </>
  ),
  // From one to the other
  pronomes: (
    <>
      <circle className={brand} cx="11" cy="30" r="8" />
      <circle className={city} cx="37" cy="30" r="8" />
      <path className={thin} d="M12 16c6-8 18-8 24 0M36 9v7h-7" />
    </>
  ),
}

export function StopIcon({ situation }: { situation: string }) {
  return (
    <svg viewBox="0 0 48 48" className={styles.icon} aria-hidden="true">
      {icons[situation] ?? icons.improvvisazione}
    </svg>
  )
}

export const hasIcon = (situation: string) => situation in icons
