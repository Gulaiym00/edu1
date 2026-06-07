"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./Courses.module.scss";
import { formatStudentsCount, getImageUrl } from "@/lib/api";
import { openAuthModal } from "@/lib/openAuthModal";
import InstructorAvatar from "@/components/InstructorAvatar";
import { getAccountPath } from "@/lib/auth";
import { useCoursesQuery } from "@/hooks/useCourses";
import { useToggleWishlistMutation } from "@/hooks/useProfile";
import { usePlatformStore } from "@/store/usePlatformStore";
import { TABS } from "@/data/courses";

type CoursesProps = {
  variant?: "home" | "page";
  limit?: number;
};

export default function Courses({ variant = "home", limit }: CoursesProps) {
  const [activeTab, setActiveTab] = useState("Все");
  const [wishlistHint, setWishlistHint] = useState("");
  const router = useRouter();
  const { data: courses = [], isLoading, error, refetch, isFetching } = useCoursesQuery();
  const toggleWishlistMutation = useToggleWishlistMutation();
  const {
    isLoggedIn,
    isAdmin,
    currentUserEmail,
    wishlistCourseIds,
    enrolledCourseIds,
  } = usePlatformStore();

  const filteredCourses = courses.filter(
    (course) => activeTab === "Все" || course.category === activeTab,
  );
  const visibleCourses = limit ? filteredCourses.slice(0, limit) : filteredCourses;
  const isPage = variant === "page";

  const showWishlistHint = () => {
    setWishlistHint("Войдите в аккаунт, чтобы добавлять курсы в избранное.");
    openAuthModal();
    window.setTimeout(() => setWishlistHint(""), 4000);
  };

  return (
    <section
      className={`${styles.courses} ${isPage ? styles.coursesPage : ""}`}
      id="courses-section"
    >
      <div className="container">
        <div className={styles.sectionHead}>
          <div>
            <div className={styles.eyebrow}>Каталог</div>
            <h2 className={styles.sectionTitle}>
              Курсы, которые <em>меняют</em> карьеры
            </h2>
          </div>
          {!isPage ? (
            <button className={styles.viewAll} onClick={() => router.push("/courses")}>
              Все курсы
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          ) : null}
        </div>

        <div className={styles.tabs}>
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`${styles.tab} ${activeTab === tab ? styles.active : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {wishlistHint ? <p className={styles.statusHint}>{wishlistHint}</p> : null}

        {isLoading ? (
          <div className={styles.grid}>
            {Array.from({ length: isPage ? 6 : 3 }).map((_, index) => (
              <div key={index} className={styles.skeletonCard}>
                <div className={styles.skeletonImage} />
                <div className={styles.skeletonBody}>
                  <div className={styles.skeletonLine} />
                  <div className={`${styles.skeletonLine} ${styles.skeletonLineShort}`} />
                  <div className={`${styles.skeletonLine} ${styles.skeletonLineMedium}`} />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {!isLoading && error ? (
          <div className={styles.statePanel}>
            <p className={styles.stateTitle}>Не удалось загрузить курсы</p>
            <p className={styles.stateText}>
              {error instanceof Error ? error.message : "Проверьте подключение и попробуйте снова."}
            </p>
            <button type="button" className={styles.stateBtn} onClick={() => refetch()}>
              {isFetching ? "Загрузка..." : "Повторить"}
            </button>
          </div>
        ) : null}

        {!isLoading && !error && visibleCourses.length === 0 ? (
          <div className={styles.statePanel}>
            <p className={styles.stateTitle}>Курсы не найдены</p>
            <p className={styles.stateText}>
              В категории «{activeTab}» пока нет программ. Выберите другую или посмотрите все
              курсы.
            </p>
            <button type="button" className={styles.stateBtn} onClick={() => setActiveTab("Все")}>
              Показать все
            </button>
          </div>
        ) : null}

        {!isLoading && !error && visibleCourses.length > 0 ? (
          <div className={styles.grid}>
            {visibleCourses.map((course) => {
              const inWishlist = wishlistCourseIds.includes(course.id);
              const enrolled = enrolledCourseIds.includes(course.id);
              const imageSrc = getImageUrl(course.imageUrl);

              return (
                <article key={course.id} className={styles.card}>
                  <div className={styles.card__img}>
                    {imageSrc ? (
                      <img src={imageSrc} alt={course.title} className={styles.card__image} />
                    ) : (
                      <div
                        className={`${styles.imgPlaceholder} ${styles[`imgPlaceholder${course.bg}`]}`}
                      />
                    )}
                    <div className={styles["card__img-overlay"]} />
                    <span className={styles.card__badge}>{course.badge}</span>
                    <button
                      type="button"
                      className={styles.card__wishlist}
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        if (!isLoggedIn) {
                          showWishlistHint();
                          return;
                        }
                        toggleWishlistMutation.mutate(course.id);
                      }}
                      aria-label={inWishlist ? "Убрать из избранного" : "Добавить в избранное"}
                    >
                      {inWishlist ? "❤️" : "🤍"}
                    </button>
                  </div>

                  <div className={styles.card__body}>
                    <div className={styles.card__category}>{course.category}</div>
                    <div className={styles.card__title}>{course.title}</div>

                    <div className={styles.card__meta}>
                      <span className={styles.card__metaItem}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <circle
                            cx="7"
                            cy="7"
                            r="5.5"
                            stroke="currentColor"
                            strokeWidth="1.2"
                          />
                          <path
                            d="M7 4.5V7l2 1.5"
                            stroke="currentColor"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                          />
                        </svg>
                        {course.hours}
                      </span>
                      <span className={styles.card__metaItem}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path
                            d="M7 1a3 3 0 100 6 3 3 0 000-6zM2 13a5 5 0 0110 0"
                            stroke="currentColor"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                          />
                        </svg>
                        {formatStudentsCount(course.studentsCount)}
                      </span>
                      <span className={styles.card__rating}>
                        <span className={styles.card__rating__star}>★</span>
                        {course.rating}
                      </span>
                    </div>

                    <div className={styles.card__footer}>
                      <div className={styles.card__instructor}>
                        <InstructorAvatar instructor={course.instructor} />
                        <span className={styles.card__instructorName}>
                          {course.instructor.name}
                        </span>
                      </div>
                      <span
                        className={`${styles.card__price} ${course.free ? styles["card__price--free"] : ""}`}
                      >
                        {course.price}
                      </span>
                    </div>

                    <div className={styles.card__actions}>
                      <button
                        type="button"
                        className={`${styles.card__enrollBtn} ${enrolled ? styles.card__enrollBtnActive : ""}`}
                        onClick={() => {
                          if (enrolled) {
                            router.push(getAccountPath(isAdmin, currentUserEmail));
                            return;
                          }
                          router.push(`/checkout/${course.id}`);
                        }}
                      >
                        {enrolled ? "Вы записаны" : "Записаться на курс"}
                      </button>
                      {!isLoggedIn && !enrolled ? (
                        <span className={styles.card__loginHint}>
                          Для записи понадобится{' '}
                          <button
                            type="button"
                            className={styles.card__loginLink}
                            onClick={() => openAuthModal()}
                          >
                            вход в аккаунт
                          </button>
                        </span>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
