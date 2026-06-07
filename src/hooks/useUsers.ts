'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deleteUserApi, fetchUsers } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';

export function useUsersQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.users,
    queryFn: fetchUsers,
    enabled,
  });
}

export function useDeleteUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (email: string) => deleteUserApi(email),
    onSuccess: (_data, email) => {
      queryClient.setQueryData<{ email: string; role: string }[]>(queryKeys.users, (prev) =>
        prev?.filter((user) => user.email !== email) ?? [],
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.users });
    },
  });
}
