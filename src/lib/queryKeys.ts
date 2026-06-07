export const queryKeys = {
  courses: ['courses'] as const,
  teachers: ['teachers'] as const,
  users: ['users'] as const,
  profile: (email: string) => ['profile', email] as const,
  chat: (courseId: number, email: string) => ['chat', courseId, email] as const,
};
