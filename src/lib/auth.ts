import { ADMIN_EMAIL } from '@/lib/api';

export function isAdminUser(isAdmin: boolean, email: string | null | undefined): boolean {
  return isAdmin || email === ADMIN_EMAIL;
}

export function getAccountPath(isAdmin: boolean, email: string | null | undefined): '/admin' | '/profile' {
  return isAdminUser(isAdmin, email) ? '/admin' : '/profile';
}
