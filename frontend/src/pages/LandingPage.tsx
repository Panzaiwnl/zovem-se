import { Link } from 'react-router-dom'
import buttonStyles from '../components/Button.module.css'
import { CityPattern } from '../components/CityPattern'
import { Flag } from '../components/Flag'
import { Header } from '../components/Header'
import { Logo } from '../components/Logo'
import { covers, headers } from '../features/characters/art'
import { Duo, Solo } from '../features/characters/Character'
import { characters, speakerOf } from '../features/characters/characters'
import { DialogueBubble } from '../features/characters/DialogueBubble'
import { castOf } from '../features/characters/interactions'
import { cityOf, cityPhotos } from '../features/courses/city'
import { CoursePicker } from '../features/courses/CoursePicker'
import { useCourse } from '../features/courses/CourseProvider'
import { hear, people, voiceOf } from '../features/landing/samples'
import { scenesOf } from '../features/landing/scenes'
import { inLanguage, seasonOf } from '../features/story/story'
import { SpeakButton } from '../features/voice/SpeakButton'
import styles from './LandingPage.module.css'

/**
 * What visitors see first. Choosing a language changes the whole page: the
 * city, its colors, who speaks and what they say.
 */
export function LandingPage() {
  const { code, course, t } = useCourse()
  // Who learns Portuguese meets the friend from their own country, in their city.
  const home = course?.target_language.startsWith('pt') ? course.base_language : course?.target_language
  const speaker = speakerOf(home)
  // Julian and Kat have a drawing of the two for the courses they share.
  const art = speaker === 'kat' ? headers.duo : undefined
  const sample = course?.sample
  const season = seasonOf(code)
  const scenes = season && scenesOf[season.id]

  const join = (
    <Link to="/cadastrar" className={`${buttonStyles.button} ${buttonStyles.primary} ${styles.join}`}>
      {t.landing.join}
    </Link>
  )

  return (
    <div className={styles.page} data-city={course ? cityOf(home) : undefined}>
      <Header>
        <Link to="/entrar" className={styles.login}>
          {t.login}
        </Link>
      </Header>

      <main>
        <section className={styles.hero} data-art={art && 'duo'}>
          {art ? <img src={art} alt="" className={styles.art} /> : <span className={styles.photo} aria-hidden="true" />}
          <div className={styles.inside}>
            <div className={styles.pitch}>
              <h1>{course ? t.landing.learn(course.name) : t.headline}</h1>
              <p>{t.landing.intro}</p>
              {join}
            </div>
            <div className={styles.stage}>
              {sample && (
                <div className={styles.says}>
                  <DialogueBubble
                    speaker={speaker}
                    text={sample.front}
                    lang={course.target_language}
                    translation={sample.translation}
                  />
                  {voiceOf(sample.front, speaker) && (
                    <SpeakButton phrase={sample.front} onClick={() => hear(sample.front, speaker)} />
                  )}
                </div>
              )}
              {!art && <Solo key={speaker} id={speaker} className={styles.speaker} />}
            </div>
          </div>
        </section>

        <div className={styles.choose}>
          <CoursePicker />
        </div>

        {course && (
          <ul className={styles.facts}>
            <li>
              <strong>{course.card_count}</strong> {t.landing.cards}
            </li>
            {season && (
              <li>
                <strong>{season.episodes.length}</strong> {t.landing.episodes(season.episodes.length)}
              </li>
            )}
            <li>
              <strong>3</strong> {t.landing.modes}
            </li>
          </ul>
        )}

        <section className={styles.section}>
          <h2>{t.landing.people}</h2>
          <ul className={styles.people}>
            {people.map(({ id, city, phrase, lang }) => (
              <li key={id} data-city={city}>
                <div className={styles.portrait}>
                  {covers[id] ? (
                    <img src={covers[id]} alt="" loading="lazy" className={styles.cover} />
                  ) : (
                    <>
                      <CityPattern className={styles.pattern} />
                      <Solo id={id} className={styles.person} />
                    </>
                  )}
                </div>
                <h3>
                  {characters[id].name}
                  <Flag language={lang} />
                </h3>
                <p>{t.landing.about[id]}</p>
                <div className={styles.phrase}>
                  <SpeakButton phrase={phrase} onClick={() => hear(phrase)} />
                  <span lang={lang}>{phrase}</span>
                </div>
              </li>
            ))}
          </ul>
          <p className={styles.small}>{t.syntheticVoice}</p>
        </section>

        {season && course && (
          <section className={styles.story}>
            <div className={styles.section}>
              <h2>{inLanguage(season.title, course.base_language)}</h2>
              <p className={styles.lead}>{t.landing.story}</p>
              {scenes ? (
                <ul className={`${styles.scenes} ${scenes.wide ? styles.wide : ''}`}>
                  {scenes.images.map((scene) => (
                    <li key={scene}>
                      <img src={scene} alt="" loading="lazy" />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className={styles.postcard} data-city={season.city}>
                  <Duo cast={castOf(course)} className={styles.duo} />
                </div>
              )}
            </div>
          </section>
        )}

        <section className={styles.section}>
          <h2>{t.landing.how}</h2>
          <dl className={styles.how}>
            <div>
              <dt>{t.landing.street}</dt>
              <dd>{t.landing.streetText}</dd>
            </div>
            <div>
              <dt>{t.landing.review}</dt>
              <dd>{t.landing.reviewText}</dd>
            </div>
            <div>
              <dt>{t.landing.practice}</dt>
              <dd>{t.landing.practiceText}</dd>
            </div>
          </dl>
        </section>

        <section className={`${styles.hero} ${styles.closing}`}>
          <span className={styles.photo} aria-hidden="true" />
          <div className={styles.inside}>
            <div className={styles.pitch}>
              <h2>{t.landing.closing}</h2>
              {join}
            </div>
            <Duo cast={castOf(course)} state="high_five" className={styles.goodbye} />
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <Logo />
        <p>
          {t.photos}:{' '}
          {cityPhotos.map(({ place, author, license, source }, i) => (
            <span key={place}>
              {i > 0 && '; '}
              <a href={source}>{place}</a>, {author}, {license}
            </span>
          ))}
          .
        </p>
      </footer>
    </div>
  )
}
