'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTeacher, deleteTeacherApi, fetchTeachers, type ApiTeacher } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';

export function useTeachersQuery() {
  return useQuery({
    queryKey: queryKeys.teachers,
    queryFn: fetchTeachers,
  });
}

export function useCreateTeacherMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => createTeacher(formData),
    onSuccess: (teacher) => {
      queryClient.setQueryData<ApiTeacher[]>(queryKeys.teachers, (prev) => [...(prev ?? []), teacher]);
    },
  });
}

export function useDeleteTeacherMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (teacherId: number) => deleteTeacherApi(teacherId),
    onSuccess: (_data, teacherId) => {
      queryClient.setQueryData<ApiTeacher[]>(queryKeys.teachers, (prev) =>
        prev?.filter((teacher) => teacher.id !== teacherId) ?? [],
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.teachers });
    },
  });
}
