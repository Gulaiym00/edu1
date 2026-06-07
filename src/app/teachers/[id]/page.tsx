import { notFound } from 'next/navigation';
import TeacherDetailPageContent from '@/components/TeacherDetailPageContent';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function TeacherDetailPage({ params }: Props) {
  const { id } = await params;
  const teacherId = Number(id);

  if (Number.isNaN(teacherId)) {
    notFound();
  }

  return <TeacherDetailPageContent teacherId={teacherId} />;
}
