import axios from 'axios';
import {
  apiClient,
  type ElchoListResponse,
  type ElchoRecord,
  recordKey,
} from '@/lib/axiosClient';
import { SEED_RECORDS } from '@/lib/seedData';

export const ADMIN_EMAIL = 'admin@veravla.edu';
export const ADMIN_PASSWORD = 'admin123';

export type ApiCourse = {
  id: number;
  badge: string;
  category: string;
  title: string;
  imageUrl: string | null;
  bg: '--1' | '--2' | '--3' | '--4' | '--5' | '--6';
  hours: string;
  studentsCount: number;
  instructorTeacherId?: number;
  instructor: { initials: string; name: string; photoUrl?: string | null };
  price: string;
  rating: string;
  free?: boolean;
};

export type ApiTeacher = {
  id: number;
  name: string;
  initials: string;
  role: string;
  photoUrl: string | null;
};

export type LoginResponse = {
  email: string;
  role: string;
  displayName?: string;
  phone?: string;
  enrolledCourseIds: number[];
  wishlistCourseIds: number[];
};

export type CourseProgress = {
  courseId: number;
  progressPercent: number;
};

export type CourseReview = {
  id: number;
  email: string;
  courseId: number;
  rating: number;
  text: string;
  createdAt: string;
  updatedAt?: string;
};

export type ChatMessage = {
  id: number;
  courseId: number;
  email: string;
  sender: 'student' | 'teacher';
  authorName: string;
  text: string;
  createdAt: string;
};

export type UserProfile = {
  email: string;
  role: string;
  displayName: string;
  phone: string;
  enrolledCourseIds: number[];
  wishlistCourseIds: number[];
  progress?: CourseProgress[];
  reviews?: CourseReview[];
  stats: { usersCount: number; coursesCount: number } | null;
};

const BADGES = ['Новинка', 'Топ', 'Хит', 'Популярное'];
const BG_VARIANTS = ['--1', '--2', '--3', '--4', '--5', '--6'] as const;

let seedingPromise: Promise<void> | null = null;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function getDeletedEntityIds(records: ElchoRecord[], entityType: string): Set<number> {
  return new Set(
    records
      .filter(
        (record) =>
          record.type === 'deleted' &&
          record.entityType === entityType &&
          record.entityId != null,
      )
      .map((record) => Number(record.entityId)),
  );
}

function getDeletedUserEmails(records: ElchoRecord[]): Set<string> {
  return new Set(
    records
      .filter((record) => record.type === 'deleted' && record.entityType === 'user' && record.email)
      .map((record) => normalizeEmail(String(record.email))),
  );
}

function findUserByEmail(records: ElchoRecord[], email: string) {
  const normalized = normalizeEmail(email);
  if (getDeletedUserEmails(records).has(normalized)) return undefined;

  return records.find(
    (record) =>
      record.type === 'user' && normalizeEmail(String(record.email ?? '')) === normalized,
  );
}

function recordEmailMatches(record: ElchoRecord, email: string) {
  return normalizeEmail(String(record.email ?? '')) === normalizeEmail(email);
}

function seedExists(records: ElchoRecord[], seed: ElchoRecord) {
  if (seed.type === 'user') {
    const email = String(seed.email ?? '');
    if (getDeletedUserEmails(records).has(normalizeEmail(email))) return true;
    return Boolean(findUserByEmail(records, email));
  }

  const deletedIds = getDeletedEntityIds(records, String(seed.type));
  if (deletedIds.has(Number(seed.entityId))) return true;

  return records.some(
    (record) => record.type === seed.type && Number(record.entityId) === Number(seed.entityId),
  );
}

function unwrapRecord(data: unknown): ElchoRecord {
  let record: ElchoRecord;

  if (data && typeof data === 'object' && 'data' in data) {
    const wrapped = data as { data?: ElchoRecord };
    record = wrapped.data ?? (data as unknown as ElchoRecord);
  } else {
    record = data as ElchoRecord;
  }

  if (record._id === undefined && record.id !== undefined) {
    record._id = record.id;
  }

  return record;
}

function handleAxiosError(error: unknown): never {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as { error?: string; message?: string } | undefined;
    throw new Error(payload?.error || payload?.message || error.message || 'Ошибка запроса');
  }
  throw error;
}

function isActiveRecord(record: ElchoRecord): boolean {
  if (record.deleted_at) return false;
  if (record.is_deleted === true || record.is_deleted === 'true') return false;
  return true;
}

async function fetchAllRecords(): Promise<ElchoRecord[]> {
  try {
    const { data } = await apiClient.get<ElchoListResponse>('', {
      params: { per_page: 500 },
    });
    return (data.data ?? []).filter(isActiveRecord);
  } catch (error) {
    handleAxiosError(error);
  }
}

async function fetchApiTotalItems(): Promise<number> {
  try {
    const { data } = await apiClient.get<ElchoListResponse>('', {
      params: { per_page: 1 },
    });
    return data.total_items ?? data.data?.length ?? 0;
  } catch (error) {
    handleAxiosError(error);
  }
}

async function createTombstone(payload: {
  entityType: 'course' | 'teacher' | 'user';
  entityId?: number;
  email?: string;
}): Promise<void> {
  const records = await fetchAllRecords();

  const exists = records.some((record) => {
    if (record.type !== 'deleted' || record.entityType !== payload.entityType) return false;
    if (payload.entityType === 'user') {
      return normalizeEmail(String(record.email ?? '')) === normalizeEmail(String(payload.email ?? ''));
    }
    return Number(record.entityId) === Number(payload.entityId);
  });

  if (exists) return;

  await createRecord({
    type: 'deleted',
    entityType: payload.entityType,
    entityId: payload.entityId,
    email: payload.email ? normalizeEmail(payload.email) : undefined,
    deletedAt: new Date().toISOString(),
  });
}

async function createRecord(payload: ElchoRecord): Promise<ElchoRecord> {
  try {
    const { data } = await apiClient.post<unknown>('', payload);
    return unwrapRecord(data);
  } catch (error) {
    handleAxiosError(error);
  }
}

async function updateRecord(key: string, payload: ElchoRecord): Promise<ElchoRecord> {
  try {
    const { data } = await apiClient.put<unknown>(`/${key}`, payload);
    return unwrapRecord(data);
  } catch (error) {
    handleAxiosError(error);
  }
}

async function deleteRecord(key: string, record?: ElchoRecord): Promise<void> {
  let hardDeleteOk = false;

  try {
    const { data, status } = await apiClient.delete<{
      success?: boolean;
      error?: string;
      message?: string;
    }>(`/${key}`);

    if (status < 400 && !(data && typeof data === 'object' && data.success === false)) {
      hardDeleteOk = true;
    }
  } catch {
    hardDeleteOk = false;
  }

  if (hardDeleteOk) {
    try {
      await apiClient.get(`/${key}`);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return;
      }
    }
  }

  let target = record;
  if (!target) {
    try {
      const { data } = await apiClient.get(`/${key}`);
      target = unwrapRecord(data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return;
      }
      handleAxiosError(error);
    }
  }

  await updateRecord(key, {
    ...target,
    is_deleted: true,
    deleted_at: new Date().toISOString(),
  });
}

async function ensureSeeded() {
  if (seedingPromise) {
    await seedingPromise;
    return;
  }

  seedingPromise = (async () => {
    const totalItems = await fetchApiTotalItems();

    if (totalItems === 0) {
      for (const seed of SEED_RECORDS) {
        await createRecord(seed);
      }
      return;
    }

    let records = await fetchAllRecords();

    for (const seed of SEED_RECORDS.filter((item) => item.type === 'user')) {
      if (seedExists(records, seed)) continue;

      try {
        await createRecord(seed);
        records = await fetchAllRecords();
      } catch {
        records = await fetchAllRecords();
      }
    }
  })();

  try {
    await seedingPromise;
  } finally {
    seedingPromise = null;
  }
}

function nextEntityId(records: ElchoRecord[]) {
  const ids = records
    .map((record) => Number(record.entityId))
    .filter((value) => Number.isFinite(value));
  return ids.length > 0 ? Math.max(...ids) + 1 : 1;
}

function getInitials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'НП'
  );
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.readAsDataURL(file);
  });
}

function mapCourse(record: ElchoRecord): ApiCourse {
  const instructor = record.instructor as ApiCourse['instructor'] | undefined;
  return {
    id: Number(record.entityId),
    badge: String(record.badge ?? 'Новинка'),
    category: String(record.category ?? 'Разработка'),
    title: String(record.title ?? ''),
    imageUrl: (record.imageUrl as string | null) ?? null,
    bg: (record.bg as ApiCourse['bg']) ?? '--1',
    hours: String(record.hours ?? '24 ч'),
    studentsCount: Number(record.studentsCount ?? 0),
    instructorTeacherId: record.instructorTeacherId as number | undefined,
    instructor: instructor ?? { initials: 'НП', name: 'Не указан' },
    price: String(record.price ?? 'Бесплатно'),
    rating: String(record.rating ?? '5.0'),
    free: Boolean(record.free),
  };
}

function mapTeacher(record: ElchoRecord): ApiTeacher {
  return {
    id: Number(record.entityId),
    name: String(record.name ?? ''),
    initials: String(record.initials ?? ''),
    role: String(record.role ?? 'Преподаватель'),
    photoUrl: (record.photoUrl as string | null) ?? null,
  };
}

function mapReview(record: ElchoRecord): CourseReview {
  return {
    id: Number(record.entityId),
    email: String(record.email ?? ''),
    courseId: Number(record.courseId),
    rating: Number(record.rating),
    text: String(record.text ?? ''),
    createdAt: String(record.createdAt ?? new Date().toISOString()),
    updatedAt: record.updatedAt ? String(record.updatedAt) : undefined,
  };
}

function mapChatMessage(record: ElchoRecord): ChatMessage {
  return {
    id: Number(record.entityId),
    courseId: Number(record.courseId),
    email: String(record.email ?? ''),
    sender: record.sender === 'teacher' ? 'teacher' : 'student',
    authorName: String(record.authorName ?? ''),
    text: String(record.text ?? ''),
    createdAt: String(record.createdAt ?? new Date().toISOString()),
  };
}

function getEnrollments(records: ElchoRecord[], email: string) {
  const normalized = normalizeEmail(email);
  return records.filter(
    (record) =>
      record.type === 'enrollment' &&
      normalizeEmail(String(record.email ?? '')) === normalized,
  );
}

function getWishlists(records: ElchoRecord[], email: string) {
  const normalized = normalizeEmail(email);
  return records.filter(
    (record) =>
      record.type === 'wishlist' && normalizeEmail(String(record.email ?? '')) === normalized,
  );
}

function getReviews(records: ElchoRecord[], email: string) {
  const normalized = normalizeEmail(email);
  return records
    .filter(
      (record) =>
        record.type === 'review' && normalizeEmail(String(record.email ?? '')) === normalized,
    )
    .map(mapReview);
}

function getCourseReviews(records: ElchoRecord[], courseId: number) {
  return records.filter(
    (record) => record.type === 'review' && Number(record.courseId) === courseId,
  );
}

async function updateCourseRating(courseId: number) {
  const records = await fetchAllRecords();
  const courseRecord = records.find(
    (record) => record.type === 'course' && Number(record.entityId) === courseId,
  );
  if (!courseRecord) return;

  const reviews = getCourseReviews(records, courseId);
  if (reviews.length === 0) return;

  const average =
    reviews.reduce((sum, review) => sum + Number(review.rating ?? 0), 0) / reviews.length;

  await updateRecord(recordKey(courseRecord), {
    ...courseRecord,
    rating: average.toFixed(1),
  });
}

async function seedCourseChat(course: ApiCourse) {
  const records = await fetchAllRecords();
  const exists = records.some(
    (record) =>
      record.type === 'chatMessage' &&
      Number(record.courseId) === course.id &&
      record.sender === 'teacher',
  );
  if (exists) return;

  const chatRecords = records.filter((record) => record.type === 'chatMessage');
  await createRecord({
    type: 'chatMessage',
    entityId: nextEntityId(chatRecords),
    courseId: course.id,
    email: 'teacher',
    sender: 'teacher',
    authorName: course.instructor.name,
    text: `Добро пожаловать в групповой чат курса «${course.title}»! Задавайте вопросы здесь.`,
    createdAt: new Date().toISOString(),
  });
}

export function formatStudentsCount(count: number): string {
  if (count >= 1000) {
    const value = count / 1000;
    return `${Number.isInteger(value) ? value : value.toFixed(1)}K`;
  }
  return String(count);
}

export function getImageUrl(imageUrl: string | null): string | null {
  if (!imageUrl) return null;
  return imageUrl;
}

export async function fetchCourses(): Promise<ApiCourse[]> {
  await ensureSeeded();
  const records = await fetchAllRecords();
  const deletedIds = getDeletedEntityIds(records, 'course');
  return records
    .filter((record) => record.type === 'course' && !deletedIds.has(Number(record.entityId)))
    .map(mapCourse)
    .sort((a, b) => a.id - b.id);
}

export async function fetchTeachers(): Promise<ApiTeacher[]> {
  await ensureSeeded();
  const records = await fetchAllRecords();
  const deletedIds = getDeletedEntityIds(records, 'teacher');
  return records
    .filter((record) => record.type === 'teacher' && !deletedIds.has(Number(record.entityId)))
    .map(mapTeacher)
    .sort((a, b) => a.id - b.id);
}

export async function createTeacher(formData: FormData): Promise<ApiTeacher> {
  await ensureSeeded();
  const name = String(formData.get('name') ?? '').trim();
  const role = String(formData.get('role') ?? '').trim() || 'Преподаватель';
  const photo = formData.get('photo');

  if (!name) {
    throw new Error('Укажите имя преподавателя');
  }

  const records = await fetchAllRecords();
  const deletedTeacherIds = getDeletedEntityIds(records, 'teacher');
  const teachers = records.filter(
    (record) => record.type === 'teacher' && !deletedTeacherIds.has(Number(record.entityId)),
  );
  const duplicate = teachers.some(
    (teacher) => String(teacher.name).toLowerCase() === name.toLowerCase(),
  );
  if (duplicate) {
    throw new Error('Преподаватель с таким именем уже есть');
  }

  let photoUrl: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    photoUrl = await fileToDataUrl(photo);
  }

  const record = await createRecord({
    type: 'teacher',
    entityId: nextEntityId(teachers),
    name,
    initials: getInitials(name),
    role,
    photoUrl,
  });

  return mapTeacher(record);
}

export async function deleteTeacherApi(teacherId: number): Promise<void> {
  const records = await fetchAllRecords();
  const deletedTeacherIds = getDeletedEntityIds(records, 'teacher');
  if (deletedTeacherIds.has(teacherId)) return;

  const teacher = records.find(
    (record) => record.type === 'teacher' && Number(record.entityId) === teacherId,
  );
  if (!teacher) {
    throw new Error('Преподаватель не найден');
  }

  const deletedCourseIds = getDeletedEntityIds(records, 'course');
  const hasCourses = records.some(
    (record) =>
      record.type === 'course' &&
      !deletedCourseIds.has(Number(record.entityId)) &&
      (Number(record.instructorTeacherId) === teacherId ||
        (record.instructor as { name?: string } | undefined)?.name === teacher.name),
  );
  if (hasCourses) {
    throw new Error('Нельзя удалить: у преподавателя есть курсы');
  }

  await createTombstone({ entityType: 'teacher', entityId: teacherId });
  await deleteRecord(recordKey(teacher), teacher).catch(() => undefined);
}

export async function createCourse(formData: FormData): Promise<ApiCourse> {
  await ensureSeeded();
  const title = String(formData.get('title') ?? '').trim();
  const category = String(formData.get('category') ?? 'Разработка');
  const price = String(formData.get('price') ?? 'Бесплатно').trim() || 'Бесплатно';
  const teacherId = Number(formData.get('teacherId'));
  const hours = String(formData.get('hours') ?? '24 ч').trim() || '24 ч';
  const image = formData.get('image');

  if (!title) throw new Error('Укажите название курса');
  if (!teacherId) throw new Error('Выберите преподавателя');
  if (!(image instanceof File) || image.size === 0) {
    throw new Error('Загрузите изображение курса');
  }

  const records = await fetchAllRecords();
  const deletedTeacherIds = getDeletedEntityIds(records, 'teacher');
  const courses = records.filter((record) => record.type === 'course');
  const teacher = records.find(
    (record) =>
      record.type === 'teacher' &&
      Number(record.entityId) === teacherId &&
      !deletedTeacherIds.has(teacherId),
  );
  if (!teacher) throw new Error('Преподаватель не найден');

  const entityId = nextEntityId(courses);
  const index = entityId % BG_VARIANTS.length;
  const normalizedPrice = price;
  const imageUrl = await fileToDataUrl(image);

  const record = await createRecord({
    type: 'course',
    entityId,
    badge: BADGES[entityId % BADGES.length],
    category,
    title,
    imageUrl,
    bg: BG_VARIANTS[index],
    hours,
    studentsCount: 0,
    instructorTeacherId: teacherId,
    instructor: {
      initials: String(teacher.initials),
      name: String(teacher.name),
      photoUrl: (teacher.photoUrl as string | null) ?? null,
    },
    price: normalizedPrice,
    rating: '5.0',
    free: normalizedPrice.toLowerCase() === 'бесплатно',
  });

  return mapCourse(record);
}

export async function deleteCourseApi(courseId: number): Promise<void> {
  const records = await fetchAllRecords();
  const deletedCourseIds = getDeletedEntityIds(records, 'course');
  if (deletedCourseIds.has(courseId)) return;

  const course = records.find(
    (record) => record.type === 'course' && Number(record.entityId) === courseId,
  );
  if (!course) throw new Error('Курс не найден');

  await createTombstone({ entityType: 'course', entityId: courseId });
  await deleteRecord(recordKey(course), course).catch(() => undefined);

  const related = records.filter((record) => {
    if (record.type === 'enrollment') return Number(record.courseId) === courseId;
    if (record.type === 'wishlist') return Number(record.courseId) === courseId;
    if (record.type === 'review') return Number(record.courseId) === courseId;
    if (record.type === 'chatMessage') return Number(record.courseId) === courseId;
    return false;
  });

  await Promise.allSettled(related.map((record) => deleteRecord(recordKey(record), record)));
}

export async function registerUser(email: string, password: string): Promise<void> {
  await ensureSeeded();
  const normalized = normalizeEmail(email);
  if (!normalized || !password) throw new Error('Заполните email и пароль');
  if (password.length < 6) throw new Error('Пароль должен быть не короче 6 символов');

  const records = await fetchAllRecords();
  const deletedEmails = getDeletedUserEmails(records);
  const users = records.filter((record) => record.type === 'user');
  if (
    deletedEmails.has(normalized) ||
    users.some((user) => normalizeEmail(String(user.email ?? '')) === normalized)
  ) {
    throw new Error('Пользователь уже зарегистрирован');
  }

  await createRecord({
    type: 'user',
    entityId: nextEntityId(users),
    email: normalized,
    password,
    role: 'student',
    displayName: '',
    phone: '',
  });
}

export async function loginUser(email: string, password: string): Promise<LoginResponse> {
  await ensureSeeded();
  const normalized = normalizeEmail(email);
  const records = await fetchAllRecords();
  const user = findUserByEmail(records, normalized);

  if (!user || String(user.password ?? '') !== password) {
    throw new Error('Неверный email или пароль');
  }

  const role =
    String(user.role ?? '') ||
    (normalized === ADMIN_EMAIL ? 'admin' : 'student');

  return {
    email: String(user.email),
    role,
    displayName: String(user.displayName ?? ''),
    phone: String(user.phone ?? ''),
    enrolledCourseIds: getEnrollments(records, normalized).map((entry) =>
      Number(entry.courseId),
    ),
    wishlistCourseIds: getWishlists(records, normalized).map((entry) => Number(entry.courseId)),
  };
}

export async function fetchUsers(): Promise<{ email: string; role: string }[]> {
  await ensureSeeded();
  const records = await fetchAllRecords();
  const deletedEmails = getDeletedUserEmails(records);
  return records
    .filter(
      (record) =>
        record.type === 'user' &&
        !deletedEmails.has(normalizeEmail(String(record.email ?? ''))),
    )
    .map((user) => ({
      email: String(user.email),
      role: String(user.role ?? 'student'),
    }));
}

export async function deleteUserApi(email: string): Promise<void> {
  const normalized = normalizeEmail(email);
  if (normalized === ADMIN_EMAIL) throw new Error('Нельзя удалить администратора');

  const records = await fetchAllRecords();
  const deletedEmails = getDeletedUserEmails(records);
  if (deletedEmails.has(normalized)) return;

  const user = findUserByEmail(records, normalized);
  if (!user) return;

  await createTombstone({ entityType: 'user', email: normalized });
  await deleteRecord(recordKey(user), user).catch(() => undefined);

  const related = records.filter((record) => {
    if (record.type === 'enrollment') return recordEmailMatches(record, normalized);
    if (record.type === 'wishlist') return recordEmailMatches(record, normalized);
    if (record.type === 'review') return recordEmailMatches(record, normalized);
    if (record.type === 'chatMessage') return recordEmailMatches(record, normalized);
    return false;
  });

  await Promise.allSettled(related.map((record) => deleteRecord(recordKey(record), record)));
}

export async function fetchUserProfile(email: string): Promise<UserProfile> {
  await ensureSeeded();
  const normalized = normalizeEmail(email);
  let records = await fetchAllRecords();
  let user = findUserByEmail(records, normalized);

  if (!user) {
    records = await fetchAllRecords();
    user = findUserByEmail(records, normalized);
  }

  if (!user) {
    throw new Error(
      'Аккаунт не найден в базе. Выйдите из аккаунта и войдите снова или зарегистрируйтесь.',
    );
  }

  const role =
    String(user.role ?? '') ||
    (normalized === ADMIN_EMAIL ? 'admin' : 'student');

  const enrollments = getEnrollments(records, normalized);
  const deletedCourseIds = getDeletedEntityIds(records, 'course');
  const deletedUserEmails = getDeletedUserEmails(records);
  const courses = records.filter(
    (record) => record.type === 'course' && !deletedCourseIds.has(Number(record.entityId)),
  );

  return {
    email: normalized,
    role,
    displayName: String(user.displayName ?? ''),
    phone: String(user.phone ?? ''),
    enrolledCourseIds: enrollments
      .map((entry) => Number(entry.courseId))
      .filter((courseId) => !deletedCourseIds.has(courseId)),
    wishlistCourseIds: getWishlists(records, normalized)
      .map((entry) => Number(entry.courseId))
      .filter((courseId) => !deletedCourseIds.has(courseId)),
    progress: enrollments
      .filter((entry) => !deletedCourseIds.has(Number(entry.courseId)))
      .map((entry) => ({
        courseId: Number(entry.courseId),
        progressPercent: Number(entry.progressPercent ?? 0),
      })),
    reviews: getReviews(records, normalized).filter(
      (review) => !deletedCourseIds.has(review.courseId),
    ),
    stats:
      role === 'admin'
        ? {
            usersCount: records.filter(
              (record) =>
                record.type === 'user' &&
                !deletedUserEmails.has(normalizeEmail(String(record.email ?? ''))),
            ).length,
            coursesCount: courses.length,
          }
        : null,
  };
}

export async function updateUserProfile(
  email: string,
  data: {
    displayName?: string;
    phone?: string;
    currentPassword?: string;
    newPassword?: string;
  },
): Promise<UserProfile> {
  const normalized = normalizeEmail(email);
  const records = await fetchAllRecords();
  const user = findUserByEmail(records, normalized);
  if (!user) throw new Error('Пользователь не найден');

  const nextUser = { ...user };

  if (data.displayName !== undefined) {
    nextUser.displayName = String(data.displayName).trim();
  }
  if (data.phone !== undefined) {
    nextUser.phone = String(data.phone).trim();
  }
  if (data.newPassword) {
    if (!data.currentPassword || user.password !== data.currentPassword) {
      throw new Error('Неверный текущий пароль');
    }
    if (data.newPassword.length < 6) {
      throw new Error('Новый пароль должен быть не короче 6 символов');
    }
    nextUser.password = data.newPassword;
  }

  await updateRecord(recordKey(user), nextUser);
  return fetchUserProfile(normalized);
}

export async function enrollCourseApi(
  email: string,
  courseId: number,
): Promise<{ enrolledCourseIds: number[]; course: ApiCourse }> {
  const normalized = normalizeEmail(email);
  const records = await fetchAllRecords();
  const deletedCourseIds = getDeletedEntityIds(records, 'course');
  if (deletedCourseIds.has(courseId)) throw new Error('Курс не найден');

  const courseRecord = records.find(
    (record) => record.type === 'course' && Number(record.entityId) === courseId,
  );
  if (!courseRecord) throw new Error('Курс не найден');

  const enrollments = records.filter((record) => record.type === 'enrollment');
  const already = enrollments.some(
    (entry) => recordEmailMatches(entry, normalized) && Number(entry.courseId) === courseId,
  );

  if (!already) {
    await createRecord({
      type: 'enrollment',
      entityId: nextEntityId(enrollments),
      email: normalized,
      courseId,
      progressPercent: 0,
    });

    const updatedCourse = {
      ...courseRecord,
      studentsCount: Number(courseRecord.studentsCount ?? 0) + 1,
    };
    await updateRecord(recordKey(courseRecord), updatedCourse);
    await seedCourseChat(mapCourse(updatedCourse));
  }

  const freshRecords = await fetchAllRecords();
  const course = freshRecords.find(
    (record) => record.type === 'course' && Number(record.entityId) === courseId,
  );

  return {
    enrolledCourseIds: getEnrollments(freshRecords, normalized).map((entry) =>
      Number(entry.courseId),
    ),
    course: mapCourse(course ?? courseRecord),
  };
}

export async function unenrollCourseApi(
  email: string,
  courseId: number,
): Promise<{ enrolledCourseIds: number[]; course: ApiCourse }> {
  const normalized = normalizeEmail(email);
  const records = await fetchAllRecords();
  const enrollment = records.find(
    (record) =>
      record.type === 'enrollment' &&
      recordEmailMatches(record, normalized) &&
      Number(record.courseId) === courseId,
  );

  if (enrollment) {
    await deleteRecord(recordKey(enrollment));

    const courseRecord = records.find(
      (record) => record.type === 'course' && Number(record.entityId) === courseId,
    );
    if (courseRecord && Number(courseRecord.studentsCount ?? 0) > 0) {
      await updateRecord(recordKey(courseRecord), {
        ...courseRecord,
        studentsCount: Number(courseRecord.studentsCount ?? 0) - 1,
      });
    }

    const reviews = records.filter(
      (record) =>
        record.type === 'review' &&
        recordEmailMatches(record, normalized) &&
        Number(record.courseId) === courseId,
    );
    await Promise.all(reviews.map((review) => deleteRecord(recordKey(review))));
    await updateCourseRating(courseId);
  }

  const freshRecords = await fetchAllRecords();
  const course = freshRecords.find(
    (record) => record.type === 'course' && Number(record.entityId) === courseId,
  );

  return {
    enrolledCourseIds: getEnrollments(freshRecords, normalized).map((entry) =>
      Number(entry.courseId),
    ),
    course: mapCourse(course ?? { type: 'course', entityId: courseId }),
  };
}

export async function toggleWishlistApi(
  email: string,
  courseId: number,
): Promise<{ wishlistCourseIds: number[] }> {
  const normalized = normalizeEmail(email);
  const records = await fetchAllRecords();
  const existing = records.find(
    (record) =>
      record.type === 'wishlist' &&
      recordEmailMatches(record, normalized) &&
      Number(record.courseId) === courseId,
  );

  if (existing) {
    await deleteRecord(recordKey(existing));
  } else {
    const wishlists = records.filter((record) => record.type === 'wishlist');
    await createRecord({
      type: 'wishlist',
      entityId: nextEntityId(wishlists),
      email: normalized,
      courseId,
    });
  }

  const freshRecords = await fetchAllRecords();
  return {
    wishlistCourseIds: getWishlists(freshRecords, normalized).map((entry) =>
      Number(entry.courseId),
    ),
  };
}

export async function updateCourseProgressApi(
  email: string,
  courseId: number,
  increment = 10,
): Promise<CourseProgress> {
  const normalized = normalizeEmail(email);
  const records = await fetchAllRecords();
  const enrollment = records.find(
    (record) =>
      record.type === 'enrollment' &&
      recordEmailMatches(record, normalized) &&
      Number(record.courseId) === courseId,
  );

  if (!enrollment) throw new Error('Вы не записаны на этот курс');

  const progressPercent = Math.min(
    100,
    Number(enrollment.progressPercent ?? 0) + increment,
  );

  await updateRecord(recordKey(enrollment), {
    ...enrollment,
    progressPercent,
  });

  return { courseId, progressPercent };
}

export async function fetchCourseChat(
  email: string,
  courseId: number,
): Promise<ChatMessage[]> {
  const normalized = normalizeEmail(email);
  const records = await fetchAllRecords();
  const enrolled = getEnrollments(records, normalized).some(
    (entry) => Number(entry.courseId) === courseId,
  );
  if (!enrolled) throw new Error('Чат доступен только записанным студентам');

  const courseRecord = records.find(
    (record) => record.type === 'course' && Number(record.entityId) === courseId,
  );
  if (courseRecord) {
    await seedCourseChat(mapCourse(courseRecord));
  }

  const freshRecords = await fetchAllRecords();
  return freshRecords
    .filter(
      (record) => record.type === 'chatMessage' && Number(record.courseId) === courseId,
    )
    .map(mapChatMessage)
    .sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
}

export async function sendCourseChatMessage(
  email: string,
  courseId: number,
  text: string,
): Promise<ChatMessage> {
  const normalized = normalizeEmail(email);
  const trimmed = text.trim();
  const records = await fetchAllRecords();
  const user = findUserByEmail(records, normalized);
  const course = records.find(
    (record) => record.type === 'course' && Number(record.entityId) === courseId,
  );

  if (!user || !course) throw new Error('Пользователь или курс не найден');

  const enrolled = getEnrollments(records, normalized).some(
    (entry) => Number(entry.courseId) === courseId,
  );
  if (!enrolled) throw new Error('Чат доступен только записанным студентам');
  if (!trimmed) throw new Error('Введите сообщение');

  const chatRecords = records.filter((record) => record.type === 'chatMessage');
  const record = await createRecord({
    type: 'chatMessage',
    entityId: nextEntityId(chatRecords),
    courseId,
    email: normalized,
    sender: 'student',
    authorName: String(user.displayName || user.email).split('@')[0],
    text: trimmed,
    createdAt: new Date().toISOString(),
  });

  return mapChatMessage(record);
}

export async function submitCourseReviewApi(
  email: string,
  courseId: number,
  data: { rating: number; text: string },
): Promise<CourseReview> {
  const normalized = normalizeEmail(email);
  const records = await fetchAllRecords();
  const user = findUserByEmail(records, normalized);
  const course = records.find(
    (record) => record.type === 'course' && Number(record.entityId) === courseId,
  );

  if (!user || !course) throw new Error('Пользователь или курс не найден');

  const enrolled = getEnrollments(records, normalized).some(
    (entry) => Number(entry.courseId) === courseId,
  );
  if (!enrolled) throw new Error('Отзыв можно оставить только по пройденному курсу');
  if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) {
    throw new Error('Оценка должна быть от 1 до 5');
  }
  if (data.text.trim().length < 10) {
    throw new Error('Отзыв должен быть не короче 10 символов');
  }

  const reviewRecords = records.filter((record) => record.type === 'review');
  const existing = reviewRecords.find(
    (record) => recordEmailMatches(record, normalized) && Number(record.courseId) === courseId,
  );

  const payload: ElchoRecord = {
    type: 'review',
    entityId: existing ? Number(existing.entityId) : nextEntityId(reviewRecords),
    email: normalized,
    courseId,
    rating: data.rating,
    text: data.text.trim(),
    createdAt: existing?.createdAt ? String(existing.createdAt) : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const record = existing
    ? await updateRecord(recordKey(existing), payload)
    : await createRecord(payload);

  await updateCourseRating(courseId);
  return mapReview(record);
}
