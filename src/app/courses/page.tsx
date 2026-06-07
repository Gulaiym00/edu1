import Header from '@/components/Header';
import Courses from '@/components/Courses';
import { Footer } from '@/components/Footer';

export default function CoursesPage() {
  return (
    <>
      <Header />
      <main>
        <Courses variant="page" />
      </main>
      <Footer />
    </>
  );
}
