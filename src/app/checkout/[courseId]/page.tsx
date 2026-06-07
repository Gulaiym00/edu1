'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import InstructorAvatar from '@/components/InstructorAvatar';
import { formatStudentsCount, getImageUrl } from '@/lib/api';
import { getAccountPath } from '@/lib/auth';
import { useCoursesQuery } from '@/hooks/useCourses';
import { useEnrollCourseMutation } from '@/hooks/useProfile';
import { usePlatformStore } from '@/store/usePlatformStore';
import styles from './CheckoutPage.module.scss';

function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = Number(params?.courseId ?? '');
  const { data: courses = [], isLoading } = useCoursesQuery();
  const { isLoggedIn, isAdmin, currentUserEmail, enrolledCourseIds } = usePlatformStore();
  const enrollMutation = useEnrollCourseMutation();
  const [error, setError] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const course = courses.find((item) => item.id === courseId);
  const alreadyEnrolled = enrolledCourseIds.includes(courseId);
  const imageSrc = course ? getImageUrl(course.imageUrl) : null;
  const isFree = course?.free ?? course?.price.toLowerCase() === 'бесплатно';
  const isPaying = enrollMutation.isPending;

  const validateCard = () => {
    if (isFree) return true;

    const digits = cardNumber.replace(/\D/g, '');
    if (!cardName.trim()) {
      setError('Введите имя на карте.');
      return false;
    }
    if (digits.length !== 16) {
      setError('Номер карты должен содержать 16 цифр.');
      return false;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
      setError('Срок действия: формат MM/YY.');
      return false;
    }
    if (cardCvv.replace(/\D/g, '').length < 3) {
      setError('CVV должен содержать 3 цифры.');
      return false;
    }
    return true;
  };

  const accountPath = getAccountPath(isAdmin, currentUserEmail);

  const handlePay = async () => {
    if (!isLoggedIn) {
      setError('Войдите в аккаунт через кнопку «Войти» в шапке сайта.');
      return;
    }

    if (alreadyEnrolled) {
      router.push(accountPath);
      return;
    }

    if (!validateCard()) {
      return;
    }

    setError('');

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      await enrollMutation.mutateAsync(courseId);
      router.push(accountPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось оформить оплату');
    }
  };

  if (isLoading && !course) {
    return (
      <>
        <Header />
        <main className={styles.page}>
          <div className="container">
            <p>Загрузка...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!course) {
    return (
      <>
        <Header />
        <main className={styles.page}>
          <div className="container">
            <div className={styles.card}>
              <h1 className={styles.title}>Курс не найден</h1>
              <button className={styles.btnSecondary} onClick={() => router.push('/courses')}>
                Вернуться в каталог
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (alreadyEnrolled) {
    return (
      <>
        <Header />
        <main className={styles.page}>
          <div className="container">
            <div className={styles.card}>
              <div className={styles.success}>
                <h2>Вы уже записаны на этот курс</h2>
                <p>Курс «{course.title}» уже есть в вашем профиле.</p>
                <div className={styles.actions}>
                  <button className={styles.btnPrimary} onClick={() => router.push(accountPath)}>
                    Открыть профиль
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className="container">
          <div className={styles.card}>
            <div className={styles.eyebrow}>Оформление</div>
            <h1 className={styles.title}>Оплата курса</h1>

            {!isLoggedIn ? (
              <p className={styles.alert}>
                Для оплаты войдите в аккаунт через кнопку «Войти» в шапке.
              </p>
            ) : null}

            <div className={styles.coursePreview}>
              {imageSrc ? (
                <img src={imageSrc} alt={course.title} className={styles.thumb} />
              ) : (
                <div className={styles.thumbPlaceholder} />
              )}
              <div className={styles.courseInfo}>
                <div className={styles.courseTitle}>{course.title}</div>
                <div className={styles.courseMeta}>
                  {course.category} · {course.hours} · {formatStudentsCount(course.studentsCount)}{' '}
                  студентов
                </div>
                <div className={styles.courseMeta}>
                  <InstructorAvatar instructor={course.instructor} size="md" />
                  <span>Преподаватель: {course.instructor.name}</span>
                </div>
                <div className={styles.coursePrice}>{course.price}</div>
              </div>
            </div>

            <div className={styles.summary}>
              <div className={styles.summaryRow}>
                <span>Курс</span>
                <span>{course.price}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Скидка</span>
                <span>0 ₽</span>
              </div>
              <div className={styles.summaryTotal}>
                <span>К оплате</span>
                <span>{isFree ? 'Бесплатно' : course.price}</span>
              </div>
            </div>

            {!isFree ? (
              <div className={styles.paymentForm}>
                <h2 className={styles.paymentTitle}>Данные карты</h2>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="card-name">
                    Имя на карте
                  </label>
                  <input
                    id="card-name"
                    className={styles.input}
                    placeholder="IVAN IVANOV"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="card-number">
                    Номер карты
                  </label>
                  <input
                    id="card-number"
                    className={styles.input}
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    inputMode="numeric"
                  />
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel} htmlFor="card-expiry">
                      Срок (MM/YY)
                    </label>
                    <input
                      id="card-expiry"
                      className={styles.input}
                      placeholder="12/28"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      inputMode="numeric"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel} htmlFor="card-cvv">
                      CVV
                    </label>
                    <input
                      id="card-cvv"
                      className={styles.input}
                      placeholder="123"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                      inputMode="numeric"
                      type="password"
                    />
                  </div>
                </div>
              </div>
            ) : null}

            <p className={styles.payHint}>
              После успешной оплаты курс автоматически появится в профиле в разделе «Мои курсы».
            </p>

            {error ? <p className={styles.error}>{error}</p> : null}

            <div className={styles.actions}>
              <button className={styles.btnPrimary} onClick={handlePay} disabled={isPaying}>
                {isPaying
                  ? 'Обработка оплаты...'
                  : isFree
                    ? 'Записаться бесплатно'
                    : 'Оплатить'}
              </button>
              <button className={styles.btnSecondary} onClick={() => router.push('/courses')}>
                Назад
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
