import Link from 'next/link';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import styles from './PricingPage.module.scss';

const PLANS = [
  {
    name: 'Start',
    price: '0 ₽ / месяц',
    description: 'Для знакомства с платформой и базовых модулей.',
    features: [
      'Доступ к бесплатным урокам',
      '1 демо-курс из каталога',
      'База статей и чеклистов в блоге',
    ],
    href: '/courses',
    cta: 'Начать бесплатно',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '2 990 ₽ / месяц',
    description: 'Для системного обучения и карьерного роста.',
    features: [
      'Полный доступ к каталогу курсов',
      'Практические задания и проекты',
      'Обратная связь от преподавателей',
      'Личный кабинет с прогрессом и чатом',
    ],
    href: '/courses',
    cta: 'Выбрать Pro',
    highlighted: true,
  },
  {
    name: 'Team',
    price: 'от 12 900 ₽ / месяц',
    description: 'Для компаний и корпоративного обучения команд.',
    features: [
      'Индивидуальные треки для сотрудников',
      'Отчёты по прогрессу команды',
      'Персональный менеджер',
      'Кастомные программы под задачи бизнеса',
    ],
    href: '/contacts',
    cta: 'Связаться с нами',
    highlighted: false,
  },
];

const FAQ = [
  {
    question: 'Можно ли начать без оплаты?',
    answer:
      'Да. Тариф Start и бесплатные курсы в каталоге доступны сразу после регистрации — без привязки карты.',
  },
  {
    question: 'Как работает подписка Pro?',
    answer:
      'Вы получаете доступ ко всем платным курсам на месяц. Можно отменить в любой момент — доступ сохранится до конца оплаченного периода.',
  },
  {
    question: 'Есть ли корпоративные условия?',
    answer:
      'Тариф Team рассчитывается под размер команды. Напишите нам через раздел контактов — подберём программу и формат отчётности.',
  },
  {
    question: 'Что входит в личный кабинет?',
    answer:
      'Мои курсы, прогресс по модулям, избранное, отзывы и чат с преподавателем — всё в одном месте после записи на программу.',
  },
];

export default function PricingPageContent() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className="container">
            <div className={styles.heroBadge}>
              <span className={styles.heroBadgeDot} />
              <span>Прозрачные условия</span>
            </div>
            <div className={styles.eyebrow}>Тарифы</div>
            <h1 className={styles.title}>
              Выберите формат, который <em>подходит вам</em>
            </h1>
            <p className={styles.lead}>
              От бесплатного старта до корпоративных программ — платите только за то, что
              действительно нужно для вашей цели.
            </p>
            <p className={styles.note}>
              Все тарифы включают доступ к платформе VeraVla edu+, поддержку студентов и регулярные
              обновления материалов. Оплата конкретных курсов также доступна разово через каталог.
            </p>
          </div>
        </section>

        <section className={styles.section}>
          <div className="container">
            <div className={styles.grid}>
              {PLANS.map((plan) => (
                <article
                  key={plan.name}
                  className={`${styles.plan} ${plan.highlighted ? styles.planHighlighted : ''}`}
                >
                  <h2 className={styles.planName}>{plan.name}</h2>
                  <div className={styles.planPrice}>{plan.price}</div>
                  <p className={styles.planDesc}>{plan.description}</p>
                  <ul className={styles.featureList}>
                    {plan.features.map((feature) => (
                      <li key={feature} className={styles.featureItem}>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={plan.href}
                    className={`${styles.planBtn} ${plan.highlighted ? styles.planBtnPrimary : ''}`}
                  >
                    {plan.cta}
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.faq}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Частые вопросы</h2>
              <p className={styles.sectionDesc}>
                Если остались сомнения — вот ответы на то, что чаще всего спрашивают студенты.
              </p>
            </div>
            <div className={styles.faqGrid}>
              {FAQ.map((item) => (
                <div key={item.question} className={styles.faqItem}>
                  <h3 className={styles.faqQuestion}>{item.question}</h3>
                  <p className={styles.faqAnswer}>{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
