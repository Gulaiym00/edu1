'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCourse,
  deleteCourseApi,
  fetchCourses,
  type ApiCourse,
} from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';

export function useCoursesQuery() {
  return useQuery({
    queryKey: queryKeys.courses,
    queryFn: fetchCourses,
  });
}

export function useCreateCourseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => createCourse(formData),
    onSuccess: (course) => {
      queryClient.setQueryData<ApiCourse[]>(queryKeys.courses, (prev) => [
        ...(prev ?? []),
        course,
      ]);
      queryClient.invalidateQueries({ queryKey: queryKeys.courses });
    },
  });
}

export function useDeleteCourseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseId: number) => deleteCourseApi(courseId),
    onSuccess: (_data, courseId) => {
      queryClient.setQueryData<ApiCourse[]>(queryKeys.courses, (prev) =>
        prev?.filter((course) => course.id !== courseId) ?? [],
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.courses });
    },
  });
}
