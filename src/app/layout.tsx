import type { Metadata } from 'next';
import '@/styles/globals.scss';
import { QueryProvider } from '@/providers/QueryProvider';

export const metadata: Metadata = {
  title: 'VeraVla edu+ — Образовательная платформа',
  description: 'Учитесь у лучших экспертов. Курсы по дизайну, разработке, бизнесу и языкам.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
