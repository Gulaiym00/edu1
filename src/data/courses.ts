export type Course = {
  id: number;
  badge: string;
  category: string;
  title: string;
  imageUrl: string | null;
  bg: '--1' | '--2' | '--3' | '--4' | '--5' | '--6';
  hours: string;
  studentsCount: number;
  instructor: { initials: string; name: string; photoUrl?: string | null };
  price: string;
  rating: string;
  free?: boolean;
};

export const TABS = ['Все', 'Дизайн', 'Разработка', 'Бизнес', 'Языки'] as const;
