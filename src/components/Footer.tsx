'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './Testimonials.module.scss';

export function CTA() {
  const router = useRouter();

  return (
    <section className={styles.cta}>
      <div className="container">
        <div className={styles.ctaInner}>
          <div className={styles.ctaEyebrow}>🚀 Начните сегодня</div>
          <h2 className={styles.ctaTitle}>
            Ваша новая карьера начинается <em>здесь</em>
          </h2>
          <p className={styles.ctaDesc}>
            Присоединяйтесь к тысячам студентов, которые уже меняют свою жизнь.
            Первый месяц — бесплатно.
          </p>
          <div className={styles.ctaActions}>
            <button className={styles.btnWhite} onClick={() => router.push('/start')}>
              Попробовать бесплатно
            </button>
            <button className={styles.btnTransparent} onClick={() => router.push('/courses')}>
              Смотреть курсы
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

const FOOTER_LINKS = {
  Платформа: [
    { label: 'Курсы', href: '/courses' },
    { label: 'Тарифы', href: '/pricing' },
    { label: 'Преподаватели', href: '/teachers' },
    { label: 'Блог', href: '/blog' },
    { label: 'Сертификаты', href: '/certificates' },
  ],
  Поддержка: [
    { label: 'FAQ', href: '/faq' },
    { label: 'Контакты', href: '/contacts' },
    { label: 'Сообщество', href: '/community' },
    { label: 'Партнёрство', href: '/partners' },
  ],
  Компания: [
    { label: 'О нас', href: '/about' },
    { label: 'Команда', href: '/team' },
    { label: 'Пресса', href: '/press' },
    { label: 'Инвесторам', href: '/investors' },
  ],
};

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerTop}>
          <div className={styles.footerBrand}>
            <div className={styles.footerBrand__logo}>
              <div className={styles['footerBrand__logo-mark']}>🎓</div>
              <span className={styles['footerBrand__logo-text']}>
                VeraVla<span> edu+</span>
              </span>
            </div>
            <p className={styles.footerBrand__desc}>
              Образовательная платформа нового поколения. Учись, расти, достигай.
            </p>
            <div className={styles.footerBrand__social}>
              {[
                { icon: '🐦', href: '/community' },
                { icon: '📸', href: '/blog' },
                { icon: '💼', href: '/careers' },
                { icon: '📱', href: '/contacts' },
              ].map((item) => (
                <Link key={item.href} href={item.href} className={styles.footerBrand__socialBtn}>
                  {item.icon}
                </Link>
              ))}
            </div>
          </div>

          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title} className={styles.footerCol}>
              <div className={styles.footerCol__title}>{title}</div>
              <ul className={styles.footerCol__list}>
                {links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={styles.footerCol__link}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={styles.footerBottom}>
          <span>© 2026 VeraVla edu+. Все права защищены.</span>
          <div className={styles.footerBottomLinks}>
            <Link href="/privacy" className={styles.footerBottomLink}>
              Политика конфиденциальности
            </Link>
            <Link href="/terms" className={styles.footerBottomLink}>
              Условия использования
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
