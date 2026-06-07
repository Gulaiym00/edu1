'use client';

export type StoredUser = {
  email: string;
  password: string;
};

export const AUTH_USERS_KEY = 'veravla-auth-users';
export const ADMIN_EMAIL = 'admin@veravla.edu';
export const ADMIN_PASSWORD = 'admin123';

export function getStoredUsers(): StoredUser[] {
  if (typeof window === 'undefined') {
    return [];
  }

  const raw = localStorage.getItem(AUTH_USERS_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as StoredUser[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredUsers(users: StoredUser[]) {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
}

export function ensureAdminUser() {
  const users = getStoredUsers();
  if (users.some((user) => user.email === ADMIN_EMAIL)) {
    return;
  }

  saveStoredUsers([...users, { email: ADMIN_EMAIL, password: ADMIN_PASSWORD }]);
}
