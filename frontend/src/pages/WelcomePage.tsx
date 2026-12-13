import { Link } from 'react-router-dom'
import buttonStyles from '../components/Button.module.css'
import { FlashCard } from '../components/FlashCard'
import { Header } from '../components/Header'
import { CoursePicker } from '../features/courses/CoursePicker'
import { useCourse } from '../features/courses/CourseProvider'
import styles from './WelcomePage.module.css'

export function WelcomePage() {
  const { course, t } = useCourse()
  return (
    <>
      <Header>
        <Link to="/entrar" className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
          {t.login}
        </Link>
      </Header>
      <main className={styles.main}>
        <div className={styles.choose}>
          <div>
            <h1>{t.headline}</h1>
            <p className={styles.pitch}>{t.pitch}</p>
          </div>
          <CoursePicker />
          <Link to="/cadastrar" className={`${buttonStyles.button} ${buttonStyles.primary} ${styles.start}`}>
            {t.start}
          </Link>
        </div>
        <div className={styles.preview}>
          {course?.sample && <FlashCard card={course.sample} lang={course.target_language} />}
        </div>
      </main>
    </>
  )
}
