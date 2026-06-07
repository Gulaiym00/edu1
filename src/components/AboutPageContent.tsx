import Link from 'next/link';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import InstructorAvatar from '@/components/InstructorAvatar';
import styles from './AboutPage.module.scss';

const VALUES = [
  {
    icon: '🎯',
    title: 'Практика с первого модуля',
    text: 'Каждый курс построен вокруг реальных кейсов: портфолио, pet-проекты и задания, близкие к рабочим задачам.',
  },
  {
    icon: '👩‍🏫',
    title: 'Эксперты из индустрии',
    text: 'Программы ведут преподаватели с опытом в продуктовых компаниях, студиях и международных проектах.',
  },
  {
    icon: '🤝',
    title: 'Поддержка и сообщество',
    text: 'Студенты получают обратную связь от кураторов, общаются с одногруппниками и не остаются один на один с материалом.',
  },
  {
    icon: '⏱️',
    title: 'Гибкий формат',
    text: 'Учитесь в удобном темпе: записи, домашние задания и живые разборы с преподавателем в одном пространстве.',
  },
];

const TIMELINE = [
  {
    year: '2023',
    text: 'Идея VeraVla edu+ — создать платформу, где обучение IT и дизайну сочетается с реальной практикой и поддержкой наставников.',
  },
  {
    year: '2024',
    text: 'Запуск первых программ по дизайну, разработке и маркетингу. Формирование команды преподавателей-практиков.',
  },
  {
    year: '2025',
    text: 'Расширение каталога, личные кабинеты студентов, чат с преподавателями и инструменты для отслеживания прогресса.',
  },
  {
    year: '2026',
    text: 'VeraVla edu+ — полноценная образовательная экосистема с админ-панелью, каталогом курсов и растущим сообществом студентов.',
  },
];

const FOUNDER = {
  name: 'Кадирова Гулайым',
  role: 'Основатель и генеральный директор VeraVla edu+',
  initials: 'КГ',
  bio: [
    'Кадирова Гулайым создала VeraVla edu+ с простой целью: сделать качественное онлайн-образование понятным, практичным и доступным для каждого, кто хочет сменить профессию или вырасти в текущей.',
    'Как генеральный директор она отвечает за стратегию платформы, отбор преподавателей и развитие продуктов — от структуры курсов до опыта студента в личном кабинете.',
    'До запуска VeraVla работала с цифровыми продуктами и образовательными проектами, где видела главную проблему рынка: много теории и мало связи с реальной работой. Именно этот разрыв платформа и закрывает.',
  ],
  quote:
    '«Мы строим не просто сайт с видеоуроками, а среду, в которой человек доходит до результата — портфолио, навыков и уверенности в профессии».',
};

export default function AboutPageContent() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className="container">
            <div className={styles.heroInner}>
              <div>
                <div className={styles.heroBadge}>
                  <span className={styles.heroBadgeDot} />
                  <span>Образование нового поколения</span>
                </div>
                <div className={styles.eyebrow}>О компании</div>
                <h1 className={styles.title}>
                  VeraVla edu+ — платформа для <em>реального</em> роста
                </h1>
                <p className={styles.lead}>
                  Мы помогаем освоить востребованные профессии в дизайне, разработке, маркетинге и
                  языках — объединяя структурированные программы, сильных преподавателей и заботу о
                  каждом студенте.
                </p>
                <div className={styles.heroPills}>
                  <span className={styles.pill}>12K+ студентов</span>
                  <span className={styles.pill}>200+ программ</span>
                  <span className={styles.pill}>50+ экспертов</span>
                </div>
              </div>

              <div className={styles.heroVisual}>
                <div className={`${styles.heroCard} ${styles.heroCardHighlight}`}>
                  <span className={styles.heroCardEmoji}>🎓</span>
                  <span className={styles.heroCardNum}>98%</span>
                  <span className={styles.heroCardLabel}>довольных студентов</span>
                </div>
                <div className={styles.heroCard}>
                  <span className={styles.heroCardEmoji}>💼</span>
                  <span className={styles.heroCardNum}>200+</span>
                  <span className={styles.heroCardLabel}>курсов и модулей</span>
                </div>
                <div className={styles.heroCard}>
                  <span className={styles.heroCardEmoji}>🌍</span>
                  <span className={styles.heroCardNum}>12K+</span>
                  <span className={styles.heroCardLabel}>выпускников</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Кто мы</h2>
              <p className={styles.sectionDesc}>
                VeraVla edu+ появилась как ответ на запрос людей, которые хотят учиться не «для
                галочки», а ради реального результата — новой работы, повышения или собственного
                проекта.
              </p>
            </div>

            <div className={styles.aboutGrid}>
              <div>
                <p className={styles.textBlock}>
                  Мы собрали команду практиков и выстроили платформу, где каждый шаг обучения ведёт
                  к применимым навыкам. Студенты видят прогресс по модулям, получают обратную связь
                  и общаются с преподавателями в одном пространстве.
                </p>
                <p className={styles.textBlock}>
                  Сегодня у нас десятки курсов, живое сообщество и инструменты для комфортного
                  обучения: избранное, отзывы, чат с наставником и прозрачная запись на программы.
                </p>
              </div>

              <div className={styles.highlightBox}>
                <div className={styles.highlightItem}>
                  <span className={styles.highlightIcon}>📚</span>
                  <div>
                    <div className={styles.highlightTitle}>Структурированные программы</div>
                    <p className={styles.highlightText}>
                      От основ до продвинутых тем — с чётким маршрутом и домашними заданиями.
                    </p>
                  </div>
                </div>
                <div className={styles.highlightItem}>
                  <span className={styles.highlightIcon}>💬</span>
                  <div>
                    <div className={styles.highlightTitle}>Живая обратная связь</div>
                    <p className={styles.highlightText}>
                      Преподаватели разбирают работы и помогают довести проекты до портфолио.
                    </p>
                  </div>
                </div>
                <div className={styles.highlightItem}>
                  <span className={styles.highlightIcon}>📈</span>
                  <div>
                    <div className={styles.highlightTitle}>Прогресс в профиле</div>
                    <p className={styles.highlightText}>
                      Личный кабинет показывает, что пройдено и что осталось до сертификата.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.founderWrap}>
          <div className="container">
            <article className={styles.founderCard}>
              <aside className={styles.founderAside}>
                <div className={styles.founderPhotoRing}>
                  <InstructorAvatar
                    instructor={{ name: FOUNDER.name, initials: FOUNDER.initials }}
                    size="lg"
                    className={styles.founderPhoto}
                  />
                </div>
                <span className={styles.founderBadge}>Основатель</span>
                <h2 className={styles.founderName}>{FOUNDER.name}</h2>
                <p className={styles.founderRole}>{FOUNDER.role}</p>
              </aside>
              <div className={styles.founderBody}>
                {FOUNDER.bio.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)} className={styles.founderBio}>
                    {paragraph}
                  </p>
                ))}
                <blockquote className={styles.founderQuote}>{FOUNDER.quote}</blockquote>
              </div>
            </article>
          </div>
        </section>

        <section className={`${styles.section} ${styles.sectionAlt}`}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Наш путь</h2>
              <p className={styles.sectionDesc}>
                От идеи до полноценной платформы — ключевые этапы развития VeraVla edu+.
              </p>
            </div>
            <div className={styles.timeline}>
              {TIMELINE.map((item) => (
                <div key={item.year} className={styles.timelineItem}>
                  <span className={styles.timelineYear}>{item.year}</span>
                  <p className={styles.timelineText}>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.statsBand}>
          <div className="container">
            <div className={styles.stats}>
              <div className={styles.stat}>
                <span className={styles.statValue}>12K+</span>
                <span className={styles.statLabel}>студентов</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>200+</span>
                <span className={styles.statLabel}>курсов и модулей</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>50+</span>
                <span className={styles.statLabel}>экспертов-преподавателей</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>98%</span>
                <span className={styles.statLabel}>довольных студентов</span>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Наши ценности</h2>
              <p className={styles.sectionDesc}>
                Принципы, на которых строится каждый курс и каждое взаимодействие со студентом.
              </p>
            </div>
            <div className={styles.valuesGrid}>
              {VALUES.map((value) => (
                <article key={value.title} className={styles.valueCard}>
                  <div className={styles.valueIcon}>{value.icon}</div>
                  <h3 className={styles.valueTitle}>{value.title}</h3>
                  <p className={styles.valueText}>{value.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.cta}>
          <div className="container">
            <div className={styles.ctaInner}>
              <div className={styles.ctaContent}>
                <h2 className={styles.ctaTitle}>Готовы познакомиться с командой?</h2>
                <p className={styles.ctaText}>
                  Узнайте, кто ведёт программы VeraVla edu+, или выберите курс и начните обучение
                  уже сегодня.
                </p>
              </div>
              <div className={styles.ctaActions}>
                <Link href="/teachers" className={styles.btnPrimary}>
                  Преподаватели →
                </Link>
                <Link href="/courses" className={styles.btnGhost}>
                  Каталог курсов
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
