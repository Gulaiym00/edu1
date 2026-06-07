import styles from './Testimonials.module.scss';

const REVIEWS = [
  {
    stars: '★★★★★',
    text: 'За 3 месяца прошла курс по UX/UI и получила оффер от стартапа. Преподаватели дают реальные задачи — не академическую воду.',
    name: 'Алина К.',
    role: 'UX Designer @ StartupXYZ',
    initials: 'АК',
    color: '#2D6A4F',
    featured: false,
  },
  {
    stars: '★★★★★',
    text: 'VeraVla — это не просто курсы, это сообщество. Познакомился с будущим партнёром по бизнесу прямо на воркшопе. Рекомендую всем, кто хочет расти.',
    name: 'Дмитрий М.',
    role: 'Frontend Dev & Co-founder',
    initials: 'ДМ',
    color: '#F4A261',
    featured: true,
  },
  {
    stars: '★★★★☆',
    text: 'Удобный формат: смотришь лекции в своём темпе, а живые сессии не дают расслабиться. За полгода закрыл пробел в знаниях Python.',
    name: 'Сергей Л.',
    role: 'Data Analyst @ BigCorp',
    initials: 'СЛ',
    color: '#52B788',
    featured: false,
  },
];

export default function Testimonials() {
  return (
    <section className={styles.testimonials}>
      <div className="container">
        <div className={styles.eyebrow}>Отзывы</div>
        <h2 className={styles.sectionTitle}>
          Что говорят наши <em>выпускники</em>
        </h2>

        <div className={styles.grid}>
          {REVIEWS.map((r) => (
            <div key={r.name} className={`${styles.card} ${r.featured ? styles['card--featured'] : ''}`}>
              <div className={styles.card__stars}>{r.stars}</div>
              <div className={styles.card__quote}>"</div>
              <p className={styles.card__text}>{r.text}</p>
              <div className={styles.card__author}>
                <div className={styles.card__avatar} style={{ background: r.color }}>
                  {r.initials}
                </div>
                <div>
                  <div className={styles.card__name}>{r.name}</div>
                  <div className={styles.card__role}>{r.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
