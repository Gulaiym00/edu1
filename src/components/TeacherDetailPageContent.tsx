'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import InstructorAvatar from '@/components/InstructorAvatar';
import { formatStudentsCount, getImageUrl } from '@/lib/api';
import { getTeacherProfile } from '@/data/teacherProfiles';
import { useCoursesQuery } from '@/hooks/useCourses';
import { useTeachersQuery } from '@/hooks/useTeachers';
import styles from './TeacherDetailPage.module.scss';

type Props = {
  teacherId: number;
};

export default function TeacherDetailPageContent({ teacherId }: Props) {
  const { data: teachers = [], isLoading } = useTeachersQuery();
  const { data: courses = [] } = useCoursesQuery();

  const teacher = teachers.find((item) => item.id === teacherId);

  const teacherCourses = useMemo(() => {
    if (!teacher) return [];
    return courses.filter(
      (course) =>
        course.instructorTeacherId === teacher.id || course.instructor.name === teacher.name,
    );
  }, [courses, teacher]);

  const otherTeachers = useMemo(() => {
    return teachers.filter((item) => item.id !== teacherId).slice(0, 3);
  }, [teachers, teacherId]);

  if (isLoading) {
    return (
      <>
        <Header />
        <main className={styles.page}>
          <div className="container">
            <p className={styles.loading}>Загрузка профиля преподавателя...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!teacher) {
    notFound();
  }

  const profile = getTeacherProfile(teacher);
  const studentsTotal = teacherCourses.reduce((sum, course) => sum + course.studentsCount, 0);

  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className="container">
            <Link href="/teachers" className={styles.backLink}>
              ← Все преподаватели
            </Link>
            <div className={styles.heroGrid}>
              <div className={styles.heroContent}>
                <span className={styles.badge}>Преподаватель VeraVla</span>
                <h1 className={styles.name}>{teacher.name}</h1>
                <p className={styles.role}>{teacher.role}</p>
                <div className={styles.stats}>
                  <div className={styles.stat}>
                    <span className={styles.statValue}>{teacherCourses.length}</span>
                    <span className={styles.statLabel}>
                      {teacherCourses.length === 1 ? 'курс' : 'курсов'}
                    </span>
                  </div>
                  <div className={styles.stat}>
                    <span className={styles.statValue}>
                      {studentsTotal > 0 ? formatStudentsCount(studentsTotal) : '—'}
                    </span>
                    <span className={styles.statLabel}>студентов</span>
                  </div>
                </div>
              </div>
              <div className={styles.photoWrap}>
                <div className={styles.photoRing}>
                  <InstructorAvatar instructor={teacher} size="lg" className={styles.photo} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.about}>
          <div className="container">
            <div className={styles.aboutGrid}>
              <div className={styles.aboutMain}>
                <h2 className={styles.sectionTitle}>О преподавателе</h2>
                {profile.bio.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)} className={styles.paragraph}>
                    {paragraph}
                  </p>
                ))}
                <blockquote className={styles.quote}>{profile.quote}</blockquote>
              </div>
              <aside className={styles.aboutAside}>
                <h3 className={styles.asideTitle}>Экспертиза</h3>
                <ul className={styles.tags}>
                  {profile.expertise.map((tag) => (
                    <li key={tag} className={styles.tag}>
                      {tag}
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </section>

        <section className={styles.courses}>
          <div className="container">
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Курсы преподавателя</h2>
              <p className={styles.sectionDesc}>
                {teacherCourses.length > 0
                  ? 'Программы, которые ведёт этот эксперт на платформе VeraVla edu+.'
                  : 'Курсы скоро появятся в каталоге.'}
              </p>
            </div>

            {teacherCourses.length === 0 ? (
              <div className={styles.emptyCourses}>
                <p>Пока нет опубликованных курсов. Загляните в общий каталог.</p>
                <Link href="/courses" className={styles.btnOutline}>
                  Смотреть все курсы
                </Link>
              </div>
            ) : (
              <div className={styles.courseGrid}>
                {teacherCourses.map((course) => (
                  <Link
                    key={course.id}
                    href={`/checkout/${course.id}`}
                    className={styles.courseCard}
                  >
                    <div className={styles.courseCover}>
                      {course.imageUrl ? (
                        <img
                          src={getImageUrl(course.imageUrl) ?? ''}
                          alt={course.title}
                          className={styles.courseImage}
                        />
                      ) : (
                        <div
                          className={`${styles.coursePlaceholder} ${styles[`coursePlaceholder${course.bg}`]}`}
                        />
                      )}
                      <span className={styles.courseBadge}>{course.badge}</span>
                    </div>
                    <div className={styles.courseBody}>
                      <span className={styles.courseCategory}>{course.category}</span>
                      <h3 className={styles.courseTitle}>{course.title}</h3>
                      <div className={styles.courseMeta}>
                        <span>{course.hours}</span>
                        <span>·</span>
                        <span>{formatStudentsCount(course.studentsCount)} студентов</span>
                        <span>·</span>
                        <span>{course.price}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {otherTeachers.length > 0 ? (
          <section className={styles.others}>
            <div className="container">
              <h2 className={styles.sectionTitle}>Другие преподаватели</h2>
              <div className={styles.othersGrid}>
                {otherTeachers.map((item) => (
                  <Link key={item.id} href={`/teachers/${item.id}`} className={styles.otherCard}>
                    <InstructorAvatar instructor={item} size="md" />
                    <div>
                      <span className={styles.otherName}>{item.name}</span>
                      <span className={styles.otherRole}>{item.role}</span>
                    </div>
                    <span className={styles.otherAction}>→</span>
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
                <h2 className={styles.ctaTitle}>Начните обучение с {teacher.name.split(' ')[0]}</h2>
                <p className={styles.ctaText}>
                  Выберите курс, запишитесь на программу и получите обратную связь от преподавателя
                  в личном кабинете.
                </p>
              </div>
              <Link href="/courses" className={styles.btnPrimary}>
                Перейти к курсам
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
