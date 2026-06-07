'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getImageUrl, type ApiCourse, type CourseReview } from '@/lib/api';
import InstructorAvatar from '@/components/InstructorAvatar';
import { openAuthModal } from '@/lib/openAuthModal';
import { isAdminUser } from '@/lib/auth';
import { useCoursesQuery } from '@/hooks/useCourses';
import {
  useSyncProfileQuery,
  useToggleWishlistMutation,
  useUnenrollCourseMutation,
  useUpdateProfileMutation,
} from '@/hooks/useProfile';
import {
  useCourseChatQuery,
  useSendChatMutation,
  useSubmitReviewMutation,
  useUpdateProgressMutation,
} from '@/hooks/useStudentFeatures';
import { usePlatformStore } from '@/store/usePlatformStore';
import styles from './ProfilePageContent.module.scss';

function getInitials(name?: string | null, email?: string | null) {
  const safeName = name?.trim() ?? '';
  const safeEmail = email?.trim() ?? '';

  if (safeName) {
    return safeName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'U';
  }

  return safeEmail.slice(0, 2).toUpperCase() || 'U';
}

function formatChatTime(value: string) {
  return new Date(value).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function ReviewForm({
  course,
  existingReview,
  onSubmit,
  isPending,
}: {
  course: ApiCourse;
  existingReview?: CourseReview;
  onSubmit: (rating: number, text: string) => Promise<void>;
  isPending: boolean;
}) {
  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [text, setText] = useState(existingReview?.text ?? '');
  const [error, setError] = useState('');

  useEffect(() => {
    setRating(existingReview?.rating ?? 5);
    setText(existingReview?.text ?? '');
  }, [existingReview]);

  const handleSubmit = async () => {
    setError('');
    try {
      await onSubmit(rating, text.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось отправить отзыв');
    }
  };

  return (
    <div className={styles.reviewCard}>
      <div className={styles.reviewTitle}>{course.title}</div>
      <div className={styles.starRow}>
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            className={`${styles.starBtn} ${value <= rating ? styles.starBtnActive : ''}`}
            onClick={() => setRating(value)}
            aria-label={`Оценка ${value}`}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        className={styles.reviewTextarea}
        placeholder="Напишите отзыв о курсе (минимум 10 символов)"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {error ? <p className={styles.error}>{error}</p> : null}
      <button className={styles.smallBtn} onClick={handleSubmit} disabled={isPending}>
        {isPending ? 'Отправка...' : existingReview ? 'Обновить отзыв' : 'Оставить отзыв'}
      </button>
    </div>
  );
}

export default function ProfilePageContent() {
  const router = useRouter();
  const { isLoggedIn, isAdmin, currentUserEmail, displayName, phone, enrolledCourseIds, wishlistCourseIds, logout } =
    usePlatformStore();
  const { data: courses = [] } = useCoursesQuery();
  const profileQuery = useSyncProfileQuery();
  const updateProfileMutation = useUpdateProfileMutation();
  const toggleWishlistMutation = useToggleWishlistMutation();
  const unenrollMutation = useUnenrollCourseMutation();
  const progressMutation = useUpdateProgressMutation();
  const reviewMutation = useSubmitReviewMutation();

  const [name, setName] = useState('');
  const [phoneValue, setPhoneValue] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [chatCourseId, setChatCourseId] = useState<number | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatError, setChatError] = useState('');

  const profile = profileQuery.data ?? null;
  const chatQuery = useCourseChatQuery(chatCourseId, !!chatCourseId);
  const sendChatMutation = useSendChatMutation(chatCourseId);

  useEffect(() => {
    if (isLoggedIn && isAdminUser(isAdmin, currentUserEmail)) {
      router.replace('/admin');
    }
  }, [isLoggedIn, isAdmin, currentUserEmail, router]);

  useEffect(() => {
    if (profile) {
      setName(profile.displayName ?? '');
      setPhoneValue(profile.phone ?? '');
    }
  }, [profile]);

  useEffect(() => {
    setName(displayName ?? '');
    setPhoneValue(phone ?? '');
  }, [displayName, phone]);

  const enrolledCourses = courses.filter((course) => enrolledCourseIds.includes(course.id));
  const wishlistCourses = courses.filter((course) => wishlistCourseIds.includes(course.id));
  const progressMap = useMemo(() => {
    const map = new Map<number, number>();
    profile?.progress?.forEach((item) => map.set(item.courseId, item.progressPercent));
    return map;
  }, [profile?.progress]);

  const reviewsMap = useMemo(() => {
    const map = new Map<number, CourseReview>();
    profile?.reviews?.forEach((review) => map.set(review.courseId, review));
    return map;
  }, [profile?.reviews]);

  useEffect(() => {
    if (enrolledCourses.length > 0 && !chatCourseId) {
      setChatCourseId(enrolledCourses[0].id);
    }
    if (enrolledCourses.length === 0) {
      setChatCourseId(null);
    }
  }, [enrolledCourses, chatCourseId]);

  const activeChatCourse = enrolledCourses.find((course) => course.id === chatCourseId) ?? null;
  const averageProgress =
    enrolledCourses.length > 0
      ? Math.round(
          enrolledCourses.reduce((sum, course) => sum + (progressMap.get(course.id) ?? 0), 0) /
            enrolledCourses.length,
        )
      : 0;

  const handleSave = async () => {
    if (!currentUserEmail) return;

    setError('');
    setMessage('');

    try {
      await updateProfileMutation.mutateAsync({
        displayName: (name ?? '').trim(),
        phone: (phoneValue ?? '').trim(),
        currentPassword: newPassword ? currentPassword : undefined,
        newPassword: newPassword || undefined,
      });
      setCurrentPassword('');
      setNewPassword('');
      setMessage('Профиль успешно сохранён');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить профиль');
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim()) {
      setChatError('Введите сообщение');
      return;
    }

    setChatError('');
    try {
      await sendChatMutation.mutateAsync(chatInput.trim());
      setChatInput('');
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Не удалось отправить сообщение');
    }
  };

  if (!isLoggedIn) {
    return (
      <section className={styles.page}>
        <div className="container">
          <div className={`${styles.card} ${styles.authCard}`}>
            <div className={styles.eyebrow}>Личный кабинет</div>
            <h1 className={styles.title}>Профиль</h1>
            <p className={styles.authText}>
              Войдите в аккаунт, чтобы видеть свои курсы, прогресс, избранное и чат с
              преподавателями.
            </p>
            <button type="button" className={styles.authBtn} onClick={() => openAuthModal()}>
              Войти или зарегистрироваться
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (isAdminUser(isAdmin, currentUserEmail)) {
    return (
      <section className={styles.page}>
        <div className="container">
          <div className={styles.card}>
            <p className={styles.alert}>Перенаправление в админ-панель...</p>
          </div>
        </div>
      </section>
    );
  }

  if (profileQuery.isError && !profile) {
    const errorMessage =
      profileQuery.error instanceof Error
        ? profileQuery.error.message
        : 'Не удалось загрузить профиль.';

    return (
      <section className={styles.page}>
        <div className="container">
          <div className={styles.card}>
            <h1 className={styles.title}>Профиль</h1>
            <p className={styles.alert}>{errorMessage}</p>
            <div className={styles.errorActions}>
              <button
                type="button"
                className={styles.authBtn}
                onClick={() => profileQuery.refetch()}
              >
                Повторить
              </button>
              <button
                type="button"
                className={styles.authBtnSecondary}
                onClick={() => {
                  logout();
                  openAuthModal();
                }}
              >
                Выйти и войти снова
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (profileQuery.isLoading && !profile) {
    return (
      <section className={styles.page}>
        <div className="container">
          <div className={styles.card}>
            <p className={styles.alert}>Загрузка профиля...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.page}>
      <div className="container">
        <div className={styles.card}>
          <div className={styles.eyebrow}>Личный кабинет</div>
          <h1 className={styles.title}>Профиль студента</h1>

          <div className={styles.layout}>
            <div className={styles.leftColumn}>
              <div className={styles.stats}>
                <div className={styles.statItem}>
                  <span className={styles.statValue}>{enrolledCourses.length}</span>
                  <span className={styles.statLabel}>Мои курсы</span>
                </div>
                <div className={styles.statItem}>
                  <span className={styles.statValue}>{wishlistCourses.length}</span>
                  <span className={styles.statLabel}>Избранное</span>
                </div>
                <div className={styles.statItem}>
                  <span className={styles.statValue}>{averageProgress}%</span>
                  <span className={styles.statLabel}>Средний прогресс</span>
                </div>
              </div>

              <section className={styles.panel}>
                <h2 className={styles.sectionTitle}>Процесс учёбы</h2>
                {enrolledCourses.length === 0 ? (
                  <p className={styles.empty}>Запишитесь на курс, чтобы видеть прогресс.</p>
                ) : (
                  <ul className={styles.progressList}>
                    {enrolledCourses.map((course) => {
                      const progress = progressMap.get(course.id) ?? 0;
                      return (
                        <li key={course.id} className={styles.progressItem}>
                          <div className={styles.progressHead}>
                            <span>{course.title}</span>
                            <strong>{progress}%</strong>
                          </div>
                          <div className={styles.progressBar}>
                            <span style={{ width: `${progress}%` }} />
                          </div>
                          <button
                            className={styles.smallBtn}
                            disabled={progress >= 100 || progressMutation.isPending}
                            onClick={() =>
                              progressMutation.mutate({ courseId: course.id, increment: 10 })
                            }
                          >
                            {progress >= 100 ? 'Завершено' : 'Продолжить +10%'}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              <section className={styles.panel}>
                <h2 className={styles.sectionTitle}>Мои курсы</h2>
                {enrolledCourses.length === 0 ? (
                  <p className={styles.empty}>Нет записей. Запишитесь на курс в каталоге.</p>
                ) : (
                  <ul className={styles.list}>
                    {enrolledCourses.map((course) => (
                      <li key={course.id} className={styles.listItem}>
                        {course.imageUrl ? (
                          <img
                            src={getImageUrl(course.imageUrl) ?? ''}
                            alt=""
                            className={styles.listThumb}
                          />
                        ) : null}
                        <span className={styles.listTitle}>{course.title}</span>
                        <button
                          className={styles.smallBtn}
                          onClick={() => unenrollMutation.mutate(course.id)}
                        >
                          Удалить
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className={styles.panel}>
                <h2 className={styles.sectionTitle}>Избранное</h2>
                {wishlistCourses.length === 0 ? (
                  <p className={styles.empty}>Избранное пусто. Добавляйте курсы через сердечко.</p>
                ) : (
                  <ul className={styles.list}>
                    {wishlistCourses.map((course) => (
                      <li key={course.id} className={styles.listItem}>
                        {course.imageUrl ? (
                          <img
                            src={getImageUrl(course.imageUrl) ?? ''}
                            alt=""
                            className={styles.listThumb}
                          />
                        ) : null}
                        <span className={styles.listTitle}>{course.title}</span>
                        <button
                          className={styles.smallBtn}
                          onClick={() => toggleWishlistMutation.mutate(course.id)}
                        >
                          Убрать
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className={styles.panel}>
                <h2 className={styles.sectionTitle}>Отзывы о курсах</h2>
                <p className={styles.hint}>
                  Отзыв можно оставить по каждому курсу, на который вы записаны: выберите оценку
                  1–5 и напишите текст.
                </p>
                {enrolledCourses.length === 0 ? (
                  <p className={styles.empty}>Сначала запишитесь на курс.</p>
                ) : (
                  <div className={styles.reviewList}>
                    {enrolledCourses.map((course) => (
                      <ReviewForm
                        key={course.id}
                        course={course}
                        existingReview={reviewsMap.get(course.id)}
                        isPending={reviewMutation.isPending}
                        onSubmit={async (rating, text) => {
                          await reviewMutation.mutateAsync({ courseId: course.id, rating, text });
                        }}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>

            <aside className={styles.rightColumn}>
              <div className={styles.profileCard}>
                <div className={styles.head}>
                  <div className={styles.avatar}>
                    {getInitials(name || displayName, currentUserEmail ?? '')}
                  </div>
                  <div className={styles.headInfo}>
                    <div className={styles.name}>{name || displayName || 'Студент'}</div>
                    <div className={styles.email}>{currentUserEmail}</div>
                    <span className={styles.roleBadge}>Студент</span>
                  </div>
                </div>

                <h2 className={styles.sectionTitle}>Данные студента</h2>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel} htmlFor="profile-email">
                      Email
                    </label>
                    <input id="profile-email" className={styles.input} value={currentUserEmail ?? ''} disabled />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel} htmlFor="profile-name">
                      Имя
                    </label>
                    <input
                      id="profile-name"
                      className={styles.input}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ваше имя"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel} htmlFor="profile-phone">
                      Телефон
                    </label>
                    <input
                      id="profile-phone"
                      className={styles.input}
                      value={phoneValue}
                      onChange={(e) => setPhoneValue(e.target.value)}
                      placeholder="+7 999 000 00 00"
                    />
                  </div>
                </div>

                <h2 className={styles.sectionTitle}>Смена пароля</h2>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel} htmlFor="current-password">
                      Текущий пароль
                    </label>
                    <input
                      id="current-password"
                      type="password"
                      className={styles.input}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel} htmlFor="new-password">
                      Новый пароль
                    </label>
                    <input
                      id="new-password"
                      type="password"
                      className={styles.input}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Минимум 6 символов"
                    />
                  </div>
                </div>

                {message ? <p className={styles.success}>{message}</p> : null}
                {error ? <p className={styles.error}>{error}</p> : null}

                <div className={styles.actions}>
                  <button
                    className={styles.btnPrimary}
                    onClick={handleSave}
                    disabled={updateProfileMutation.isPending}
                  >
                    {updateProfileMutation.isPending ? 'Сохранение...' : 'Сохранить профиль'}
                  </button>
                  <button className={styles.btnOutline} onClick={() => router.push('/courses')}>
                    К каталогу
                  </button>
                </div>
              </div>

              <div className={styles.chatCard}>
                <h2 className={styles.sectionTitle}>Групповой чат с преподавателем</h2>
                {enrolledCourses.length === 0 ? (
                  <p className={styles.empty}>Чат откроется после записи на курс.</p>
                ) : (
                  <>
                    <div className={styles.chatTabs}>
                      {enrolledCourses.map((course) => (
                        <button
                          key={course.id}
                          type="button"
                          className={`${styles.chatTab} ${
                            chatCourseId === course.id ? styles.chatTabActive : ''
                          }`}
                          onClick={() => setChatCourseId(course.id)}
                        >
                          <InstructorAvatar instructor={course.instructor} size="sm" />
                          {course.instructor.name}
                        </button>
                      ))}
                    </div>
                    {activeChatCourse ? (
                      <div className={styles.chatSubtitle}>
                        <InstructorAvatar instructor={activeChatCourse.instructor} size="md" />
                        <p>
                          Группа курса «{activeChatCourse.title}» · преподаватель{' '}
                          {activeChatCourse.instructor.name}
                        </p>
                      </div>
                    ) : null}
                    <div className={styles.chatMessages}>
                      {chatQuery.isLoading ? (
                        <p className={styles.empty}>Загрузка чата...</p>
                      ) : (chatQuery.data ?? []).length === 0 ? (
                        <p className={styles.empty}>Пока нет сообщений. Напишите первым.</p>
                      ) : (
                        (chatQuery.data ?? []).map((item) => (
                          <div
                            key={item.id}
                            className={`${styles.chatMessage} ${
                              item.sender === 'teacher' ? styles.chatMessageTeacher : styles.chatMessageStudent
                            }`}
                          >
                            {item.sender === 'teacher' && activeChatCourse ? (
                              <InstructorAvatar instructor={activeChatCourse.instructor} size="sm" />
                            ) : (
                              <div className={styles.chatStudentAvatar}>
                                {(name || displayName || 'С').slice(0, 1).toUpperCase()}
                              </div>
                            )}
                            <div className={styles.chatMessageBody}>
                              <div className={styles.chatMessageMeta}>
                                <strong>{item.authorName}</strong>
                                <span>{formatChatTime(item.createdAt)}</span>
                              </div>
                              <p>{item.text}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    <div className={styles.chatComposer}>
                      <input
                        className={styles.input}
                        placeholder="Сообщение в группу..."
                        value={chatInput}
                        onChange={(event) => setChatInput(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault();
                            handleSendChat();
                          }
                        }}
                      />
                      <button
                        className={styles.btnPrimary}
                        onClick={handleSendChat}
                        disabled={sendChatMutation.isPending}
                      >
                        Отправить
                      </button>
                    </div>
                    {chatError ? <p className={styles.error}>{chatError}</p> : null}
                  </>
                )}
              </div>
            </aside>
          </div>

          <div className={styles.logoutRow}>
            <button
              type="button"
              className={styles.btnLogout}
              onClick={() => {
                logout();
                router.push('/');
              }}
            >
              Выйти из аккаунта
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
