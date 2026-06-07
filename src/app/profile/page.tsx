import Header from '@/components/Header';
import ProfilePageContent from '@/components/ProfilePageContent';
import { Footer } from '@/components/Footer';

export default function ProfilePage() {
  return (
    <>
      <Header />
      <main>
        <ProfilePageContent />
      </main>
      <Footer />
    </>
  );
}
