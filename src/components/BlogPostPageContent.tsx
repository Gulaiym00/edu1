import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import { BLOG_POSTS, getBlogPost } from '@/data/blogPosts';
import styles from './BlogPostPage.module.scss';

type Props = {
  postId: string;
};

export default function BlogPostPageContent({ postId }: Props) {
  const post = getBlogPost(postId);

  if (!post) {
    notFound();
  }

  const related = BLOG_POSTS.filter((item) => item.id !== post.id)
    .sort((a, b) => {
      if (a.category === post.category && b.category !== post.category) return -1;
      if (b.category === post.category && a.category !== post.category) return 1;
      return 0;
    })
    .slice(0, 3);

  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className="container">
            <Link href="/blog" className={styles.backLink}>
              ← Все статьи
            </Link>
            <div className={styles.meta}>
              <span className={styles.category}>{post.category}</span>
              <span>{post.date}</span>
              <span>{post.readTime} чтения</span>
            </div>
            <h1 className={styles.title}>{post.title}</h1>
            <p className={styles.lead}>{post.excerpt}</p>
            <div className={styles.authorRow}>
              <span className={styles.authorAvatar}>{post.emoji}</span>
              <div>
                <span className={styles.authorName}>{post.author}</span>
                <span className={styles.authorHint}>Автор статьи</span>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.coverBand}>
          <div className="container">
            <div
              className={`${styles.cover} ${styles[post.coverClass as keyof typeof styles]}`}
            >
              <span className={styles.coverEmoji}>{post.emoji}</span>
            </div>
          </div>
        </section>

        <section className={styles.article}>
          <div className="container">
            <div className={styles.articleInner}>
              {post.extra ? <p className={styles.intro}>{post.extra}</p> : null}
              {post.sections.map((section, index) => (
                <div key={index} className={styles.section}>
                  {section.heading ? (
                    <h2 className={styles.sectionHeading}>{section.heading}</h2>
                  ) : null}
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 40)} className={styles.paragraph}>
                      {paragraph}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {related.length > 0 ? (
          <section className={styles.related}>
            <div className="container">
              <h2 className={styles.relatedTitle}>Ещё по теме</h2>
              <div className={styles.relatedGrid}>
                {related.map((item) => (
                  <Link key={item.id} href={`/blog/${item.id}`} className={styles.relatedCard}>
                    <span className={styles.relatedEmoji}>{item.emoji}</span>
                    <span className={styles.relatedCategory}>{item.category}</span>
                    <h3 className={styles.relatedCardTitle}>{item.title}</h3>
                    <span className={styles.relatedRead}>Читать →</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className={styles.cta}>
          <div className="container">
            <div className={styles.ctaInner}>
              <div>
                <h2 className={styles.ctaTitle}>Хотите углубиться в тему?</h2>
                <p className={styles.ctaText}>
                  На курсах VeraVla edu+ преподаватели помогают применить знания на практике с
                  обратной связью и поддержкой.
                </p>
              </div>
              <Link href="/courses" className={styles.btnPrimary}>
                Смотреть курсы
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
