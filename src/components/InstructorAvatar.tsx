import { getImageUrl } from '@/lib/api';
import styles from './InstructorAvatar.module.scss';

export type InstructorInfo = {
  initials: string;
  name: string;
  photoUrl?: string | null;
};

export function getInstructorPhotoUrl(instructor: InstructorInfo): string {
  if (instructor.photoUrl) {
    return getImageUrl(instructor.photoUrl) ?? getFallbackPhoto(instructor.name);
  }

  return getFallbackPhoto(instructor.name);
}

function getFallbackPhoto(name: string) {
  return `https://api.dicebear.com/7.x/personas/png?seed=${encodeURIComponent(name)}&size=128`;
}

type InstructorAvatarProps = {
  instructor: InstructorInfo;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

export default function InstructorAvatar({
  instructor,
  size = 'sm',
  className = '',
}: InstructorAvatarProps) {
  const photoSrc = getInstructorPhotoUrl(instructor);

  return (
    <div
      className={`${styles.avatar} ${styles[`avatar_${size}`]} ${className}`}
      title={instructor.name}
    >
      <img src={photoSrc} alt={instructor.name} />
    </div>
  );
}
