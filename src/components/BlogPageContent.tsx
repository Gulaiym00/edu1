'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { BLOG_POSTS } from '@/data/blogPosts';
import styles from './BlogPage.module.scss';

const TOPICS = [
  {
    icon: '🎯',
    title: 'Карьера и рост',
    text: 'Смена профессии, резюме, собеседования и первые шаги в новой сфере.',
  },
  {
    icon: '🛠️',
    title: 'Практические навыки',
    text: 'Разборы инструментов, процессов и рабочих сценариев из реальных проектов.',
  },
  {
    icon: '🧠',
    title: 'Методика обучения',
    text: 'Как учиться эффективно, не выгорать и доводить курсы до конца.',
  },
];

const CATEGORIES = ['Все', 'Карьера', 'Дизайн', 'Разработка', 'Обучение', 'Маркетинг'] as const;

export default function BlogPageContent() {
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('Все');

  const featuredPost = BLOG_POSTS.find((post) => post.featured) ?? BLOG_POSTS[0];

  const filteredPosts = useMemo(() => {
    const list = BLOG_POSTS.filter((post) => !post.featured);
    if (activeCategory === 'Все') return list;
    return list.filter((post) => post.category === activeCategory);
  }, [activeCategory]);

  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className="container">
            <div className={styles.heroInner}>
              <div className={styles.heroBadge}>
                <span className={styles.heroBadgeDot} />
                <span>Новые статьи каждую неделю</span>
              </div>
              <div className={styles.eyebrow}>Блог VeraVla</div>
              <h1 className={styles.title}>
                Полезные <em>материалы</em> для роста
              </h1>
              <p className={styles.lead}>
                Статьи о карьере, дизайне, разработке и обучении — от команды преподавателей и
                экспертов платформы.
              </p>
              <p className={styles.intro}>
                Практические гайды, разборы кейсов и советы, которые помогают студентам VeraVla
                edu+ быстрее применять знания на практике.
              </p>
              <div className={styles.heroStats}>
                <div className={styles.heroStat}>
                  <span className={styles.heroStatValue}>{BLOG_POSTS.length}</span>
                  <span className={styles.heroStatLabel}>статей</span>
                </div>
                <div className={styles.heroStat}>
                  <span className={styles.heroStatValue}>5</span>
                  <span className={styles.heroStatLabel}>направлений</span>
                </div>
                <div className={styles.heroStat}>
                  <span className={styles.heroStatValue}>~7 мин</span>
                  <span className={styles.heroStatLabel}>среднее чтение</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className="container">
            <div className={styles.filters}>
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`${styles.filterBtn} ${
                    activeCategory === category ? styles.filterBtnActive : ''
                  }`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <Link href={`/blog/${featuredPost.id}`} className={styles.featuredLink}>
              <article className={styles.featured}>
                <div className={styles.featuredVisual}>
                  <span className={styles.featuredEmoji}>{featuredPost.emoji}</span>
                  <span className={styles.featuredLabel}>Главная статья</span>
                </div>
                <div className={styles.featuredBody}>
                  <div className={styles.meta}>
                    <span className={styles.category}>{featuredPost.category}</span>
                    <span>{featuredPost.date}</span>
                    <span className={styles.readTime}>{featuredPost.readTime} чтения</span>
                  </div>
                  <h2 className={styles.postTitle}>{featuredPost.title}</h2>
                  <p className={styles.postExcerpt}>{featuredPost.excerpt}</p>
                  {featuredPost.extra ? (
                    <p className={styles.postMore}>{featuredPost.extra}</p>
                  ) : null}
                  <div className={styles.featuredFooter}>
                    <span className={styles.author}>{featuredPost.author}</span>
                    <span className={styles.readMore}>Читать статью →</span>
                  </div>
                </div>
              </article>
            </Link>

            {filteredPosts.length === 0 ? (
              <p className={styles.empty}>В этой категории пока нет статей. Выберите другую.</p>
            ) : (
              <div className={styles.grid}>
                {filteredPosts.map((post) => (
                  <Link key={post.id} href={`/blog/${post.id}`} className={styles.cardLink}>
                    <article className={styles.card}>
                      <div className={styles.cardCoverWrap}>
                        <div
                          className={`${styles.cardCover} ${styles[post.coverClass as keyof typeof styles]}`}
                        >
                          {post.emoji}
                        </div>
                      </div>
                      <div className={styles.cardBody}>
                        <div className={styles.meta}>
                          <span className={styles.category}>{post.category}</span>
                          <span>{post.date}</span>
                        </div>
                        <h3 className={styles.cardTitle}>{post.title}</h3>
                        <p className={styles.cardExcerpt}>{post.excerpt}</p>
                        <div className={styles.cardFooter}>
                          <span className={styles.author}>{post.author}</span>
                          <span className={styles.readMore}>Читать →</span>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className={`${styles.section} ${styles.sectionAlt}`}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>О чём мы пишем</h2>
              <p className={styles.sectionDesc}>
                Блог дополняет курсы VeraVla edu+: здесь можно углубиться в темы, которые
                обсуждаются на занятиях, и найти ответы на частые вопросы студентов.
              </p>
            </div>

            <div className={styles.topics}>
              {TOPICS.map((topic) => (
                <div key={topic.title} className={styles.topicCard}>
                  <div className={styles.topicIcon}>{topic.icon}</div>
                  <h3 className={styles.topicTitle}>{topic.title}</h3>
                  <p className={styles.topicText}>{topic.text}</p>
                </div>
              ))}
            </div>

            <div className={styles.cta}>
              <div className={styles.ctaInner}>
                <div>
                  <h2 className={styles.ctaTitle}>Готовы учиться на практике?</h2>
                  <p className={styles.ctaText}>
                    Статьи — это только начало. На курсах VeraVla edu+ вы получите структуру,
                    обратную связь от преподавателей и поддержку до реального результата.
                  </p>
                </div>
                <Link href="/courses" className={styles.btnPrimary}>
                  Перейти к курсам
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
