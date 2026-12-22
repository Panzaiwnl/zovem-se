import { Link } from 'react-router-dom'
import type { Theme } from '../api/me'
import { AccountHeader } from '../components/AccountHeader'
import { Icon } from '../components/Icon'
import { Choices } from '../components/Choices'
import { Security } from '../features/auth/Security'
import { useLogout, useMe, useSaveSettings } from '../features/auth/useAuth'
import { Button } from '../components/Button'
import { useMotionSetting } from '../features/characters/motion'
import { useEffectsSetting } from '../features/practice/effects'
import { cityPhotos } from '../features/courses/city'
import { CoursePicker } from '../features/courses/CoursePicker'
import { useTexts } from '../features/courses/CourseProvider'
import { Switch } from '../features/voice/Switch'
import { useVoiceSettings } from '../features/voice/useVoice'
import { errorText } from '../i18n'
import styles from './SettingsPage.module.css'

const themes: Theme[] = ['system', 'light', 'dark']

/** Every change is saved right away. */
export function SettingsPage() {
  const t = useTexts()
  const { data: me } = useMe()
  const save = useSaveSettings()
  const voice = useVoiceSettings()
  const [moves, setMoves] = useMotionSetting()
  const [effects, setEffects] = useEffectsSetting()
  const logout = useLogout()
  if (!me) return null

  // What was just chosen shows up before the server answers.
  const settings = { ...me.settings, ...(save.isPending ? save.variables : undefined) }

  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <Link to="/" className={styles.back}>
          {t.backToDecks}
        </Link>
        <h1>{t.settings}</h1>
        <p className={styles.email}>{me.email}</p>

        <div className={styles.groups}>
          <CoursePicker waitForCourse />
          <Choices
            legend={t.appearance}
            value={settings.theme}
            options={themes.map((theme) => ({ value: theme, label: t.themes[theme] }))}
            onChange={(theme) => save.mutate({ theme })}
          />
          <section>
            <h2>
              <Icon name="sound" /> {t.voice}
            </h2>
            <Switch label={t.autoRead} checked={voice.auto} onChange={voice.setAuto} />
            <Switch label={t.slow} checked={voice.slow} onChange={voice.setSlow} />
            <Switch label={t.effects} checked={effects} onChange={setEffects} />
          </section>
          <section>
            <h2>{t.characters}</h2>
            <Switch label={t.animate} checked={moves} onChange={setMoves} />
            <p className={styles.hint}>{t.animateHelp}</p>
          </section>
          <section>
            <h2>{t.content}</h2>
            <Switch
              label={t.showProfanity}
              checked={settings.show_profanity}
              onChange={(show_profanity) => save.mutate({ show_profanity })}
            />
          </section>
          <Security />
          <section>
            <h2>{t.photos}</h2>
            <ul className={styles.credits}>
              {cityPhotos.map((photo) => (
                <li key={photo.source}>
                  <a href={photo.source} target="_blank" rel="noreferrer">
                    {photo.place}
                  </a>
                  : {photo.author}, {photo.license}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <p role="status" className={styles.saved}>
          {save.isSuccess && t.settingsSaved}
        </p>
        <p role="alert" className={styles.error}>
          {errorText(t, save.error)}
        </p>
        <div className={styles.leave}>
          <Button variant="quiet" disabled={logout.isPending} onClick={() => logout.mutate()}>
            <Icon name="logout" size={1.5} /> {t.logout}
          </Button>
        </div>
      </main>
    </>
  )
}
