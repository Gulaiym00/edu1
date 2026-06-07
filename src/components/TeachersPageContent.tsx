'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import InstructorAvatar from '@/components/InstructorAvatar';
import { useCoursesQuery } from '@/hooks/useCourses';
import { useTeachersQuery } from '@/hooks/useTeachers';
import styles from './TeachersPage.module.scss';

export default function TeachersPageContent() {
  const { data: teachers = [], isLoading: teachersLoading } = useTeachersQuery();
  const { data: courses = [] } = useCoursesQuery();

  const teachersWithCourses = useMemo(() => {
    return teachers.map((teacher) => {
      const teacherCourses = courses.filter(
        (course) =>
          course.instructorTeacherId === teacher.id || course.instructor.name === teacher.name,
      );
      return {
        ...teacher,
        courses: teacherCourses,
        courseCount: teacherCourses.length,
        studentsTotal: teacherCourses.reduce((sum, course) => sum + course.studentsCount, 0),
      };
    });
  }, [teachers, courses]);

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
                  <span>Практики из индустрии</span>
                </div>
                <div className={styles.eyebrow}>Команда</div>
                <h1 className={styles.title}>
                  Преподаватели, которые <em>ведут</em> к результату
                </h1>
                <p className={styles.lead}>
                  Каждый эксперт VeraVla edu+ — действующий специалист с реальным опытом. Нажмите на
                  карточку, чтобы узнать больше о преподавателе и его курсах.
                </p>
              </div>
              <div className={styles.heroStats}>
                <div className={styles.heroStat}>
                  <span className={styles.heroStatValue}>{teachers.length || '—'}</span>
                  <span className={styles.heroStatLabel}>экспертов</span>
                </div>
                <div className={styles.heroStat}>
                  <span className={styles.heroStatValue}>{courses.length || '—'}</span>
                  <span className={styles.heroStatLabel}>курсов</span>
                </div>
                <div className={styles.heroStat}>
                  <span className={styles.heroStatValue}>1:1</span>
                  <span className={styles.heroStatLabel}>обратная связь</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className="container">
            {teachersLoading ? (
              <div className={styles.skeletonGrid}>
                {[1, 2, 3].map((item) => (
                  <div key={item} className={styles.skeletonCard} />
                ))}
              </div>
            ) : null}

            {!teachersLoading && teachersWithCourses.length === 0 ? (
              <p className={styles.empty}>Преподаватели пока не добавлены.</p>
            ) : null}

            {!teachersLoading && teachersWithCourses.length > 0 ? (
              <div className={styles.grid}>
                {teachersWithCourses.map((teacher) => (
                  <Link
                    key={teacher.id}
                    href={`/teachers/${teacher.id}`}
                    className={styles.cardLink}
                  >
                    <article className={styles.card}>
                      <div className={styles.cardTop}>
                        <InstructorAvatar
                          instructor={teacher}
                          size="lg"
                          className={styles.cardPhoto}
                        />
                        <div className={styles.cardMeta}>
                          <span className={styles.courseBadge}>
                            {teacher.courseCount}{' '}
                            {teacher.courseCount === 1
                              ? 'курс'
                              : teacher.courseCount < 5
                                ? 'курса'
                                : 'курсов'}
                          </span>
                        </div>
                      </div>
                      <div className={styles.cardBody}>
                        <h2 className={styles.cardName}>{teacher.name}</h2>
                        <p className={styles.cardRole}>{teacher.role}</p>
                        <p className={styles.cardHint}>
                          {teacher.courses.length > 0
                            ? teacher.courses
                                .slice(0, 2)
                                .map((course) => course.title)
                                .join(' · ')
                            : 'Курсы скоро появятся'}
                        </p>
                      </div>
                      <div className={styles.cardFooter}>
                        <span className={styles.cardStudents}>
                          {teacher.studentsTotal > 0
                            ? `${teacher.studentsTotal.toLocaleString('ru-RU')} студентов`
                            : 'Новый эксперт'}
                        </span>
                        <span className={styles.cardAction}>Подробнее →</span>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <section className={styles.cta}>
          <div className="container">
            <div className={styles.ctaInner}>
              <div>
                <h2 className={styles.ctaTitle}>Выберите программу под вашу цель</h2>
                <p className={styles.ctaText}>
                  Каждый курс ведёт один из преподавателей — с обратной связью, практикой и
                  поддержкой в личном кабинете.
                </p>
              </div>
              <Link href="/courses" className={styles.btnPrimary}>
                Каталог курсов
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
