"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { Footer } from "@/components/Footer";
import InstructorAvatar from "@/components/InstructorAvatar";
import { ADMIN_EMAIL, getImageUrl } from "@/lib/api";
import { isAdminUser } from "@/lib/auth";
import {
  useCoursesQuery,
  useCreateCourseMutation,
  useDeleteCourseMutation,
} from "@/hooks/useCourses";
import { useSyncProfileQuery } from "@/hooks/useProfile";
import {
  useCreateTeacherMutation,
  useDeleteTeacherMutation,
  useTeachersQuery,
} from "@/hooks/useTeachers";
import { useDeleteUserMutation, useUsersQuery } from "@/hooks/useUsers";
import { usePlatformStore } from "@/store/usePlatformStore";
import styles from "./AdminPage.module.scss";

export default function AdminPage() {
  const router = useRouter();
  const { isLoggedIn, isAdmin, currentUserEmail, logout } = usePlatformStore();
  const profileQuery = useSyncProfileQuery();
  const { data: courses = [] } = useCoursesQuery();
  const teachersQuery = useTeachersQuery();
  const { data: teachers = [] } = teachersQuery;
  const { data: users = [] } = useUsersQuery(isLoggedIn && isAdmin);
  const createCourseMutation = useCreateCourseMutation();
  const deleteCourseMutation = useDeleteCourseMutation();
  const createTeacherMutation = useCreateTeacherMutation();
  const deleteTeacherMutation = useDeleteTeacherMutation();
  const deleteUserMutation = useDeleteUserMutation();

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Разработка");
  const [newPrice, setNewPrice] = useState("4 900 ₽");
  const [newTeacherId, setNewTeacherId] = useState("");
  const [newHours, setNewHours] = useState("24 ч");
  const [newImage, setNewImage] = useState<File | null>(null);
  const [teacherName, setTeacherName] = useState("");
  const [teacherRole, setTeacherRole] = useState("");
  const [teacherPhoto, setTeacherPhoto] = useState<File | null>(null);
  const [teacherFormError, setTeacherFormError] = useState("");
  const [teacherFormSuccess, setTeacherFormSuccess] = useState("");
  const [teacherPhotoInputKey, setTeacherPhotoInputKey] = useState(0);
  const [teacherPhotoPreview, setTeacherPhotoPreview] = useState<string | null>(
    null,
  );
  const [courseImagePreview, setCourseImagePreview] = useState<string | null>(
    null,
  );
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [courseImageInputKey, setCourseImageInputKey] = useState(0);

  const profileRole = profileQuery.data?.role;
  const hasAdminAccess =
    isAdminUser(isAdmin, currentUserEmail) || profileRole === "admin";

  const isCheckingAccess =
    isLoggedIn && profileQuery.isLoading && !profileQuery.data;

  const selectedTeacher = teachers.find(
    (teacher) => String(teacher.id) === newTeacherId,
  );

  useEffect(() => {
    return () => {
      if (teacherPhotoPreview) URL.revokeObjectURL(teacherPhotoPreview);
      if (courseImagePreview) URL.revokeObjectURL(courseImagePreview);
    };
  }, [teacherPhotoPreview, courseImagePreview]);

  const handleAddCourse = async () => {
    if (!newTitle.trim()) {
      setFormError("Укажите название курса.");
      return;
    }
    if (!newTeacherId) {
      setFormError(
        teachers.length === 0
          ? "Сначала добавьте преподавателя в разделе «Преподаватели» выше."
          : "Выберите преподавателя из списка.",
      );
      return;
    }
    if (!newImage) {
      setFormError("Загрузите обложку курса (поле «Изображение курса»).");
      return;
    }

    setFormError("");
    setFormSuccess("");

    const formData = new FormData();
    formData.append("title", newTitle.trim());
    formData.append("category", newCategory);
    formData.append("price", newPrice.trim() || "Бесплатно");
    formData.append("teacherId", newTeacherId);
    formData.append("hours", newHours.trim() || "24 ч");
    formData.append("image", newImage);

    try {
      const course = await createCourseMutation.mutateAsync(formData);
      setNewTitle("");
      setNewImage(null);
      setCourseImageInputKey((key) => key + 1);
      if (courseImagePreview) URL.revokeObjectURL(courseImagePreview);
      setCourseImagePreview(null);
      setFormSuccess(
        `Курс «${course.title}» добавлен. Он появился в списке ниже.`,
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Не удалось добавить курс",
      );
    }
  };

  const handleAddTeacher = async () => {
    if (!teacherName.trim()) {
      setTeacherFormError("Укажите имя преподавателя.");
      return;
    }

    setTeacherFormError("");
    setTeacherFormSuccess("");

    const formData = new FormData();
    formData.append("name", teacherName.trim());
    formData.append("role", teacherRole.trim() || "Преподаватель");
    if (teacherPhoto) {
      formData.append("photo", teacherPhoto);
    }

    try {
      const teacher = await createTeacherMutation.mutateAsync(formData);
      setTeacherName("");
      setTeacherRole("");
      setTeacherPhoto(null);
      setTeacherPhotoInputKey((key) => key + 1);
      if (teacherPhotoPreview) URL.revokeObjectURL(teacherPhotoPreview);
      setTeacherPhotoPreview(null);
      setNewTeacherId(String(teacher.id));
      setTeacherFormSuccess(
        `Преподаватель «${teacher.name}» добавлен и выбран для нового курса.`,
      );
    } catch (err) {
      setTeacherFormError(
        err instanceof Error
          ? err.message
          : "Не удалось добавить преподавателя",
      );
    }
  };

  const handleDeleteTeacher = async (teacherId: number) => {
    setDeleteError("");
    try {
      await deleteTeacherMutation.mutateAsync(teacherId);
      if (newTeacherId === String(teacherId)) {
        setNewTeacherId("");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Не удалось удалить преподавателя";
      setDeleteError(message);
      setTeacherFormError(message);
    }
  };

  const handleDeleteUser = async (email: string) => {
    setDeleteError("");
    try {
      await deleteUserMutation.mutateAsync(email);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Не удалось удалить пользователя",
      );
    }
  };

  const handleDeleteCourse = async (courseId: number) => {
    setDeleteError("");
    try {
      await deleteCourseMutation.mutateAsync(courseId);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Не удалось удалить курс",
      );
    }
  };

  return (
    <>
      <Header />
      <main className={styles.page}>
        <section>
          <div className="container">
            <div className={styles.card}>
              <div className={styles.eyebrow}>Панель управления</div>
              <h1 className={styles.title}>Админка</h1>

              {isCheckingAccess ? (
                <p className={styles.alert}>Проверка доступа...</p>
              ) : !isLoggedIn ? (
                <p className={styles.alert}>
                  Нужно войти в аккаунт администратора.
                </p>
              ) : !hasAdminAccess ? (
                <div className={`${styles.alert} ${styles.alertDenied}`}>
                  <p>
                    Доступ запрещён. Эта страница доступна только
                    администратору.
                  </p>
                  <p className={styles.alertHint}>
                    Вы вошли как <strong>{currentUserEmail}</strong>. Выйдите и
                    войдите под администратором: <strong>{ADMIN_EMAIL}</strong>.
                  </p>
                </div>
              ) : (
                <>
                  <p className={styles.subtitle}>
                    Вы вошли как: <strong>{currentUserEmail}</strong>
                  </p>

                  {deleteError ? (
                    <p className={styles.alert}>{deleteError}</p>
                  ) : null}

                  <div className={styles.stats}>
                    <div className={styles.statItem}>
                      <span className={styles.statLabel}>Пользователей</span>
                      <span className={styles.statValue}>{users.length}</span>
                    </div>
                    <div className={styles.statItem}>
                      <span className={styles.statLabel}>Преподавателей</span>
                      <span className={styles.statValue}>
                        {teachers.length}
                      </span>
                    </div>
                    <div className={styles.statItem}>
                      <span className={styles.statLabel}>
                        Курсов в каталоге
                      </span>
                      <span className={styles.statValue}>{courses.length}</span>
                    </div>
                  </div>

                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Пользователи</h2>
                    <div className={styles.panel}>
                      <ul className={styles.userList}>
                        {users.map((user) => (
                          <li key={user.email} className={styles.userItem}>
                            <span className={styles.userEmail}>
                              {user.email}
                            </span>
                            {user.role === "admin" ? (
                              <span className={styles.userRole}>(админ)</span>
                            ) : (
                              <button
                                className={styles.btnDanger}
                                onClick={() => handleDeleteUser(user.email)}
                              >
                                Удалить
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className={styles.section}>
                    <div className={styles.sectionHead}>
                      <h2 className={styles.sectionTitle}>Преподаватели</h2>
                      <p className={styles.sectionDesc}>
                        Сначала добавьте преподавателя — без него нельзя создать
                        курс.
                      </p>
                    </div>

                    <div
                      className={`${styles.formCard} ${styles.formCardTeacher}`}
                    >
                      <div className={styles.formCardHeader}>
                        <span className={styles.formCardIcon}>👩‍🏫</span>
                        <div>
                          <h3 className={styles.formCardTitle}>
                            Новый преподаватель
                          </h3>
                          <p className={styles.formCardDesc}>
                            Имя, специализация и фото отображаются на странице
                            «Преподаватели» и в карточках курсов.
                          </p>
                        </div>
                      </div>

                      <div className={styles.formSplit}>
                        <div className={styles.formFields}>
                          <label className={styles.formField}>
                            <span className={styles.formFieldLabel}>Имя *</span>
                            <input
                              className={styles.input}
                              placeholder="Например: А. Козлова"
                              value={teacherName}
                              onChange={(event) => {
                                setTeacherName(event.target.value);
                                setTeacherFormSuccess("");
                              }}
                            />
                          </label>
                          <label className={styles.formField}>
                            <span className={styles.formFieldLabel}>
                              Специализация / роль
                            </span>
                            <input
                              className={styles.input}
                              placeholder="UX/UI Lead, Senior Frontend..."
                              value={teacherRole}
                              onChange={(event) =>
                                setTeacherRole(event.target.value)
                              }
                            />
                          </label>
                        </div>

                        <div className={styles.uploadSide}>
                          <span className={styles.formFieldLabel}>Фото</span>
                          <label className={styles.uploadZone}>
                            {teacherPhotoPreview ? (
                              <img
                                src={teacherPhotoPreview}
                                alt="Превью"
                                className={styles.uploadPreviewImage}
                              />
                            ) : (
                              <div className={styles.uploadPlaceholder}>
                                <span className={styles.uploadIcon}>📷</span>
                                <span>Загрузить фото</span>
                                <span className={styles.uploadHint}>
                                  PNG, JPG до 5 МБ
                                </span>
                              </div>
                            )}
                            <input
                              key={teacherPhotoInputKey}
                              className={styles.uploadInput}
                              type="file"
                              accept="image/*"
                              onChange={(event) => {
                                const file = event.target.files?.[0] ?? null;
                                setTeacherPhoto(file);
                                setTeacherFormSuccess("");
                                if (teacherPhotoPreview)
                                  URL.revokeObjectURL(teacherPhotoPreview);
                                setTeacherPhotoPreview(
                                  file ? URL.createObjectURL(file) : null,
                                );
                              }}
                            />
                          </label>
                          {teacherPhoto ? (
                            <span className={styles.fileName}>
                              {teacherPhoto.name}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {teacherFormError ? (
                        <p className={styles.formError}>{teacherFormError}</p>
                      ) : null}
                      {teacherFormSuccess ? (
                        <p className={styles.formSuccess}>
                          {teacherFormSuccess}
                        </p>
                      ) : null}

                      <div className={styles.formActions}>
                        <button
                          type="button"
                          className={styles.btnPrimary}
                          onClick={handleAddTeacher}
                          disabled={createTeacherMutation.isPending}
                        >
                          {createTeacherMutation.isPending
                            ? "Добавление..."
                            : "Добавить преподавателя"}
                        </button>
                      </div>
                    </div>

                    <div className={styles.listPanel}>
                      <div className={styles.listPanelHead}>
                        <span className={styles.listPanelTitle}>
                          В системе: {teachers.length}
                        </span>
                      </div>
                      {teachers.length === 0 ? (
                        <p className={styles.emptyList}>
                          Преподавателей пока нет.
                        </p>
                      ) : (
                        <ul className={styles.teacherGrid}>
                          {teachers.map((teacher) => (
                            <li key={teacher.id} className={styles.teacherItem}>
                              <InstructorAvatar
                                instructor={teacher}
                                size="md"
                              />
                              <div className={styles.teacherInfo}>
                                <div className={styles.teacherName}>
                                  {teacher.name}
                                </div>
                                <div className={styles.teacherRole}>
                                  {teacher.role}
                                </div>
                              </div>
                              <button
                                type="button"
                                className={styles.btnDanger}
                                onClick={() => handleDeleteTeacher(teacher.id)}
                              >
                                Удалить
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className={styles.section}>
                    <div className={styles.sectionHead}>
                      <h2 className={styles.sectionTitle}>Добавить курс</h2>
                      <p className={styles.sectionDesc}>
                        Заполните данные и загрузите обложку — курс сразу
                        появится в каталоге.
                      </p>
                    </div>

                    <div
                      className={`${styles.formCard} ${styles.formCardCourse}`}
                    >
                      <div className={styles.formCardHeader}>
                        <span className={styles.formCardIcon}>📚</span>
                        <div>
                          <h3 className={styles.formCardTitle}>Новый курс</h3>
                          <p className={styles.formCardDesc}>
                            Выберите преподавателя из списка выше и прикрепите
                            изображение обложки.
                          </p>
                        </div>
                      </div>

                      {teachersQuery.isError ? (
                        <p className={styles.formError}>
                          Не удалось загрузить преподавателей. Запустите{" "}
                          <code>npm run dev</code> и обновите страницу.
                        </p>
                      ) : null}
                      {!teachersQuery.isLoading && teachers.length === 0 ? (
                        <p className={styles.formHint}>
                          ⚠ Сначала добавьте преподавателя в разделе выше.
                        </p>
                      ) : null}

                      <div className={styles.formSplit}>
                        <div className={styles.formFields}>
                          <label className={styles.formField}>
                            <span className={styles.formFieldLabel}>
                              Название курса *
                            </span>
                            <input
                              className={styles.input}
                              placeholder="React и Next.js: современный фронтенд"
                              value={newTitle}
                              onChange={(event) => {
                                setNewTitle(event.target.value);
                                setFormSuccess("");
                              }}
                            />
                          </label>

                          <div className={styles.formRow}>
                            <label className={styles.formField}>
                              <span className={styles.formFieldLabel}>
                                Категория
                              </span>
                              <select
                                className={styles.select}
                                value={newCategory}
                                onChange={(event) =>
                                  setNewCategory(event.target.value)
                                }
                              >
                                <option>Дизайн</option>
                                <option>Разработка</option>
                                <option>Бизнес</option>
                                <option>Языки</option>
                              </select>
                            </label>
                            <label className={styles.formField}>
                              <span className={styles.formFieldLabel}>
                                Цена
                              </span>
                              <input
                                className={styles.input}
                                placeholder="4 900 ₽"
                                value={newPrice}
                                onChange={(event) =>
                                  setNewPrice(event.target.value)
                                }
                              />
                            </label>
                          </div>

                          <div className={styles.formRow}>
                            <label className={styles.formField}>
                              <span className={styles.formFieldLabel}>
                                Преподаватель *
                              </span>
                              <select
                                className={styles.select}
                                value={newTeacherId}
                                onChange={(event) =>
                                  setNewTeacherId(event.target.value)
                                }
                              >
                                <option value="">Выберите преподавателя</option>
                                {teachers.map((teacher) => (
                                  <option key={teacher.id} value={teacher.id}>
                                    {teacher.name} — {teacher.role}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className={styles.formField}>
                              <span className={styles.formFieldLabel}>
                                Длительность
                              </span>
                              <input
                                className={styles.input}
                                placeholder="24 ч"
                                value={newHours}
                                onChange={(event) =>
                                  setNewHours(event.target.value)
                                }
                              />
                            </label>
                          </div>

                          {selectedTeacher ? (
                            <div className={styles.selectedTeacher}>
                              <InstructorAvatar
                                instructor={selectedTeacher}
                                size="sm"
                              />
                              <span>
                                Ведёт курс:{" "}
                                <strong>{selectedTeacher.name}</strong>
                              </span>
                            </div>
                          ) : null}
                        </div>

                        <div className={styles.uploadSide}>
                          <span className={styles.formFieldLabel}>
                            Обложка курса *
                          </span>
                          <label className={styles.uploadZoneWide}>
                            {courseImagePreview ? (
                              <img
                                src={courseImagePreview}
                                alt="Превью обложки"
                                className={styles.uploadPreviewCover}
                              />
                            ) : (
                              <div className={styles.uploadPlaceholder}>
                                <span className={styles.uploadIcon}>🖼️</span>
                                <span>Загрузить обложку</span>
                                <span className={styles.uploadHint}>
                                  Рекомендуется 16:9
                                </span>
                              </div>
                            )}
                            <input
                              key={courseImageInputKey}
                              className={styles.uploadInput}
                              type="file"
                              accept="image/*"
                              onChange={(event) => {
                                const file = event.target.files?.[0] ?? null;
                                setNewImage(file);
                                setFormSuccess("");
                                if (courseImagePreview)
                                  URL.revokeObjectURL(courseImagePreview);
                                setCourseImagePreview(
                                  file ? URL.createObjectURL(file) : null,
                                );
                              }}
                            />
                          </label>
                          {newImage ? (
                            <span className={styles.fileName}>
                              {newImage.name}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {formError ? (
                        <p className={styles.formError}>{formError}</p>
                      ) : null}
                      {formSuccess ? (
                        <p className={styles.formSuccess}>{formSuccess}</p>
                      ) : null}

                      <div className={styles.formActions}>
                        <button
                          type="button"
                          className={styles.btnPrimary}
                          onClick={handleAddCourse}
                          disabled={
                            createCourseMutation.isPending ||
                            teachers.length === 0
                          }
                        >
                          {createCourseMutation.isPending
                            ? "Добавление..."
                            : "Добавить курс"}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Курсы</h2>
                    <div className={styles.panel}>
                      <ul className={styles.courseList}>
                        {courses.map((course) => (
                          <li key={course.id} className={styles.courseItem}>
                            {course.imageUrl ? (
                              <img
                                src={getImageUrl(course.imageUrl) ?? ""}
                                alt={course.title}
                                className={styles.courseThumb}
                              />
                            ) : (
                              <div className={styles.courseThumbPlaceholder} />
                            )}
                            <div className={styles.courseInfo}>
                              <div className={styles.courseTitle}>
                                {course.title}
                              </div>
                              <div className={styles.courseMeta}>
                                <InstructorAvatar
                                  instructor={course.instructor}
                                  size="sm"
                                />
                                {course.instructor.name} · {course.category} ·
                                Студентов: {course.studentsCount}
                              </div>
                            </div>
                            <button
                              className={styles.btnDanger}
                              onClick={() => handleDeleteCourse(course.id)}
                              disabled={deleteCourseMutation.isPending}
                            >
                              {deleteCourseMutation.isPending
                                ? "Удаление..."
                                : "Удалить"}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className={styles.logoutRow}>
                    <button
                      type="button"
                      className={styles.btnLogout}
                      onClick={() => {
                        logout();
                        router.push("/");
                      }}
                    >
                      Выйти из аккаунта
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
