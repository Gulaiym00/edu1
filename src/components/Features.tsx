import styles from './Features.module.scss';

const FEATURES = [
  {
    icon: '🎯',
    title: 'Персонализированный путь',
    desc: 'Алгоритм подбирает курсы под ваши цели, темп и уровень знаний',
  },
  {
    icon: '🎓',
    title: 'Живые сессии с экспертами',
    desc: 'Еженедельные Q&A, воркшопы и разбор реальных проектов с преподавателями',
  },
  {
    icon: '🤝',
    title: 'Сообщество практиков',
    desc: 'Более 12 000 студентов, нетворкинг, совместные проекты и менторство',
  },
  {
    icon: '📜',
    title: 'Сертификаты с верификацией',
    desc: 'Дипломы, признанные ведущими работодателями и партнёрами платформы',
  },
];

const BARS = [0.4, 0.7, 0.55, 0.85, 0.65, 1, 0.75];

export default function Features() {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className={styles.inner}>
          <div>
            <div className={styles.eyebrow}>Почему VeraVla</div>
            <h2 className={styles.title}>
              Образование, которое <em>работает</em> для вас
            </h2>
            <p className={styles.desc}>
              Мы создали среду, где каждый шаг осмыслен: от выбора курса
              до трудоустройства. Никаких лишних материалов — только то,
              что приближает вас к цели.
            </p>
            <div className={styles.list}>
              {FEATURES.map((f) => (
                <div key={f.title} className={styles.item}>
                  <div className={styles.item__icon}>{f.icon}</div>
                  <div className={styles.item__content}>
                    <div className={styles.item__title}>{f.title}</div>
                    <div className={styles.item__desc}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.visual}>
            {/* Tall card */}
            <div className={`${styles.visualCard} ${styles['visualCard--tall']}`}>
              <div className={styles.visualCard__emoji}>📈</div>
              <div className={styles.visualCard__num}>+76%</div>
              <div className={styles.visualCard__label}>Рост дохода выпускников</div>
              <div className={styles.visualCard__chart}>
                {BARS.map((h, i) => (
                  <div
                    key={i}
                    className={`${styles.visualCard__bar} ${i === 5 ? styles['visualCard__bar--active'] : ''}`}
                    style={{ height: `${h * 100}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Top right */}
            <div className={styles.visualCard}>
              <div className={styles.visualCard__emoji}>⭐</div>
              <div className={styles.visualCard__num}>4.9</div>
              <div className={styles.visualCard__label}>Средняя оценка курсов</div>
            </div>

            {/* Bottom right */}
            <div className={styles.visualCard}>
              <div className={styles.visualCard__emoji}>👥</div>
              <div className={styles.visualCard__num}>12K+</div>
              <div className={styles.visualCard__label}>Активных студентов</div>
              <div className={styles.visualCard__avatar_stack}>
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className={`${styles.visualCard__avatar} ${styles[`visualCard__avatar--${n}`]}`}>
                    {['АК', 'ДМ', 'ОС', '+'][n - 1]}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
