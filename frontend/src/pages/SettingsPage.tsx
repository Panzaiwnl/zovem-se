import { Link } from 'react-router-dom'
import type { Theme } from '../api/me'
import { AccountHeader } from '../components/AccountHeader'
import { Choices } from '../components/Choices'
import { useMe, useSaveSettings } from '../features/auth/useAuth'
import { useTexts } from '../features/courses/CourseProvider'
import { Switch } from '../features/voice/Switch'
import { useVoiceSettings } from '../features/voice/useVoice'
import { errorText } from '../i18n'
import styles from './SettingsPage.module.css'

const themes: Theme[] = ['system', 'light', 'dark']
const amounts = [5, 10, 20, 30, 50]

/** Every change is saved right away. */
export function SettingsPage() {
  const t = useTexts()
  const { data: me } = useMe()
  const save = useSaveSettings()
  const voice = useVoiceSettings()
  if (!me) return null

  // What was just chosen shows up before the server answers.
  const settings = { ...me.settings, ...(save.isPending ? save.variables : undefined) }
  const perDay = [...new Set([...amounts, settings.new_per_day])].sort((a, b) => a - b)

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
          <Choices
            legend={t.newPerDay}
            hint={t.newPerDayHelp}
            value={settings.new_per_day}
            options={perDay.map((n) => ({ value: n, label: String(n) }))}
            onChange={(new_per_day) => save.mutate({ new_per_day })}
          />
          <Choices
            legend={t.appearance}
            value={settings.theme}
            options={themes.map((theme) => ({ value: theme, label: t.themes[theme] }))}
            onChange={(theme) => save.mutate({ theme })}
          />
          <section>
            <h2>{t.voice}</h2>
            <Switch label={t.autoRead} checked={voice.auto} onChange={voice.setAuto} />
            <Switch label={t.slow} checked={voice.slow} onChange={voice.setSlow} />
          </section>
          <section>
            <h2>{t.content}</h2>
            <Switch
              label={t.showProfanity}
              checked={settings.show_profanity}
              onChange={(show_profanity) => save.mutate({ show_profanity })}
            />
          </section>
        </div>

        <p role="status" className={styles.saved}>
          {save.isSuccess && t.settingsSaved}
        </p>
        <p role="alert" className={styles.error}>
          {errorText(t, save.error)}
        </p>
      </main>
    </>
  )
}
