'use client';

import { useRouter } from 'next/navigation';
import styles from './Hero.module.scss';
import { useNavigationStore } from '@/store/useNavigationStore';

export default function Hero() {
  const { setActiveNav } = useNavigationStore();
  const router = useRouter();

  return (
    <section className={styles.hero}>
      <div className={styles.heroInner}>
        {/* Left: Content */}
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <div className={styles.heroBadge__dot} />
            <span>🎓 Новые курсы каждый месяц</span>
          </div>

          <h1 className={styles.heroTitle}>
            Откройте новые <em>горизонты</em>{' '}
            знаний вместе с <span className={styles.accent}>VeraVla</span>
          </h1>

          <p className={styles.heroDesc}>
            Образовательная платформа с живыми курсами, опытными преподавателями
            и сообществом единомышленников. Учитесь в своём темпе — мы рядом.
          </p>

          <div className={styles.heroActions}>
            <button
              className={styles.btnLarge}
              onClick={() => {
                setActiveNav('Курсы');
                router.push('/courses');
              }}
            >
              Начать бесплатно
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
            <button className={styles.btnGhost} onClick={() => router.push('/demo')}>
              <span className={styles.btnGhost__icon}>
                <svg width="14" height="14" viewBox="0 0 14 14">
                  <path d="M2 7l4-4v3h6v2H6v3L2 7z" />
                </svg>
              </span>
              Смотреть демо
            </button>
          </div>

          <div className={styles.heroStats}>
            <div className={styles.stat}>
              <div className={styles.stat__num}>12K+</div>
              <div className={styles.stat__label}>Студентов</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.stat__num}>200+</div>
              <div className={styles.stat__label}>Курсов</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.stat__num}>98%</div>
              <div className={styles.stat__label}>Довольных</div>
            </div>
          </div>
        </div>

        {/* Right: Visual */}
        <div className={styles.heroVisual}>
          <div className={`${styles.floatBadge} ${styles['floatBadge--1']}`}>
            <span className={styles.floatBadge__icon}>⭐</span>
            Рейтинг 4.9 / 5
          </div>

          <div className={styles.heroCard}>
            <div className={styles.coursePreview}>
              <div className={styles.coursePreview__label}>Активный курс</div>
              <div className={styles.coursePreview__title}>
                Дизайн и UX для начинающих
              </div>

              <div className={styles.coursePreview__progress}>
                <div className={styles['coursePreview__progress-label']}>
                  <span>Прогресс</span>
                  <span>68%</span>
                </div>
                <div className={styles['coursePreview__progress-bar']}>
                  <div className={styles['coursePreview__progress-bar-fill']} />
                </div>
              </div>

              <div className={styles.coursePreview__modules}>
                <div className={`${styles.module} ${styles['module--done']}`}>
                  <div className={`${styles.module__icon} ${styles['module__icon--done']}`}>
                    <svg viewBox="0 0 20 20"><path d="M4 10l5 5 7-7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>
                  </div>
                  <div className={styles.module__info}>
                    <div className={styles.module__title}>Введение в UX Research</div>
                    <div className={styles.module__meta}>45 мин · Завершено</div>
                  </div>
                </div>

                <div className={`${styles.module} ${styles.active}`}>
                  <div className={styles.module__icon}>
                    <svg viewBox="0 0 20 20"><path d="M8 5v10l7-5-7-5z" fill="currentColor"/></svg>
                  </div>
                  <div className={styles.module__info}>
                    <div className={styles.module__title}>Прототипирование в Figma</div>
                    <div className={styles.module__meta}>1 ч 20 мин · В процессе</div>
                  </div>
                </div>

                <div className={styles.module}>
                  <div className={`${styles.module__icon} ${styles['module__icon--lock']}`}>
                    <svg viewBox="0 0 20 20"><path d="M6 9V7a4 4 0 018 0v2M5 9h10a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1v-7a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" fill="none"/></svg>
                  </div>
                  <div className={styles.module__info}>
                    <div className={styles.module__title}>Тестирование и итерации</div>
                    <div className={styles.module__meta}>55 мин · Заблокировано</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={`${styles.floatBadge} ${styles['floatBadge--2']}`}>
            <span className={styles.floatBadge__icon}>🎯</span>
            Сертификат после курса
          </div>
        </div>
      </div>
    </section>
  );
}
