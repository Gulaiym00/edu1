'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchCourseChat,
  sendCourseChatMessage,
  submitCourseReviewApi,
  updateCourseProgressApi,
  type ChatMessage,
  type CourseReview,
} from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';
import { usePlatformStore } from '@/store/usePlatformStore';

export function useCourseChatQuery(courseId: number | null, enabled = true) {
  const email = usePlatformStore((state) => state.currentUserEmail);

  return useQuery({
    queryKey: queryKeys.chat(courseId ?? 0, email ?? ''),
    queryFn: () => fetchCourseChat(email!, courseId!),
    enabled: enabled && !!email && !!courseId,
    refetchInterval: 8000,
  });
}

export function useSendChatMutation(courseId: number | null) {
  const queryClient = useQueryClient();
  const email = usePlatformStore((state) => state.currentUserEmail);

  return useMutation({
    mutationFn: (text: string) => sendCourseChatMessage(email!, courseId!, text),
    onSuccess: (message) => {
      queryClient.setQueryData<ChatMessage[]>(
        queryKeys.chat(courseId!, email!),
        (prev) => [...(prev ?? []), message],
      );
    },
  });
}

export function useUpdateProgressMutation() {
  const queryClient = useQueryClient();
  const email = usePlatformStore((state) => state.currentUserEmail);

  return useMutation({
    mutationFn: ({ courseId, increment }: { courseId: number; increment?: number }) =>
      updateCourseProgressApi(email!, courseId, increment),
    onSuccess: () => {
      if (email) {
        queryClient.invalidateQueries({ queryKey: queryKeys.profile(email) });
      }
    },
  });
}

export function useSubmitReviewMutation() {
  const queryClient = useQueryClient();
  const email = usePlatformStore((state) => state.currentUserEmail);

  return useMutation({
    mutationFn: ({
      courseId,
      rating,
      text,
    }: {
      courseId: number;
      rating: number;
      text: string;
    }) => submitCourseReviewApi(email!, courseId, { rating, text }),
    onSuccess: (review) => {
      if (!email) return;

      queryClient.setQueryData(queryKeys.profile(email), (prev: { reviews?: CourseReview[] } | undefined) =>
        prev
          ? {
              ...prev,
              reviews: [
                ...(prev.reviews ?? []).filter((item) => item.courseId !== review.courseId),
                review,
              ],
            }
          : prev,
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.courses });
    },
  });
}
