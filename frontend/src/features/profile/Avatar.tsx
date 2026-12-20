import type { CharacterId } from '../characters/characters'
import styles from './Profile.module.css'
import { type AvatarColor, avatarColors } from './profile'

// The faces are cut from the poses named "acerto".
const faces = import.meta.glob<string>('../../assets/avatars/*.webp', { query: '?url', import: 'default', eager: true })

/** The photo, the face of a character or, without either, a plain figure, in a circle. Whatever is beside it says who it is. The size is in rem. */
export function Avatar({ who, color, photo, size }: { who?: CharacterId; color: AvatarColor; photo?: string; size: number }) {
  const look = { width: `${size}rem`, height: `${size}rem`, background: avatarColors[color] }
  if (!photo && !who) {
    return (
      <svg viewBox="0 0 48 48" className={styles.avatar} style={look} data-avatar="plain" aria-hidden="true">
        <path d="M6 50c0-12 8-18 18-18s18 6 18 18z" />
        <circle cx="24" cy="19" r="9" />
      </svg>
    )
  }
  return (
    <img
      src={photo ?? faces[`../../assets/avatars/${who}.webp`]}
      alt=""
      className={styles.avatar}
      style={look}
    />
  )
}
