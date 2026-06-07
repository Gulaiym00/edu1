'use client';

import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { ADMIN_EMAIL, type UserProfile } from '@/lib/api';

type PlatformState = {
  isLoggedIn: boolean;
  isAdmin: boolean;
  currentUserEmail: string | null;
  displayName: string;
  phone: string;
  wishlistCourseIds: number[];
  enrolledCourseIds: number[];
  login: (
    email: string,
    isAdmin: boolean,
    enrolled: number[],
    wishlist: number[],
    displayName?: string,
    phone?: string,
  ) => void;
  logout: () => void;
  applyProfile: (profile: UserProfile) => void;
  setEnrollmentIds: (ids: number[]) => void;
  setWishlistIds: (ids: number[]) => void;
};

export const usePlatformStore = create<PlatformState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      isAdmin: false,
      currentUserEmail: null,
      displayName: '',
      phone: '',
      wishlistCourseIds: [],
      enrolledCourseIds: [],

      login: (email, isAdmin, enrolled, wishlist, displayName = '', phone = '') =>
        set({
          isLoggedIn: true,
          currentUserEmail: email,
          isAdmin,
          displayName,
          phone,
          enrolledCourseIds: enrolled,
          wishlistCourseIds: wishlist,
        }),

      logout: () =>
        set({
          isLoggedIn: false,
          currentUserEmail: null,
          isAdmin: false,
          displayName: '',
          phone: '',
          wishlistCourseIds: [],
          enrolledCourseIds: [],
        }),

      applyProfile: (profile) =>
        set((state) => {
          const role =
            profile.role ||
            (profile.email === ADMIN_EMAIL || state.currentUserEmail === ADMIN_EMAIL
              ? 'admin'
              : 'student');

          return {
            isAdmin: role === 'admin',
            displayName: profile.displayName ?? state.displayName ?? '',
            phone: profile.phone ?? state.phone ?? '',
            enrolledCourseIds: profile.enrolledCourseIds ?? state.enrolledCourseIds,
            wishlistCourseIds: profile.wishlistCourseIds ?? state.wishlistCourseIds,
          };
        }),

      setEnrollmentIds: (ids) => set({ enrolledCourseIds: ids }),

      setWishlistIds: (ids) => set({ wishlistCourseIds: ids }),
    }),
    {
      name: 'veravla-platform',
      storage: createJSONStorage(() => {
        if (typeof window !== 'undefined') {
          return localStorage;
        }

        const noopStorage: StateStorage = {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        };
        return noopStorage;
      }),
      partialize: (state) => ({
        isLoggedIn: state.isLoggedIn,
        isAdmin: state.isAdmin,
        currentUserEmail: state.currentUserEmail,
        displayName: state.displayName,
        phone: state.phone,
        wishlistCourseIds: state.wishlistCourseIds,
        enrolledCourseIds: state.enrolledCourseIds,
      }),
    },
  ),
);
