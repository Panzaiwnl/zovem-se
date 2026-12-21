import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { useLogout, useMe } from '../auth/useAuth'
import { useTexts } from '../courses/CourseProvider'
import { Avatar } from './Avatar'
import { profileOf } from './profile'
import styles from './ProfileMenu.module.css'

/** The user's avatar in the header, opening a menu with Profile, Settings and Log out. */
export function ProfileMenu() {
  const id = useId()
  const t = useTexts()
  const { data: me } = useMe()
  const logout = useLogout()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!me) return null
  const { name, avatar, color, photo } = profileOf(me)

  return (
    <div ref={menu} className={styles.wrap}>
      <button
        ref={button}
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        aria-label={t.menu.profile}
        title={name || t.menu.profile}
        onClick={() => setOpen((now) => !now)}
      >
        <Avatar who={avatar} color={color} photo={photo} size={2.25} />
      </button>
      <div id={`${id}-menu`} className={styles.popover} hidden={!open}>
        {open && (
          <>
            <div className={styles.account}>
              <Avatar who={avatar} color={color} photo={photo} size={2.5} />
              <div>
                <strong>{name || t.menu.profile}</strong>
                <span>{me.settings.username ? `@${me.settings.username}` : me.email}</span>
              </div>
            </div>
            <div className={styles.items}>
              <Link to="/perfil" onClick={() => setOpen(false)}>
                <Avatar who={avatar} color={color} photo={photo} size={1.375} />
                {t.menu.profile}
              </Link>
              <Link to="/configuracoes" onClick={() => setOpen(false)}>
                <Icon name="settings" size={1.375} />
                {t.settings}
              </Link>
            </div>
            <div className={styles.leave}>
              <button type="button" disabled={logout.isPending} onClick={() => logout.mutate()}>
                <Icon name="logout" size={1.375} />
                {t.logout}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
