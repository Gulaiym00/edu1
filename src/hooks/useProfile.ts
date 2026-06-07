'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  enrollCourseApi,
  fetchUserProfile,
  toggleWishlistApi,
  unenrollCourseApi,
  updateUserProfile,
  type ApiCourse,
  type UserProfile,
} from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';
import { usePlatformStore } from '@/store/usePlatformStore';

export function useProfileQuery() {
  const isLoggedIn = usePlatformStore((state) => state.isLoggedIn);
  const email = usePlatformStore((state) => state.currentUserEmail);

  return useQuery({
    queryKey: queryKeys.profile(email ?? ''),
    queryFn: () => fetchUserProfile(email!),
    enabled: isLoggedIn && !!email,
  });
}

export function useSyncProfileQuery() {
  const applyProfile = usePlatformStore((state) => state.applyProfile);
  const query = useProfileQuery();

  useEffect(() => {
    if (query.data) {
      applyProfile(query.data);
    }
  }, [query.data, applyProfile]);

  return query;
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  const email = usePlatformStore((state) => state.currentUserEmail);
  const applyProfile = usePlatformStore((state) => state.applyProfile);

  return useMutation({
    mutationFn: (data: {
      displayName?: string;
      phone?: string;
      currentPassword?: string;
      newPassword?: string;
    }) => updateUserProfile(email!, data),
    onSuccess: (profile) => {
      applyProfile(profile);
      queryClient.setQueryData<UserProfile>(queryKeys.profile(email!), profile);
    },
  });
}

function patchCoursesCache(
  queryClient: ReturnType<typeof useQueryClient>,
  course: ApiCourse,
) {
  queryClient.setQueryData<ApiCourse[]>(queryKeys.courses, (prev) =>
    prev?.map((item) => (item.id === course.id ? course : item)) ?? prev,
  );
}

export function useEnrollCourseMutation() {
  const queryClient = useQueryClient();
  const email = usePlatformStore((state) => state.currentUserEmail);
  const setEnrollmentIds = usePlatformStore((state) => state.setEnrollmentIds);

  return useMutation({
    mutationFn: (courseId: number) => enrollCourseApi(email!, courseId),
    onSuccess: (result) => {
      setEnrollmentIds(result.enrolledCourseIds);
      patchCoursesCache(queryClient, result.course);
      if (email) {
        queryClient.invalidateQueries({ queryKey: queryKeys.profile(email) });
      }
    },
  });
}

export function useUnenrollCourseMutation() {
  const queryClient = useQueryClient();
  const email = usePlatformStore((state) => state.currentUserEmail);
  const setEnrollmentIds = usePlatformStore((state) => state.setEnrollmentIds);

  return useMutation({
    mutationFn: (courseId: number) => unenrollCourseApi(email!, courseId),
    onSuccess: (result) => {
      setEnrollmentIds(result.enrolledCourseIds);
      patchCoursesCache(queryClient, result.course);
      if (email) {
        queryClient.invalidateQueries({ queryKey: queryKeys.profile(email) });
      }
    },
  });
}

export function useToggleWishlistMutation() {
  const queryClient = useQueryClient();
  const email = usePlatformStore((state) => state.currentUserEmail);
  const setWishlistIds = usePlatformStore((state) => state.setWishlistIds);

  return useMutation({
    mutationFn: (courseId: number) => toggleWishlistApi(email!, courseId),
    onSuccess: (result) => {
      setWishlistIds(result.wishlistCourseIds);
      if (email) {
        queryClient.invalidateQueries({ queryKey: queryKeys.profile(email) });
      }
    },
  });
}
